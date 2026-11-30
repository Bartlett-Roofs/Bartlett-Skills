"""Build the two share zips in Share\\ (run after any change to the skill, tools, templates or editor).

Usage:  .venv\\Scripts\\python.exe "04 Tools\\make_share.py"

    Share\\Training videos Claude kit.zip   the whole kit for a new PC (no footage, music, past projects or videos)
    Share\\bartlett-training-video.zip      just the skill (SKILL.md + the Plan Editor files) for someone who has the kit
Older zips are moved to Share\\old\\ with their date, never deleted.
"""
import datetime
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SHARE = ROOT / "Share"
KIT = "Training videos Claude"
EXAMPLE = "02 Projects/02 Drip Edge and Specialty Cuts"          # one course's plans, as a worked example
PLAN_FILES = ("caption_fixes.json", "edit.json", "make_edit.py", "script.json", "vo_plan.json")
SKIP_DIRS = {"__pycache__", "node_modules", ".venv", "_cache"}


def files_under(rel, keep=lambda p: True):
    base = ROOT / rel
    for p in sorted(base.rglob("*")):
        if p.is_file() and not (set(p.relative_to(ROOT).parts) & SKIP_DIRS) and keep(p):
            yield p


def kit_files():
    for name in ("CLAUDE.md", "HOW TO USE.md", "READ ME FIRST.md", "SETUP.md", "Start Here.bat"):
        if (ROOT / name).exists():
            yield ROOT / name
    yield ROOT / "01 Finished Videos" / "_index.md"
    for video in ("Sales", "Production"):
        for f in PLAN_FILES:
            p = ROOT / EXAMPLE / video / "01 Plan" / f
            if p.exists():
                yield p
    yield ROOT / "03 Skill" / "SKILL.md"
    yield from files_under("03 Skill/plan-editor")
    yield from files_under("04 Tools", lambda p: p.suffix in (".py", ".ps1", ".sh", ".txt"))
    yield from files_under("05 Graphics Templates")
    yield from files_under("06 Assets", lambda p: "Music" not in p.parts or p.name == "_music_log.md")


def archive_old(name):
    old = SHARE / name
    if old.exists():
        (SHARE / "old").mkdir(exist_ok=True)
        stamp = datetime.datetime.fromtimestamp(old.stat().st_mtime).strftime("%Y-%m-%d %H%M")
        shutil.move(str(old), str(SHARE / "old" / f"{old.stem} {stamp}{old.suffix}"))


def main():
    SHARE.mkdir(exist_ok=True)
    archive_old("Training videos Claude kit.zip")
    kit = SHARE / "Training videos Claude kit.zip"
    with zipfile.ZipFile(kit, "w", zipfile.ZIP_DEFLATED) as z:
        z.writestr(f"{KIT}/02 Projects/", "")
        n = 0
        for p in kit_files():
            z.write(p, f"{KIT}/{p.relative_to(ROOT).as_posix()}")
            n += 1
    print(f"-> {kit.name}: {n} files, {kit.stat().st_size / 1e6:.0f} MB")

    archive_old("bartlett-training-video.zip")
    sk = SHARE / "bartlett-training-video.zip"
    with zipfile.ZipFile(sk, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(ROOT / "03 Skill" / "SKILL.md", "bartlett-training-video/SKILL.md")
        for p in files_under("03 Skill/plan-editor"):
            z.write(p, f"bartlett-training-video/plan-editor/{p.name}")
    print(f"-> {sk.name}: {sk.stat().st_size / 1e3:.0f} KB")


if __name__ == "__main__":
    main()
