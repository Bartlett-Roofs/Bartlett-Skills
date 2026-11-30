"""Script coverage check: does every section's VO actually say the script's What, Why and How?

Usage:
    .venv\\Scripts\\python.exe tools\\script_check.py projects\\<name>\\script.json projects\\<name>\\vo_plan.json

script.json (copied verbatim from the Drive script doc):
    Sales:      {"sections": {"01": {"what": "...", "why": "...", "how": "...", "exclude": "<Production Install line>"}, ...}}
    Production: {"sections": {"01": {"what": "...", "why": "...", "install": "...", "exclude": "<Sales How line>"}, ...}}
    ("exclude" is optional: if the other video's line is spoken in this cut, it prints an EXTRA? warning.)

For each part it looks for the best-matching stretch of the section's spoken words (Parakeet timeline of the cut
VO track) and scores how many of the part's content words (stopwords ignored, numbers/plurals normalised) are said.
  FOUND   >= 50% of content words said in one stretch
  WEAK    30-50%  (probably reworded - listen to confirm)
  MISSING < 30%   -> the section needs that part recorded / pulled from another take before the edit is done
Exit code 1 if anything is MISSING, so it can't be skipped silently.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from captions import norm_tokens, spoken_timeline  # noqa: E402

STOP = set("a an the and or of to in on at is are be it its it's this that these those with for from by as if any "
           "we we're you your our their there they them so like just will can do does into onto over under up "
           "out than then more most even".split())


def content(text):
    toks = [t for w in text.split() for t in norm_tokens(w)]
    return [t for t in toks if t and t not in STOP]


def best_window(part, spoken):
    want = content(part)
    if not want:
        return 1.0, None, None
    toks = [s["tok"] for s in spoken]
    n = len(want)
    best = (0.0, None, None)
    win = max(int(n * 2.2), n + 8)
    for i in range(0, max(len(toks) - 1, 1)):
        seg = toks[i:i + win]
        pool = list(seg)
        hit = 0
        for w in want:
            if w in pool:
                pool.remove(w); hit += 1
        score = hit / n
        if score > best[0]:
            j = min(i + win, len(spoken)) - 1
            best = (score, spoken[i]["t0"], spoken[j]["t1"])
    return best


def main(script_file, plan_file):
    script = json.loads(Path(script_file).read_text(encoding="utf-8"))["sections"]
    plan = json.loads(Path(plan_file).read_text(encoding="utf-8"))
    missing = warned = 0
    for sec in plan["sections"]:
        parts = script.get(sec["id"])
        if not parts:
            print(f"== {sec['id']} {sec['name']}: NOT IN SCRIPT FILE"); missing += 1; continue
        spoken, _ = spoken_timeline(sec, plan["out_dir"])
        print(f"== {sec['id']} {sec['name']}")
        third = "install" if "install" in parts else "how"     # Production scripts: What / Why / Install
        for key in ("what", "why", third):
            sc, a, b = best_window(parts.get(key, ""), spoken)
            status = "FOUND  " if sc >= 0.5 else ("WEAK   " if sc >= 0.3 else "MISSING")
            if sc < 0.3:
                missing += 1
            where = f"@ {a:6.1f}s" if a is not None else ""
            print(f"   {status} {key.upper():7} {sc * 100:4.0f}%  {where}  {parts.get(key, '')[:70]}")
        # "exclude" = the OTHER video's line (Sales: the Install line, Production: the How line) - it shouldn't be in this cut
        if parts.get("exclude"):
            sc, a, b = best_window(parts["exclude"], spoken)
            if sc >= 0.8:   # How & Install share specs (nail spacing, gaps) - real leaks score 88-100%, shared wording 60-72%
                warned += 1
                print(f"   EXTRA?  other video's line {sc * 100:4.0f}% @ {a:6.1f}s  {parts['exclude'][:60]}  <- listen; cut it if it's really there")
    if warned:
        print(f"\n{warned} section(s) may contain the other video's line (Sales vs Production) - check before editing")
    print("\nRESULT:", f"every section has What / Why / {third.capitalize()}" if not missing else f"{missing} part(s) MISSING - fix before editing")
    sys.exit(1 if missing else 0)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
