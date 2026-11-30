"""Print every spoken sentence of each section with its time in the cut VO track (for the shot plan).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\sentences.py" "02 Projects\\<NN Name>"
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
proj = ROOT / sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
plan = json.loads((proj / "01 Plan" / "vo_plan.json").read_text())
for sec in plan["sections"]:
    name = f"{sec['id']}_{sec['name'].replace(' ', '')}"
    meta = json.loads((ROOT / plan["out_dir"] / f"{name}.json").read_text())
    cache, out, cur, cs, te = {}, [], [], None, 0
    for sg in meta["segments"]:
        wf = [pc["words"] for pc in sec["pieces"] if pc["src"] == sg["src"]][0]
        if wf not in cache:
            cache[wf] = json.loads((ROOT / wf).read_text(encoding="utf-8"))["words"]
        for w in cache[wf]:
            if sg["in"] <= w["start"] < sg["out"]:
                t = sg["at"] + w["start"] - sg["in"]
                te = sg["at"] + min(w["end"], sg["out"]) - sg["in"]
                cs = t if cs is None else cs
                cur.append(w["word"])
                if re.search(r"[.?!]$", w["word"]):
                    out.append((cs, te, " ".join(cur))); cur, cs = [], None
    if cur:
        out.append((cs, te, " ".join(cur)))
    print(f"== {name} ({meta['duration']}s)")
    for a, b, t in out:
        print(f"  {a:6.2f}-{b:6.2f} {t}")
