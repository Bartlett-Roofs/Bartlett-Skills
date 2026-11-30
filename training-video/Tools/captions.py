"""Script-accurate karaoke captions: the SCRIPT's words, timed to when the VO actually says them.

Usage:
    .venv\\Scripts\\python.exe tools\\captions.py projects\\<name>\\captions_script.json projects\\<name>\\vo_plan.json

captions_script.json:  {"sections": {"01": ["What sentence.", "Why sentence.", ...], "02": [...]}}
(sentences in the order they're spoken; text exactly as it should appear on screen)

For each section it walks the script sentences in order, finds each one in the VO's word timeline
(Parakeet word timestamps mapped into the cut VO track) with a fuzzy, number-aware alignment, gives every
matched script word the spoken word's time and spreads unmatched script words evenly between their matched
neighbours. Then it splits the words into one-line pages (<= MAXC characters).
Writes work/<project>/captions/NN.json: {"pages": [{"t0","t1","words":[{"w","t0","t1"}]}]} in VO-track seconds,
and prints a coverage report (share of script words that matched a spoken word, per sentence).
"""
import json
import re
import sys
from difflib import SequenceMatcher
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAXC = 38
NUM = {"zero": "0", "one": "1", "two": "2", "three": "3", "four": "4", "five": "5", "six": "6", "seven": "7",
       "eight": "8", "nine": "9", "ten": "10", "eleven": "11", "twelve": "12", "eighteen": "18", "nineteen": "19",
       "twenty": "20", "twentyfour": "24"}


def norm_tokens(word):
    """A display word -> list of normalized tokens used for matching."""
    w = word.lower().replace("â€™", "'").replace("â€˜", "'")
    w = re.sub(r"(\d)[:\-â€“](\d)", r"\1 \2", w)          # 2:12 -> 2 12, 3-4 -> 3 4
    w = re.sub(r"^(\d)(12)$", r"\1 \2", w)                  # spoken "412" -> 4 12
    w = re.sub(r"[^a-z0-9' ]+", " ", w)
    out = []
    for t in w.split():
        t = t.strip("'")
        t = NUM.get(t, t)
        if t in ("inches", "inch"):
            t = "inch"
        if t.endswith("s") and len(t) > 3 and not t.endswith("ss"):
            t = t[:-1]                                       # crude plural fold: laps->lap, nails->nail
        if t:
            out.append(t)
    return out or [""]


def spoken_timeline(sec, plan_dir):
    """Section's spoken words in VO-track time, from the vo_cut json + each piece's Parakeet words.json."""
    meta = json.loads((ROOT / plan_dir / f"{sec['id']}_{sec['name'].replace(' ', '')}.json").read_text())
    words, cache = [], {}
    for sg in meta["segments"]:
        wf = [pc["words"] for pc in sec["pieces"] if pc["src"] == sg["src"]][0]
        if wf not in cache:
            cache[wf] = json.loads((ROOT / wf).read_text(encoding="utf-8"))["words"]
        for w in cache[wf]:
            if sg["in"] <= w["start"] < sg["out"]:
                if any(ma <= w["start"] <= mb for ma, mb in sg.get("mute", [])):
                    continue
                t0 = sg["at"] + w["start"] - sg["in"]
                t1 = sg["at"] + min(w["end"], sg["out"]) - sg["in"]
                for k, tok in enumerate(norm_tokens(w["word"])):
                    words.append({"tok": tok, "t0": t0, "t1": t1})
    return words, meta["duration"]


def spoken_display_words(sec, plan_dir):
    """The words exactly as spoken (Parakeet display text), in VO-track time; muted words are dropped."""
    meta = json.loads((ROOT / plan_dir / f"{sec['id']}_{sec['name'].replace(' ', '')}.json").read_text())
    out, cache = [], {}
    for sg in meta["segments"]:
        wf = [pc["words"] for pc in sec["pieces"] if pc["src"] == sg["src"]][0]
        if wf not in cache:
            cache[wf] = json.loads((ROOT / wf).read_text(encoding="utf-8"))["words"]
        for w in cache[wf]:
            if sg["in"] <= w["start"] < sg["out"] and not any(ma <= w["start"] <= mb for ma, mb in sg.get("mute", [])):
                out.append({"w": w["word"], "t0": round(sg["at"] + w["start"] - sg["in"], 3),
                            "t1": round(sg["at"] + min(w["end"], sg["out"]) - sg["in"], 3)})
    return out, meta["duration"]


def apply_fixes(words, fixes):
    """fixes: [["Blaine the underlay mint", "Lay the underlayment"], ...] - phrase replacements on the spoken words
    (case/punctuation-insensitive match). Replacement words share the matched words' time span evenly."""
    key = lambda s: re.sub(r"[^a-z0-9:]", "", s.lower())
    for old, new in fixes:
        ow, nw = old.split(), new.split()
        i = 0
        while i <= len(words) - len(ow):
            if all(key(words[i + k]["w"]) == key(ow[k]) for k in range(len(ow))):
                t0, t1 = words[i]["t0"], words[i + len(ow) - 1]["t1"]
                step = (t1 - t0) / max(len(nw), 1)
                words[i:i + len(ow)] = [{"w": x, "t0": round(t0 + step * j, 3), "t1": round(t0 + step * (j + 1), 3)} for j, x in enumerate(nw)]
                i += len(nw)
            else:
                i += 1
    return words


def build_spoken(sec, plan_dir, fixes):
    words, dur = spoken_display_words(sec, plan_dir)
    words = apply_fixes(words, fixes.get("all", []) + fixes.get(sec["id"], []))
    # Parakeet often ends a phrase with "." where he keeps talking ("...on top. with wind-driven rain").
    # If the next word is lower-case: no real pause -> make it a comma; a real pause (new piece/thought) -> capitalise.
    for i in range(len(words) - 1):
        a, b = words[i], words[i + 1]
        if re.search(r"[.?]$", a["w"]) and b["w"][:1].islower():
            if b["t0"] - a["t1"] < 0.6:
                a["w"] = a["w"][:-1] + ","
            else:
                b["w"] = b["w"][:1].upper() + b["w"][1:]
    if words and words[0]["w"][:1].islower():
        words[0]["w"] = words[0]["w"][:1].upper() + words[0]["w"][1:]
    for i, w in enumerate(words):  # sentence ends -> line breaks
        w["eos"] = bool(re.search(r"[.?!]$", w["w"])) or i == len(words) - 1
    return paginate(words), dur


def align_section(sentences, spoken, spans=None):
    out_words, report, ptr = [], [], 0
    all_spoken = spoken
    for si, sent in enumerate(sentences):
        disp = sent.split()
        toks, owner = [], []
        for i, d in enumerate(disp):
            for t in norm_tokens(d):
                toks.append(t); owner.append(i)
        span = spans[si] if spans else None
        if span:  # only look inside the stretch of VO where this sentence is actually said
            spoken = [s for s in all_spoken if span[0] <= s["t0"] < span[1]]
            ptr = 0
            if not spoken:
                report.append((sent, 0.0, None, None)); continue
            sp0, sp1 = spoken[0]["t0"], spoken[-1]["t1"]
        # search a window of spoken words after the pointer for the best local match
        best = None
        for start in range(ptr, min(len(spoken), ptr + 140)):
            win = [s["tok"] for s in spoken[start:start + len(toks) + 25]]
            sm = SequenceMatcher(None, toks, win, autojunk=False)
            m = sum(b.size for b in sm.get_matching_blocks())
            if best is None or m > best[0] or (m == best[0] and start < best[1]):
                best = (m, start, sm)
            if m == len(toks):
                break
        m, start, sm = best
        times = [None] * len(disp)
        last = start
        for b in sm.get_matching_blocks():
            for k in range(b.size):
                sw = spoken[start + b.b + k]
                i = owner[b.a + k]
                if times[i] is None:
                    times[i] = [sw["t0"], sw["t1"]]
                else:
                    times[i][1] = max(times[i][1], sw["t1"])
                last = max(last, start + b.b + k + 1)
        ptr = last
        # fill gaps: spread unmatched words between matched neighbours
        known = [i for i, t in enumerate(times) if t]
        if not known:
            report.append((sent, 0.0, None, None)); continue
        for i in range(len(disp)):
            if times[i]:
                continue
            prev = max([k for k in known if k < i], default=None)
            nxt = min([k for k in known if k > i], default=None)
            if prev is None:
                a, b, n, j = times[nxt][0] - 0.35 * (nxt - i), times[nxt][0], nxt, i
                times[i] = [max(a, 0), max(a, 0) + 0.3]
            elif nxt is None:
                times[i] = [times[prev][1] + 0.25 * (i - prev - 1), times[prev][1] + 0.25 * (i - prev)]
            else:
                gap0, gap1, n = times[prev][1], times[nxt][0], nxt - prev
                step = max(gap1 - gap0, 0) / n
                times[i] = [gap0 + step * (i - prev - 1), gap0 + step * (i - prev)]
        cov = m / max(len(toks), 1)
        if span:
            if cov < 0.5:
                # wording too different to trust word matches (e.g. reordered): sweep the highlight evenly
                # through the sentence across the time he's actually speaking it, weighted by word length
                wts = [len(d) + 2 for d in disp]; tot = sum(wts); acc = 0
                for i, wt in enumerate(wts):
                    times[i] = [sp0 + (sp1 - sp0) * acc / tot, sp0 + (sp1 - sp0) * (acc + wt) / tot]; acc += wt
            for t in times:  # keep everything inside the spoken stretch, in order
                t[0] = min(max(t[0], sp0), sp1); t[1] = min(max(t[1], t[0]), sp1)
            for i in range(1, len(times)):
                if times[i][0] < times[i - 1][0]:
                    times[i][0] = times[i - 1][0]
        for i, d in enumerate(disp):
            out_words.append({"w": d, "t0": round(times[i][0], 3), "t1": round(max(times[i][1], times[i][0] + 0.08), 3),
                              "eos": i == len(disp) - 1})
        report.append((sent, m / max(len(toks), 1), round(times[0][0], 2), round(times[-1][1], 2)))
    return out_words, report


def paginate(words):
    # split into sentences (eos) and long pauses first, then balance each sentence across evenly sized lines
    # so there are no one-word orphan lines ("spot.", "crushed.")
    sents, cur = [], []
    for w in words:
        if cur and (cur[-1]["eos"] or (w["t0"] - cur[-1]["t1"]) > 1.2):
            sents.append(cur); cur = []
        cur.append(w)
    if cur:
        sents.append(cur)
    pages = []
    for s in sents:
        total = len(" ".join(w["w"] for w in s))
        n = max(1, -(-total // MAXC))
        target = total / n
        line = []
        for w in s:
            cand = " ".join(x["w"] for x in line + [w])
            if line and len(pages) >= 0 and (len(cand) > MAXC + 4 or len(" ".join(x["w"] for x in line)) >= target):
                pages.append(line); line = []
            line.append(w)
        if line:
            pages.append(line)
    out = []
    for i, p in enumerate(pages):
        t0 = p[0]["t0"]
        nxt = pages[i + 1][0]["t0"] if i + 1 < len(pages) else None
        t1 = p[-1]["t1"] + 0.45
        if nxt is not None:
            t1 = min(t1, nxt) if nxt - p[-1]["t1"] < 0.6 else min(t1, nxt - 0.05)
        out.append({"t0": round(t0, 3), "t1": round(t1, 3), "words": [{k: w[k] for k in ("w", "t0", "t1")} for w in p]})
    return out


def main_spoken(fixes_file, plan_file):
    fixes = json.loads(Path(fixes_file).read_text(encoding="utf-8-sig")) if fixes_file else {}
    plan = json.loads(Path(plan_file).read_text(encoding="utf-8"))
    out_dir = ROOT / plan.get("captions_dir", str(Path(plan["out_dir"]).parent / "captions"))
    out_dir.mkdir(parents=True, exist_ok=True)
    for sec in plan["sections"]:
        pages, dur = build_spoken(sec, plan["out_dir"], fixes)
        (out_dir / f"{sec['id']}.json").write_text(json.dumps({"duration": dur, "pages": pages}, indent=1), encoding="utf-8")
        print(f"== {sec['id']} {sec['name']}: {len(pages)} caption lines")
        for p in pages:
            print(f"   [{p['t0']:6.2f}-{p['t1']:6.2f}] " + " ".join(w["w"] for w in p["words"]))


def main(script_file, plan_file):
    raw = json.loads(Path(script_file).read_text(encoding="utf-8"))
    script, spans_all = raw["sections"], raw.get("spans", {})
    plan = json.loads(Path(plan_file).read_text(encoding="utf-8"))
    out_dir = ROOT / Path(plan["out_dir"]).parent / "captions"
    out_dir.mkdir(parents=True, exist_ok=True)
    for sec in plan["sections"]:
        if sec["id"] not in script:
            continue
        spoken, dur = spoken_timeline(sec, plan["out_dir"])
        words, report = align_section(script[sec["id"]], spoken, spans_all.get(sec["id"]))
        pages = paginate(words)
        (out_dir / f"{sec['id']}.json").write_text(json.dumps({"duration": dur, "pages": pages}, indent=1), encoding="utf-8")
        print(f"== {sec['id']} {sec['name']}: {len(pages)} pages")
        for sent, cov, a, b in report:
            flag = "" if cov >= 0.6 else "   <-- weak match"
            print(f"   {cov * 100:5.0f}%  [{a}-{b}]  {sent[:70]}{flag}")


if __name__ == "__main__":
    # spoken mode (default for training videos, Matt v7): captions = what he actually says, with mishear fixes
    #   captions.py --spoken projects/<x>/caption_fixes.json projects/<x>/vo_plan.json
    if len(sys.argv) >= 4 and sys.argv[1] == "--spoken":
        main_spoken(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 3:
        main(sys.argv[1], sys.argv[2])
    else:
        sys.exit(__doc__)




