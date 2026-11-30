"""Write the caption render jobs for a project (one transparent caption overlay per section).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\make_caption_jobs.py" "02 Projects\\<NN Name>"

Reads 01 Plan\\edit.json + 06 Captions\\NN.json, writes 05 Graphics\\render jobs\\captions.json.
Render with:  node "05 Graphics Templates\\render.mjs" "<jobs file>" --outdir "02 Projects\\<NN Name>\\05 Graphics"
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

proj = ROOT / sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
e = json.loads((proj / "01 Plan" / "edit.json").read_text())
jobs = []
for p in e["parts"]:
    if p["type"] != "section":
        continue
    c = json.loads((proj / "06 Captions" / f"{p['name']}.json").read_text(encoding="utf-8"))
    total = c["duration"] + p.get("tail", 0)
    jobs.append({"template": "training-captions", "output": f"{p['name']}_Captions.mov",
                 "data": {"pages": c["pages"], "durationFrames": int(round(total * 30)) + 2}})
out = proj / "05 Graphics" / "render jobs" / "captions.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(jobs, ensure_ascii=False), encoding="utf-8")
print(f"{len(jobs)} caption jobs -> {out}")
