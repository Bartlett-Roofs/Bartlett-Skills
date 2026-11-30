"""Rule 35 spot check: one contact sheet of the shots whose source matches any of the given words, in the RENDERED video.

Usage: .venv\\Scripts\\python.exe "04 Tools\\spot_check.py" "<...>\\<Video>\\01 Plan\\edit.json" <vN> <word> [<word> ...]
For each matching overlay: frames at 25 %, 50 % and 75 % of its time on screen (captions show the line being said).
Writes <Video>\\07 Review\\<vN>_spot.jpg and prints the shot list with times.
"""
import json
import os
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def dur(p):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(ROOT / p)],
                         capture_output=True, text=True).stdout
    return float(out.strip() or 0)


def main(edit, ver, words):
    e = json.loads(Path(edit).read_text(encoding="utf-8"))
    vid = Path(edit).resolve().parent.parent
    video = vid / "08 Versions" / f"{ver}.mp4"
    t, hits = 0.0, []
    for p in e["parts"]:
        if p["type"] == "recap":  # last part; its beats aren't overlays
            break
        d = p["dur"] if p["type"] == "clip" else dur(p["vo"]) + p.get("tail", 0)
        for o in p.get("overlays", []):
            if any(w.lower() in os.path.basename(o["src"]).lower() for w in words):
                hits.append((p["name"], t + o["at"], o.get("dur", 3), os.path.basename(o["src"])))
        t += d
    with tempfile.TemporaryDirectory() as td:
        for k, (sec, at, d, name) in enumerate(hits):
            print(f"sec {sec}  {int(at // 60)}:{at % 60:04.1f}  {d:4.1f}s  {name}")
            for f in (0.25, 0.5, 0.75):
                ts = at + d * f
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{ts:.2f}", "-i", str(video), "-frames:v", "1",
                                "-vf", "scale=400:-2", os.path.join(td, f"{k:02d}_{ts:07.1f}s.jpg")])
        out = vid / "07 Review" / f"{ver}_spot.jpg"
        subprocess.run([sys.executable, str(ROOT / "04 Tools" / "sheet.py"), str(out), td, "--cols", "6", "--w", "400"],
                       capture_output=True)
    print("->", out)


if __name__ == "__main__":
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2], sys.argv[3:])
