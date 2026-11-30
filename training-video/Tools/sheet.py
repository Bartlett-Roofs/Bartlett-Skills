"""Tile images into one labelled contact sheet.
Usage: python tools/sheet.py out.jpg <folder-or-images...> [--cols 4] [--w 480]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

args = sys.argv[1:]
cols = int(args[args.index("--cols") + 1]) if "--cols" in args else 4
w = int(args[args.index("--w") + 1]) if "--w" in args else 480
args = [a for i, a in enumerate(args) if a not in ("--cols", "--w") and (i == 0 or args[i - 1] not in ("--cols", "--w"))]
out, srcs = args[0], args[1:]
files = []
for s in srcs:
    p = Path(s)
    files += sorted(p.glob("*.png")) + sorted(p.glob("*.jpg")) if p.is_dir() else [p]
ims = []
for f in files:
    im = Image.open(f).convert("RGBA")
    bg = Image.new("RGBA", im.size, (255, 0, 255, 255))  # magenta shows any transparency
    im = Image.alpha_composite(bg, im).convert("RGB")
    im = im.resize((w, int(im.height * w / im.width)))
    ImageDraw.Draw(im).text((6, 4), f.stem, fill=(255, 255, 0))
    ims.append(im)
h = ims[0].height
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * h), (0, 0, 0))
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * w, (i // cols) * h))
sheet.save(out, quality=88)
print(out)
