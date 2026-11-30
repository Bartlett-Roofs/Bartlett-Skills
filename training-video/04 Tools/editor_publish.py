"""Put a version into the Bartlett Plan Editor artifact (two small steps around Claude's own tool calls).

    1. stage:  .venv\\Scripts\\python.exe "04 Tools\\editor_publish.py" stage "<Video>\\10 Editor Project\\vN" "<session folder>\\editor-upload"
       Copies the preview packs (<project>\\web\\*) to <session folder>\\editor-upload\\<id>\\ and prints the file list.
       (The Artifact tool uploads only from the Claude session's own folder.) Claude then uploads them all in ONE
       Artifact call: action publish, url = the editor, asset: true, file_paths = that list.
    2. doc:    .venv\\Scripts\\python.exe "04 Tools\\editor_publish.py" doc "<Video>\\10 Editor Project\\vN" "<session folder>\\editor-upload" <assets.txt>
       <assets.txt> = one line per uploaded file, "<file name> <asset id>", copied from the upload result.
       Writes the asset ids into project.json and <session folder>\\editor-upload\\<id>-doc.json, and prints the
       database id. Claude then writes it with ArtifactData: action set, collection "projects", doc_id = that id,
       file_path = the -doc.json file. The editor opens the newest project by itself.

After the person presses Export, Claude reads "edits/<id>" (ArtifactData get, out_dir) and renders with
render_project.py "<project>" "<08 Versions>\\v<N+1>.mp4" --edits "<that json>".
"""
import datetime
import json
import re
import shutil
import sys
from pathlib import Path


def doc_id(project):
    s = f"{project['course']} {project['video']} {project['baseVersion']}"
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:120]


def stage(proj_dir, up_dir):
    proj_dir = Path(proj_dir).resolve()
    p = json.loads((proj_dir / "project.json").read_text(encoding="utf-8"))
    if not p.get("packs"):
        sys.exit("no preview packs in this project - run editor_project.py first")
    dest = Path(up_dir).resolve() / doc_id(p)
    dest.mkdir(parents=True, exist_ok=True)
    files = []
    for pk in p["packs"].values():
        src = proj_dir / pk["file"]
        shutil.copy2(src, dest / src.name)
        files.append(str(dest / src.name))
    print(json.dumps(files, indent=1))
    print(f"{len(files)} files, {sum(Path(f).stat().st_size for f in files) / 1e6:.0f} MB -> upload them in one call")


def doc(proj_dir, up_dir, ids_file):
    proj_dir = Path(proj_dir).resolve()
    pj = proj_dir / "project.json"
    p = json.loads(pj.read_text(encoding="utf-8"))
    ids = {}
    for line in Path(ids_file).read_text(encoding="utf-8").splitlines():
        parts = line.split()
        if len(parts) >= 2:
            ids[Path(parts[0]).name] = parts[-1]
    missing = []
    for pid, pk in p["packs"].items():
        name = Path(pk["file"]).name
        if name not in ids:
            missing.append(name)
        else:
            pk["asset"] = ids[name]
    if missing:
        sys.exit("no asset id for: " + ", ".join(missing))
    pj.write_text(json.dumps(p, indent=1), encoding="utf-8")
    did = doc_id(p)
    out = Path(up_dir).resolve() / f"{did}-doc.json"
    body = json.dumps(p, separators=(",", ":"))
    if len(body) > 240_000:
        sys.exit(f"project is {len(body)} bytes - over the editor database's 256 KiB document limit")
    out.write_text(json.dumps({"title": p["title"], "made": datetime.datetime.now().isoformat(timespec="seconds"),
                               "project": body}), encoding="utf-8")
    print(f"doc_id: {did}\nfile_path: {out}")


if __name__ == "__main__":
    if len(sys.argv) >= 4 and sys.argv[1] == "stage":
        stage(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 5 and sys.argv[1] == "doc":
        doc(sys.argv[2], sys.argv[3], sys.argv[4])
    else:
        sys.exit(__doc__)
