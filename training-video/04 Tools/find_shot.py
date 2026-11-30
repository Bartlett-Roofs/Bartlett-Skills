"""Map review-note timestamps (m:ss in the delivered video) to the exact shot in an edit.json.

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\find_shot.py" "02 Projects\\<NN Name>\\<Video>\\01 Plan\\edit.json" 1:01 1:58 3:46 ...

Prints, for each time: the part (open / section NN / card / outro), the time inside that section's VO track, and the
overlay on screen then (source file + in point) - or "on camera" if no overlay covers it. Timestamps must refer to
the version built from THIS edit.json (notes are written against the last delivered version).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def dur(f):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                                capture_output=True, text=True).stdout)


def p(x):
    return x if ":" in x[:3] else str(ROOT / x)


def main(edit_file, stamps):
    e = json.loads(Path(p(edit_file)).read_text(encoding="utf-8"))
    parts, t = [], 0.0
    for part in e["parts"]:
        if part["type"] == "clip":
            d = part["dur"]
        elif part["type"] == "recap":
            d = sum(b["dur"] for b in part["beats"]) + part.get("end", 5.0)
        else:
            d = dur(p(part["vo"])) + part.get("tail", 0)
        parts.append((t, t + d, part))
        t += d
    for s in stamps:
        m, sec = s.split(":") if ":" in s else ("0", s)
        w = int(m) * 60 + float(sec)
        hit = next(((a, b, pt) for a, b, pt in parts if a <= w < b), None)
        if not hit:
            print(f"{s:>6}  past the end ({t:.1f}s)"); continue
        a, b, pt = hit
        rel = w - a
        if pt["type"] == "recap":
            bt, k = 0.0, 0
            for k, b in enumerate(pt["beats"]):
                if bt <= rel < bt + b["dur"]:
                    break
                bt += b["dur"]
            else:
                print(f"{s:>6}  recap end card  {rel:.1f}s"); continue
            print(f"{s:>6}  recap beat {k + 1}  {os.path.basename(pt['beats'][k]['src'])}  in {pt['beats'][k].get('in', 0) + rel - bt:.1f}s"); continue
        if pt["type"] == "clip":
            print(f"{s:>6}  {pt['name']:10} clip  {os.path.basename(pt['src'])}  in {pt.get('in', 0) + rel:.1f}s"); continue
        ov = [o for o in pt["overlays"] if o["at"] <= rel < o["at"] + o["dur"]]
        what = (f"{os.path.basename(ov[-1]['src'])}  in {ov[-1].get('in', 0) + rel - ov[-1]['at']:.1f}s"
                f"  (shot {ov[-1]['at']:.1f}-{ov[-1]['at'] + ov[-1]['dur']:.1f} in the VO)") if ov else "on camera"
        print(f"{s:>6}  section {pt['name']:4} VO {rel:5.1f}s  {what}")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2:])
