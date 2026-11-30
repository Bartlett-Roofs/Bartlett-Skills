"""Print a take's words with timings between two times (to pick exact VO cut points).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\words_at.py" "<...\\03 Transcripts\\<take>\\words.json>" <from_s> <to_s>
"""
import json
import sys

if len(sys.argv) < 4:
    sys.exit(__doc__)
w = json.load(open(sys.argv[1], encoding="utf-8"))["words"]
a, b = float(sys.argv[2]), float(sys.argv[3])
print(" ".join(f"{x['word']}@{x['start']:.2f}-{x['end']:.2f}" for x in w if a <= x["start"] <= b))
