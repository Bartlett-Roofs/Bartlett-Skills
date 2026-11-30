"""Drive-wide B-roll shot index: every video on the training drive is LOOKED AT ONCE, ever, and kept as text (rule 19).

Each course's B-roll hunt is then a text search over this index + a full-res look at only the top few candidates,
instead of re-viewing frames from the whole drive every course.

Usage (run from the kit folder with .venv\\Scripts\\python.exe):
    broll_library.py build [--list <files.txt>] [--workers 16]
        Probes every video in 06 Assets\\broll_catalog.csv (run `broll_find.py --rebuild` first) or in --list, folds
        copies of the same clip together (same size + duration), and makes one low-res contact sheet per DISTINCT clip
        in 06 Assets\\broll_library\\sheets\\<id>.jpg (6 per row, 320 px tiles, timestamp on each; 8-24 frames scaled to
        the clip length). Only new clips are done - re-running is cheap.
    broll_library.py seed
        Imports every existing shot log (02 Projects\\*\\00 Shared\\shot log\\part_*.json, _linehunt\\part_*.json) as the
        description of the clips they cover, so those never need looking at again.
    broll_library.py batches [--n 40]
        Writes 06 Assets\\broll_library\\batches\\batch_NN.txt for every clip with a sheet but no description.
        Hand each batch to a describing subagent with 06 Assets\\broll_library\\DESCRIBE BRIEF.md (Sonnet is enough).
        They write desc\\<id>.json; nothing else to merge - search reads them directly.
    broll_library.py search <words...> [--top 15] [--min 3]
        Ranks every logged SHOT (and undescribed clips by file name) against the words. Prints rating, in-out, desc,
        the drive path and the sheet. Look at the top candidates' sheets / frames, qc.py them, then pick.
    broll_library.py status
"""
import csv
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "06 Assets" / "broll_library"
SHEETS, DESC, BATCH = LIB / "sheets", LIB / "desc", LIB / "batches"
INDEX = LIB / "index.json"
CATALOG = ROOT / "06 Assets" / "broll_catalog.csv"
DRIVE = os.environ.get("BARTLETT_DRIVE", r"G:\Shared drives\Training & Development")  # other PCs: set BARTLETT_DRIVE
TILE, COLS = 320, 6
lock = threading.Lock()


def vid_id(path):
    return hashlib.md5(path.lower().encode()).hexdigest()[:12]


def load_index():
    return json.loads(INDEX.read_text(encoding="utf-8")) if INDEX.exists() else {}


def save_index(ix):
    LIB.mkdir(parents=True, exist_ok=True)
    tmp = INDEX.with_suffix(".tmp")
    tmp.write_text(json.dumps(ix, indent=1), encoding="utf-8")
    os.replace(tmp, INDEX)


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate:format=duration", "-of", "json", path],
                         capture_output=True, text=True, timeout=180).stdout
    j = json.loads(out or "{}")
    st = (j.get("streams") or [{}])[0]
    num, _, den = (st.get("r_frame_rate") or "0/1").partition("/")
    fps = round(float(num) / float(den), 3) if float(den or 0) else 0
    return float(j.get("format", {}).get("duration", 0) or 0), f"{st.get('width')}x{st.get('height')}", fps


def n_frames(d):
    """About one frame per 6 s, 8 minimum (short clips), 24 maximum (long takes - the coarse pass only needs topics)."""
    return max(8, min(24, round(d / 6)))


def make_sheet(path, d, out):
    n = n_frames(d)
    ts = [d * (i + 0.5) / n for i in range(n)]
    tiles = []
    with tempfile.TemporaryDirectory() as td:
        for k, t in enumerate(ts):
            o = os.path.join(td, f"{k}.jpg")
            subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.2f}", "-i", path, "-frames:v", "1",
                            "-vf", f"scale={TILE}:{TILE}:force_original_aspect_ratio=decrease", "-q:v", "5", o],
                           timeout=240)
            im = Image.open(o).convert("RGB") if os.path.exists(o) else Image.new("RGB", (TILE, 180), "gray")
            tiles.append((t, im))
    h = max(im.height for _, im in tiles)
    rows = (n + COLS - 1) // COLS
    sheet = Image.new("RGB", (TILE * COLS, (h + 16) * rows), "black")
    dr = ImageDraw.Draw(sheet)
    for k, (t, im) in enumerate(tiles):
        x, y = (k % COLS) * TILE, (k // COLS) * (h + 16)
        sheet.paste(im, (x + (TILE - im.width) // 2, y + 16))
        dr.text((x + 4, y + 2), f"{t:6.1f}s", fill="yellow")
    sheet.save(out, quality=75)


def targets(list_file=None):
    if list_file:
        for line in Path(list_file).read_text(encoding="utf-8").splitlines():
            if line.strip():
                yield line.split(" MB  ", 1)[-1].strip()
        return
    for r in csv.DictReader(open(CATALOG, encoding="utf-8")):
        if r["type"] != ".gvid":
            yield os.path.join(DRIVE, r["folder"], r["file"])


def build(list_file=None, workers=16):
    SHEETS.mkdir(parents=True, exist_ok=True)
    ix = load_index()
    known = {p for v in ix.values() for p in [v["path"], *v.get("copies", [])]}
    todo = [p for p in dict.fromkeys(targets(list_file)) if p not in known]
    print(f"{len(todo)} new video paths; probing ({workers} at once)", flush=True)

    def pr(p):
        return p, os.path.getsize(p), *probe(p)

    probed = []
    with ThreadPoolExecutor(workers) as ex:
        for f in as_completed([ex.submit(pr, p) for p in todo]):
            try:
                probed.append(f.result())
            except Exception as e:  # noqa: BLE001
                print("  PROBE FAIL", e, flush=True)
    # fold copies: same byte size (to the MB) and same duration (to 0.1 s) = same clip
    by_key = {(round(v["bytes"] / 1e6), round(v["duration"], 1)): k for k, v in ix.items()}
    new = []
    for p, size, d, res, fps in sorted(probed):
        if d <= 0:
            print("  no duration:", p)
            continue
        key = (round(size / 1e6), round(d, 1))
        if key in by_key:
            ix[by_key[key]].setdefault("copies", []).append(p)
            continue
        i = vid_id(p)
        ix[i] = {"path": p, "copies": [], "bytes": size, "duration": round(d, 2), "res": res, "fps": fps,
                 "sheet": str(SHEETS / f"{i}.jpg")}
        by_key[key] = i
        new.append(i)
    save_index(ix)
    todo = [i for i, v in ix.items() if not os.path.exists(v["sheet"])]
    print(f"{len(new)} distinct new clips; {len(todo)} sheets to make", flush=True)
    done = 0
    with ThreadPoolExecutor(workers) as ex:
        futs = {ex.submit(make_sheet, ix[i]["path"], ix[i]["duration"], ix[i]["sheet"]): i for i in todo}
        for f in as_completed(futs):
            try:
                f.result()
                done += 1
                if done % 25 == 0:
                    print(f"  {done}/{len(todo)}", flush=True)
            except Exception as e:  # noqa: BLE001
                print(f"  SHEET FAIL {ix[futs[f]]['path']}: {e}", flush=True)
    print(f"done: {done} sheets -> {SHEETS}")


def desc_of(i):
    f = DESC / f"{i}.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else None


def seed():
    """Existing shot logs -> desc files. Matched by drive path, else by file name + duration (+-0.3 s)."""
    DESC.mkdir(parents=True, exist_ok=True)
    ix = load_index()
    by_path = {p.lower(): i for i, v in ix.items() for p in [v["path"], *v.get("copies", [])]}
    by_name = {}
    for i, v in ix.items():
        for p in [v["path"], *v.get("copies", [])]:
            by_name.setdefault(os.path.basename(p).lower(), set()).add(i)
    logs = glob.glob(str(ROOT / "02 Projects" / "*" / "00 Shared" / "shot log" / "part_*.json")) + \
        glob.glob(str(ROOT / "02 Projects" / "_linehunt" / "part_*.json"))
    hit = miss = 0
    merged = {}
    for lf in logs:
        course = Path(lf).parts[-4] if "_linehunt" not in lf else "_linehunt"
        try:
            entries = json.loads(Path(lf).read_text(encoding="utf-8"))
        except Exception as e:  # noqa: BLE001
            print("  bad log", lf, e)
            continue
        for e in entries:
            i = None
            if e.get("source"):
                i = by_path.get(e["source"].lower())
            if not i:
                name = os.path.basename(e.get("source") or e.get("file", "")).lower()
                cands = [c for c in by_name.get(name, ()) if abs(ix[c]["duration"] - (e.get("duration") or 0)) < 0.3]
                i = cands[0] if len(cands) == 1 else None
            if not i:
                miss += 1
                continue
            hit += 1
            m = merged.setdefault(i, {"summary": e.get("summary", ""), "tags": [], "skip": None, "shots": [],
                                      "from": []})
            m["from"].append(lf.replace(str(ROOT) + os.sep, ""))
            if e.get("file"):
                m.setdefault("local_copies", []).append(e["file"])
            for s in e.get("shots", []):
                s = dict(s)
                s.setdefault("course", course)
                if not any(abs(s["in"] - o["in"]) < 0.3 and abs(s["out"] - o["out"]) < 0.3 for o in m["shots"]):
                    m["shots"].append(s)
    for i, m in merged.items():
        old = desc_of(i)
        if old and not old.get("seeded"):  # a full describe pass exists - keep it, add the logged shots
            old["shots"] += [s for s in m["shots"] if s not in old["shots"]]
            old["from"] = m["from"]
            m = old
        m["seeded"] = True
        (DESC / f"{i}.json").write_text(json.dumps(m, indent=1), encoding="utf-8")
    print(f"{len(logs)} logs: {hit} entries matched -> {len(merged)} clips described; {miss} not matched to a drive "
          "clip (local-only files / excerpts / renamed) - those stay in their course shot logs")


def batches(n=40):
    ix = load_index()
    BATCH.mkdir(parents=True, exist_ok=True)
    for f in BATCH.glob("batch_*.txt"):
        f.unlink()
    todo = [i for i, v in sorted(ix.items(), key=lambda kv: kv[1]["path"])
            if os.path.exists(v["sheet"]) and not (DESC / f"{i}.json").exists()]
    for k in range(0, len(todo), n):
        lines = [f"{i}\t{ix[i]['duration']}\t{ix[i]['res']}\t{ix[i]['sheet']}\t{ix[i]['path']}" for i in todo[k:k + n]]
        (BATCH / f"batch_{k // n + 1:02d}.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"{len(todo)} undescribed clips -> {(len(todo) + n - 1) // n} batches in {BATCH}")


def squash(s):
    return re.sub(r"[^a-z0-9 ]", " ", s.lower())


def search(words, top=15, min_rating=3):
    ix = load_index()
    want = [w for w in squash(" ".join(words)).split() if w]
    res = []
    for i, v in ix.items():
        d = desc_of(i)
        name = squash(" ".join([v["path"], *v.get("copies", [])]))
        if d and d.get("skip"):
            continue
        if not d:  # not described yet: file-name match only
            sc = sum(w in name for w in want)
            if sc:
                res.append((sc * 0.5, 0, i, None))
            continue
        clip = squash(d.get("summary", "") + " " + " ".join(d.get("tags", [])))
        for s in d.get("shots", []):
            if (s.get("rating") or 0) < min_rating:
                continue
            txt = squash(s.get("desc", "") + " " + " ".join(s.get("lines", [])))
            sc = sum(2 if w in txt else (1 if w in clip else (0.5 if w in name else 0)) for w in want)
            if sc:
                res.append((sc, s.get("rating") or 0, i, s))
    res.sort(key=lambda r: (-r[0], -r[1]))
    for sc, rt, i, s in res[:top]:
        v = ix[i]
        if s:
            print(f"[{sc:4.1f}] r{rt} {s['in']:6.1f}-{s['out']:<6.1f} {s.get('type', ''):7} {s.get('desc', '')}")
        else:
            print(f"[{sc:4.1f}] (not described yet - name match only)")
        lc = (desc_of(i) or {}).get("local_copies")
        print(f"        {v['path']}" + (f"\n        local: {lc[0]}" if lc else ""))
        print(f"        sheet: {v['sheet']}")


def status():
    ix = load_index()
    n_sheet = sum(os.path.exists(v["sheet"]) for v in ix.values())
    descs = [desc_of(i) for i in ix]
    print(f"{len(ix)} distinct clips ({sum(len(v.get('copies', [])) for v in ix.values())} copies folded in), "
          f"{n_sheet} sheets, {sum(1 for d in descs if d)} described "
          f"({sum(1 for d in descs if d and d.get('seeded'))} from shot logs, "
          f"{sum(1 for d in descs if d and d.get('skip'))} marked skip)")


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    opt = lambda k, d: a[a.index(k) + 1] if k in a else d  # noqa: E731
    if a[0] == "build":
        build(opt("--list", None), int(opt("--workers", 16)))
    elif a[0] == "seed":
        seed()
    elif a[0] == "batches":
        batches(int(opt("--n", 40)))
    elif a[0] == "search":
        ws = [w for k, w in enumerate(a[1:], 1) if not w.startswith("--") and not a[k - 1].startswith("--")]
        search(ws, int(opt("--top", 15)), float(opt("--min", 3)))
    elif a[0] == "status":
        status()
    else:
        sys.exit(__doc__)
