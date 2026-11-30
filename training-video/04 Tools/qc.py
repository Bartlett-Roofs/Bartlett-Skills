"""Shot QC: score every visible footage window in an edit for soft focus and camera shake.

Usage:
    .venv\\Scripts\\python.exe tools\\qc.py projects\\<name>\\edit.json [--plot]

For every window that is actually on screen (cut-aways, plus the VO/on-camera track wherever no cut-away
covers it) it samples frames at 15 fps and reports:
  sharp   median Laplacian variance (focus) at 960 px wide, and the worst 0.5 s inside the window
  soft%   share of frames below 45% of that source clip's own best focus (relative, so sky/flat shots aren't punished)
  jitter  high-frequency camera motion in px (frame-to-frame motion minus its 0.5 s moving average) - i.e. shake,
          not intentional pans/drone moves
Graphics (.mov renders) are skipped. Flags: SOFT if soft% > 30 or the worst 0.5 s is soft; SHAKY if jitter > 2.5 px.
Writes work/_qc/<edit name>.json and prints the flagged windows, worst first.
"""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FPS = 15


def p(x):
    x = Path(x)
    return str(x if x.is_absolute() else ROOT / x)


_best = {}


def clip_best_sharpness(src):
    """Reference focus for a clip: 90th percentile sharpness over the whole clip (sampled at 2 fps)."""
    if src in _best:
        return _best[src]
    cap = cv2.VideoCapture(src)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    vals = []
    for fi in range(0, n, max(int(fps / 2), 1)):
        cap.set(cv2.CAP_PROP_POS_FRAMES, fi)
        ok, fr = cap.read()
        if not ok:
            break
        vals.append(sharp(fr))
    cap.release()
    _best[src] = float(np.percentile(vals, 90)) if vals else 1.0
    return _best[src]


def sharp(fr):
    g = cv2.cvtColor(cv2.resize(fr, (960, int(fr.shape[0] * 960 / fr.shape[1]))), cv2.COLOR_BGR2GRAY)
    return float(cv2.Laplacian(g, cv2.CV_64F).var())


def analyse(src, t0, dur):
    cap = cv2.VideoCapture(src)
    fps = cap.get(cv2.CAP_PROP_FPS) or 30
    cap.set(cv2.CAP_PROP_POS_MSEC, t0 * 1000)
    step = max(int(round(fps / FPS)), 1)
    sh, motion, prev, i = [], [], None, 0
    while True:
        ok, fr = cap.read()
        if not ok or cap.get(cv2.CAP_PROP_POS_MSEC) / 1000 > t0 + dur:
            break
        if i % step == 0:
            sh.append(sharp(fr))
            g = np.float32(cv2.cvtColor(cv2.resize(fr, (480, int(fr.shape[0] * 480 / fr.shape[1]))), cv2.COLOR_BGR2GRAY))
            if prev is not None:
                (dx, dy), _ = cv2.phaseCorrelate(prev, g)
                motion.append((dx * 2, dy * 2))  # back to 960-px units
            prev = g
        i += 1
    cap.release()
    if not sh:
        return None
    m = np.array(motion) if motion else np.zeros((1, 2))
    k = max(int(FPS * 0.5), 1)
    if len(m) > k:
        smooth = np.vstack([np.convolve(m[:, j], np.ones(k) / k, mode="same") for j in range(2)]).T
        jitter = float(np.sqrt(((m - smooth) ** 2).sum(1)).mean())
    else:
        jitter = 0.0
    sh = np.array(sh)
    worst = float(min(np.convolve(sh, np.ones(k) / k, mode="valid"))) if len(sh) > k else float(sh.min())
    return {"sharp_med": float(np.median(sh)), "sharp_worst": worst, "sharp_series": sh.tolist(), "jitter": jitter}


def windows(spec):
    for part in spec["parts"]:
        if part["type"] == "clip":
            if not part["src"].endswith(".mov"):
                yield part["name"], 0.0, part["src"], part.get("in", 0), part["dur"], "clip"
            continue
        if part["type"] == "recap":   # recap beats: footage re-used from the sections (already scored there)
            for i, b in enumerate(part.get("beats", [])):
                if not b["src"].endswith(".mov"):
                    yield part["name"], 0.0, b["src"], b.get("in", 0), b["dur"], f"recap beat {i + 1}"
            continue
        ovs = sorted(part["overlays"], key=lambda o: o["at"])
        for o in ovs:
            if o["src"].endswith(".mov"):
                continue
            if o.get("stab"):  # measure the stabilized render that is actually on screen
                from assemble import stabilized
                sp, si = stabilized(o["src"], o["in"], o["dur"])
                yield part["name"], o["at"], sp, si, o["dur"], "cut-away*"
                continue
            yield part["name"], o["at"], o["src"], o["in"], o["dur"], "cut-away"
        # on-camera gaps of the VO track
        vo = p(part["vo"])
        meta = json.loads(Path(vo.replace(".mp4", ".json")).read_text())
        total = meta["duration"] + part.get("tail", 0)
        t = 0.0
        for o in ovs:
            if o["at"] > t + 0.2:
                yield part["name"], t, part["vo"], t, o["at"] - t, "on-camera"
            t = max(t, o["at"] + o["dur"])
        if total > t + 0.2:
            yield part["name"], t, part["vo"], t, min(total, meta["duration"]) - t, "on-camera"


def main(spec_file):
    spec = json.loads(Path(spec_file).read_text(encoding="utf-8"))
    rows = []
    for sec, at, src, tin, dur, kind in windows(spec):
        if dur <= 0.1:
            continue
        r = analyse(p(src), tin, dur)
        if not r:
            continue
        best = clip_best_sharpness(p(src))
        rel = np.array(r["sharp_series"]) / best
        soft_pct = float((rel < 0.45).mean() * 100)
        worst_rel = r["sharp_worst"] / best
        flags = []
        if soft_pct > 30 or worst_rel < 0.40:
            flags.append("SOFT")
        if r["jitter"] > 2.5:
            flags.append("SHAKY")
        rows.append({"section": sec, "at": round(at, 2), "dur": round(dur, 2), "kind": kind, "src": Path(src).name,
                     "in": round(tin, 2), "sharp_rel_worst": round(worst_rel, 2), "soft_pct": round(soft_pct),
                     "jitter_px": round(r["jitter"], 2), "flags": flags})
    out = ROOT / "_cache" / "qc"
    out.mkdir(parents=True, exist_ok=True)
    (out / (Path(spec["output"]).stem + ".json")).write_text(json.dumps(rows, indent=1))
    print(f"{'sec':4} {'at':>6} {'dur':>5} {'kind':10} {'source':42} {'in':>7} {'focus':>6} {'soft%':>5} {'jitter':>6}  flags")
    for r in sorted(rows, key=lambda r: (-len(r["flags"]), -r["jitter_px"])):
        print(f"{r['section']:4} {r['at']:6.2f} {r['dur']:5.2f} {r['kind']:10} {r['src'][:42]:42} {r['in']:7.2f} "
              f"{r['sharp_rel_worst']:6.2f} {r['soft_pct']:5d} {r['jitter_px']:6.2f}  {' '.join(r['flags'])}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1])
