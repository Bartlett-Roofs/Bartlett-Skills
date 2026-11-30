"""Join check: every VO join AND every hidden camera jump inside the cut VO tracks must sit under a cut-away
(with >= 0.1 s margin), so nothing jumps on camera.

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\check_joins.py" "02 Projects\\<NN Name>"

Hidden jumps come from running flashcheck on each cut VO track (04 Cut VO\\NN_*.mp4.cuts.json):
    .venv\\Scripts\\python.exe "04 Tools\\flashcheck.py" "<track>.mp4" 0 0.2
Known false positives (fast motion inside one continuous take) can be listed in 01 Plan\\edit.json as
"ignore_jumps": {"06": [53.8]}. Also prints where the on-camera (base) video is visible.
Exit code 1 if anything is uncovered.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
proj = ROOT / sys.argv[1] if len(sys.argv) > 1 else sys.exit(__doc__)
e = json.loads((proj / "01 Plan" / "edit.json").read_text())
ignore = e.get("ignore_jumps", {})
bad = 0
for part in e["parts"]:
    if part["type"] != "section":
        continue
    vo_mp4 = ROOT / part["vo"]
    vo = json.loads(vo_mp4.with_suffix(".json").read_text())
    joins = [s["at"] for s in vo["segments"][1:]]
    cuts_file = Path(str(vo_mp4) + ".cuts.json")
    hidden = [c / 30 for c in json.loads(cuts_file.read_text())["cuts"]] if cuts_file.exists() else []
    hidden = [h for h in hidden if not any(abs(h - x) < 0.2 for x in ignore.get(part["name"], []))]
    cov = sorted((o["at"], o["at"] + o["dur"]) for o in part["overlays"])
    m = []
    for a, b in cov:  # the assembler closes gaps < 0.4 s
        if m and a - m[-1][1] < 0.4:
            m[-1][1] = max(m[-1][1], b)
        else:
            m.append([a, b])
    gaps = [(a, b) for a, b in zip([0] + [x[1] for x in m], [x[0] for x in m] + [vo["duration"]]) if b - a > 0.05]
    print(f"== {part['name']}  on camera: " + ", ".join(f"{a:.2f}-{b:.2f}" for a, b in gaps))
    for kind, ts in (("join", joins), ("hidden jump", hidden)):
        for j in ts:
            if not any(a <= j - 0.1 and j + 0.1 <= b for a, b in m):
                bad += 1
                print(f"   NOT COVERED: {kind} at {j:.3f}s")
    if not cuts_file.exists():
        print("   (no hidden-jump scan yet: run flashcheck on this VO track)")
print("joins/jumps not covered:", bad)
sys.exit(1 if bad else 0)
