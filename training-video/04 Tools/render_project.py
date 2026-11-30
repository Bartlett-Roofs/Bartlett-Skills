"""Render a training video, full quality, from an editor project (after the person's hand edits).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\render_project.py" "<Video>\\10 Editor Project\\vN" <output.mp4> [--edits edits.json]

Reads <project>\\project.json (made by editor_project.py) and, when given, the edited tracks the Bartlett Plan Editor
saved (edits.json = the editor's "edits/<id>" document: {"tracks": "<json>"} or {"tracks": [...]}).
Every clip is placed exactly where the editor shows it, from the FULL-QUALITY media in <project>\\media (never the
light web copies): video tracks V1 -> V4 stacked bottom to top (see-through graphics keep their alpha), fades in,
hidden/muted tracks left out, every audio clip at its volume, then the same limiter as assemble.py.
Output: 1920x1080, 30 fps, H.264 + AAC 48 kHz, like assemble.py.
"""
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assemble import probe_dur  # noqa: E402
from encoder import h264  # noqa: E402

FPS, W, H, SR = 30, 1920, 1080, 48000


def main(proj_dir, out, edits=None):
    proj_dir = Path(proj_dir).resolve()
    P = json.loads((proj_dir / "project.json").read_text(encoding="utf-8"))
    tracks = P["tracks"]
    if edits:
        e = json.loads(Path(edits).read_text(encoding="utf-8"))
        t = e.get("tracks", e)
        tracks = json.loads(t) if isinstance(t, str) else t
    media = P["media"]
    clips = [(tr, c) for tr in tracks for c in tr["clips"]]
    tot = max([P["duration"]] + [c["start"] + c["dur"] for _, c in clips])
    n = int(round(tot * FPS))
    tot = n / FPS

    inputs, graph = [], [f"color=c=black:s={W}x{H}:r={FPS}:d={tot + 1},format=yuv420p[base]"]
    cur, k = "base", 0
    for tid in ("V1", "V2", "V3", "V4"):
        tr = next((t for t in tracks if t["id"] == tid), None)
        if not tr or tr.get("muted"):
            continue
        for c in sorted(tr["clips"], key=lambda c: c["start"]):
            m = media[c["media"]]
            f = m["file"]
            if not (proj_dir / f).exists():
                sys.exit(f"missing full-quality media {f} - only clips Claude made can be rendered")
            dec = ["-c:v", "libvpx-vp9"] if f.endswith(".webm") else []
            inputs += [*dec, "-ss", f"{c['in']:.4f}", "-t", f"{c['dur'] + 0.1:.4f}", "-i", f]
            i = sum(1 for a in inputs if a == "-i") - 1
            fade = f",fade=t=in:st=0:d={c['fadeIn']}:alpha=1" if c.get("fadeIn") else ""
            graph.append(f"[{i}:v]setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H},setsar=1,format=yuva420p{fade},"
                         f"trim=duration={c['dur']:.4f},setpts=PTS+{c['start']:.4f}/TB[v{k}]")
            a, b = c["start"] - 0.5 / FPS, c["start"] + c["dur"] - 0.5 / FPS
            graph.append(f"[{cur}][v{k}]overlay=eof_action=pass:format=yuv420:"
                         f"enable='gte(t,{a:.4f})*lt(t,{b:.4f})'[o{k}]")
            cur, k = f"o{k}", k + 1
    graph.append(f"[{cur}]trim=end_frame={n},setpts=PTS-STARTPTS,format=yuv420p[V]")

    alabels = []
    for tid in ("A1", "A2"):
        tr = next((t for t in tracks if t["id"] == tid), None)
        if not tr or tr.get("muted"):
            continue
        for c in tr["clips"]:
            f = media[c["media"]]["file"]
            inputs += ["-ss", f"{c['in']:.4f}", "-t", f"{c['dur']:.4f}", "-i", f]
            i = sum(1 for a in inputs if a == "-i") - 1
            g = c.get("gain", 1) * tr.get("gain", 1)
            graph.append(f"[{i}:a]aresample={SR},aformat=channel_layouts=stereo,asetpts=PTS-STARTPTS,"
                         f"volume={g:.4f},adelay={int(round(c['start'] * 1000))}:all=1[a{len(alabels)}]")
            alabels.append(f"[a{len(alabels)}]")
    if alabels:
        graph.append("".join(alabels) + f"amix=inputs={len(alabels)}:duration=longest:normalize=0,"
                     f"alimiter=limit=0.89,apad,atrim=end_sample={n * SR // FPS}[A]")
    else:
        graph.append(f"anullsrc=r={SR}:cl=stereo,atrim=end_sample={n * SR // FPS}[A]")

    script = proj_dir / "_render_graph.txt"
    script.write_text(";\n".join(graph), encoding="utf-8")
    out = str(Path(out).resolve())
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-/filter_complex", script.name, "-map", "[V]", "-map", "[A]",
           *h264("p5", 20, vbr=True), "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
           "-ac", "2", "-movflags", "+faststart", "-frames:v", str(n), out]
    r = subprocess.run(cmd, cwd=proj_dir, capture_output=True, text=True)
    script.unlink(missing_ok=True)
    if r.returncode:
        sys.exit(r.stderr[-3000:])
    print(f"-> {out}  ({probe_dur(out):.2f}s, {k} video clips, {len(alabels)} audio clips)")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    ed = sys.argv[sys.argv.index("--edits") + 1] if "--edits" in sys.argv else None
    main(sys.argv[1], sys.argv[2], ed)
