"""Search every video on the Training & Development shared drive for B-roll (rule 19).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\broll_find.py" --rebuild            # re-scan G: into 06 Assets\\broll_catalog.csv
    .venv\\Scripts\\python.exe "04 Tools\\broll_find.py" cricket              # files whose folder/name contain all words
    .venv\\Scripts\\python.exe "04 Tools\\broll_find.py" skip decking --all   # include .gvid (Vids projects) too

Words are matched case-insensitively against "folder/file" with separators ignored ("HClip" matches "h clip").
Rebuild at the start of every course (new footage lands on Drive all the time). Anything found may be copied/exported
and used without asking Matt (2026-11-17).
"""
import csv
import os
import re
import sys
from pathlib import Path

ROOT = os.environ.get("BARTLETT_DRIVE", r"G:\Shared drives\Training & Development")  # other PCs: set BARTLETT_DRIVE
CAT = Path(__file__).resolve().parent.parent / "06 Assets" / "broll_catalog.csv"
EXT = {".mp4", ".mov", ".m4v", ".avi", ".mts", ".gvid"}


def rebuild():
    rows = []
    for d, _, files in os.walk(ROOT):
        for f in files:
            e = os.path.splitext(f)[1].lower()
            if e in EXT:
                try:
                    sz = os.path.getsize(os.path.join(d, f))
                except OSError:
                    sz = -1
                rows.append((os.path.relpath(d, ROOT), f, e, round(sz / 1e6, 1)))
    with open(CAT, "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["folder", "file", "type", "MB"])
        w.writerows(sorted(rows))
    print(f"{len(rows)} files -> {CAT}")


def squash(s):
    return re.sub(r"[^a-z0-9]", "", s.lower())


def find(words, include_gvid):
    want = [squash(w) for w in words]
    with open(CAT, encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if r["type"] == ".gvid" and not include_gvid:
                continue
            hay = squash(r["folder"] + r["file"])
            if all(w in hay for w in want):
                print(f"{r['MB']:>8} MB  {os.path.join(ROOT, r['folder'], r['file'])}")


if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    if "--rebuild" in args:
        rebuild()
        args.remove("--rebuild")
    if args:
        allf = "--all" in args
        find([a for a in args if a != "--all"], allf)
