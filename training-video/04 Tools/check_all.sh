#!/usr/bin/env bash
# Step 17 checks for one video: check_all.sh "<course folder>" <Sales|Production> <vN>
# Prints joins, script check, qc flags, flash hits, loudness; writes a 2-s frame sheet to <video>/07 Review/<vN>_every2_*.jpg
cd "$(dirname "$0")/.."
export PYTHONIOENCODING=utf-8
PY=.venv/Scripts/python.exe
P="02 Projects/$1/$2"; V="$P/08 Versions/$3.mp4"
echo "=== $1 / $2 / $3"
echo "--- joins";   $PY "04 Tools/check_joins.py" "$P" 2>&1 | tail -2
echo "--- script";  $PY "04 Tools/script_check.py" "$P/01 Plan/script.json" "$P/01 Plan/vo_plan.json" 2>&1 | grep -E "EXTRA|MISSING|WEAK|RESULT"
echo "--- qc";      $PY "04 Tools/qc.py" "$P/01 Plan/edit.json" 2>&1 | grep -E "SOFT|SHAKY" | head -20
echo "--- flash";   $PY "04 Tools/flashcheck.py" "$V" 8 0.2 2>&1 | tail -6
echo "--- loudness"; ffmpeg -nostats -i "$V" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1
echo "--- decode";  ffmpeg -v error -i "$V" -f null - 2>&1 | head -3; echo "(decode done)"
[ "$FULL" = 1 ] || exit 0  # rule 35: whole-video frame sheet only when FULL=1
T="_cache/every2_$(echo "$1$2" | tr -cd 'A-Za-z0-9')"; rm -rf "$T"; mkdir -p "$T"
ffmpeg -v error -i "$V" -vf "fps=0.5,scale=320:-2" "$T/t%04d.jpg"
n=0; for f in "$T"/t*.jpg; do s=$(( (10#$(basename "$f" .jpg | tr -d t) - 1) * 2 )); mv "$f" "$T/$(printf '%04d' $s)s.jpg"; done
ls "$T"/*.jpg | split -l 48 -d - "$T/chunk_"
for c in "$T"/chunk_*; do d="$T/$(basename $c)_d"; mkdir -p "$d"; xargs -a "$c" -d '\n' -I{} mv {} "$d/"
  $PY "04 Tools/sheet.py" "$P/07 Review/$3_every2_$(basename $c | tr -d chunk_).jpg" "$d" --cols 8 --w 320 >/dev/null; done
ls "$P/07 Review/$3_every2_"*.jpg
