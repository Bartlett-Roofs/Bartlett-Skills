"""Export a training video as separate layer files for the Bartlett Training Editor (manual fixes).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\layers.py" "02 Projects\\<NN Name>\\<Video>\\01 Plan\\edit.json" [--version vN]

Reads the same edit.json that assemble.py renders (it does NOT change the plan or assemble.py) and writes, into
    <Video>\\09 Editor Layers\\v<N>\\
one file per editor track, every file starting at 0:00 and exactly as long as the finished video:
    V1 Picture.mp4      the base picture: on-camera VO video, open/close clips (black under cards and the recap)
    V2 B-roll.webm      every cut-away shot and recap beat, see-through everywhere else
    V3 Titles.webm      title cards, section banners, notes, the recap list + end card (see-through)
    V4 Captions.webm    the spoken-word captions (see-through)
    A1 Voice-over.wav   the cut VO (silent under cards, clips and the recap)
    A2 Music.wav        the music bed, already ducked under the VO exactly like the render
    Shot list.md        where every part and B-roll shot starts, and which source file/time it came from
    HOW TO LOAD.txt     how to put the files on the editor's tracks
See-through layers are VP9 + alpha WebM (the editor shows and exports them over the picture - tested 2026-11-30).
"""
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import assemble  # noqa: E402  (reuses its paths, fit(), stabilized() and probe_dur() - unchanged)
from assemble import FPS, fit, p, probe_dur, stabilized  # noqa: E402
from encoder import h264  # noqa: E402

ROOT = assemble.ROOT
SR = 48000
W, H = 1920, 1080
VP9 = ["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-deadline", "good", "-cpu-used", "5",
       "-row-mt", "1", "-crf", "30", "-b:v", "0", "-g", str(FPS)]
X264 = [*h264("p5", 20, vbr=True), "-pix_fmt", "yuv420p", "-g", str(FPS)]


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit(f"ffmpeg failed:\n{' '.join(map(str, cmd))[:1500]}\n{r.stderr[-2000:]}")


def frames(sec):
    return max(int(round(sec * FPS)), 1)


def tc(sec):
    m, s = divmod(sec, 60)
    return f"{int(m)}:{s:05.2f}"


def is_card(src):
    s = str(src).replace("\\", "/").lower()
    return s.endswith(".mov") and "05 graphics" in s


def is_caption(src):
    return "caption" in Path(src).name.lower()


def windows(overlays, total):
    """B-roll windows exactly as assemble.render_section places them (flash-frame guard + xfade)."""
    snap = lambda t: round(t * FPS) / FPS
    wins = [[snap(o["at"]), snap(o["at"] + o["dur"]), o] for o in sorted(overlays, key=lambda o: o["at"])]
    for a, b in zip(wins, wins[1:]):
        if 0 <= b[0] - a[1] < 0.4 or a[1] > b[0]:
            a[1] = b[0]
    if wins and total - wins[-1][1] < 0.4:
        wins[-1][1] = total + 0.2
    if wins and wins[0][0] < 0.4:
        wins[0][0] = 0.0
    for a, b in zip(wins, wins[1:]):
        if b[2].get("xfade") and abs(a[1] - b[0]) < 0.05:
            a[1] = b[0] + snap(b[2]["xfade"])
            a[2] = dict(a[2], dur=a[2]["dur"] + b[2]["xfade"])
    return wins


class Graph:
    def __init__(self):
        self.inputs, self.g = [], []

    def inp(self, args):
        self.inputs += args
        return sum(1 for a in self.inputs if a == "-i") - 1


def add_broll(G, cur, wins, off):
    """Overlay B-roll windows (shifted by off seconds) on stream cur; returns the new stream label."""
    fr = 1.0 / FPS
    for k, (t0, t1, ov) in enumerate(wins):
        d = t1 - t0
        src, tin = p(ov["src"]), ov.get("in", 0)
        if ov.get("stab"):
            src, tin = stabilized(ov["src"], tin, ov["dur"])
        feed = d + 0.6
        if src.endswith(".mov") and "Diagram" in src:
            tin = max(tin, 0.36)
            feed = max(min(feed, probe_dur(src) - 0.36 - tin), 0.1)
        i = G.inp(["-ss", str(tin), "-t", str(feed), "-i", src])
        G.g.append(fit(f"{i}:v", f"o{k}f", d, ov.get("pan")))
        xf = f",fade=t=in:st={t0 + off:.4f}:d={ov['xfade']}:alpha=1" if ov.get("xfade") else ""
        G.g.append(f"[o{k}f]tpad=stop_mode=clone:stop_duration={d + 1:.2f},format=yuva420p,"
                   f"setpts=PTS+{t0 + off}/TB{xf}[o{k}]")
        a, b = t0 + off - fr / 2, t1 + off - fr / 2
        G.g.append(f"[{cur}][o{k}]overlay=eof_action=repeat:format=yuv420:enable='gte(t,{a:.4f})*lt(t,{b:.4f})'[b{k}]")
        cur = f"b{k}"
    return cur


def add_labels(G, cur, labels, off, tag):
    for k, lb in enumerate(labels):
        i = G.inp(["-i", p(lb["src"])])
        G.g.append(f"[{i}:v]setpts=PTS-STARTPTS+{lb.get('at', 0) + off}/TB,format=yuva420p[{tag}{k}]")
        G.g.append(f"[{cur}][{tag}{k}]overlay=eof_action=pass:format=yuv420[{tag}o{k}]")
        cur = f"{tag}o{k}"
    return cur


def add_card(G, cur, card_src, cd, fade_in=None, fade_out=None):
    i = G.inp(["-t", str(cd), "-i", p(card_src)])
    G.g.append(fit(f"{i}:v", "cdf", cd))
    fx = ""
    if fade_in:
        fx += f",fade=t=in:d={fade_in}:alpha=1"
    if fade_out:
        fx += f",fade=t=out:st={cd - fade_out}:d={fade_out}:alpha=1"
    G.g.append(f"[cdf]format=yuva420p{fx}[cd]")
    G.g.append(f"[{cur}][cd]overlay=eof_action=pass:format=yuv420:enable='lt(t,{cd:.4f})'[cdo]")
    return "cdo"


def encode(G, cur, n, out, alpha):
    G.g.append(f"[{cur}]trim=end_frame={n},setpts=PTS-STARTPTS,format={'yuva420p' if alpha else 'yuv420p'}[V]")
    run(["ffmpeg", "-y", "-v", "error", *G.inputs, "-filter_complex", ";".join(G.g), "-map", "[V]",
         *(VP9 if alpha else X264), "-an", "-frames:v", str(n), out])


def blank(G, n, alpha):
    d = n / FPS + 1
    if alpha:
        G.g.append(f"color=c=black@0.0:s={W}x{H}:r={FPS}:d={d},format=yuva420p[base]")
    else:
        G.g.append(f"color=c=black:s={W}x{H}:r={FPS}:d={d},format=yuv420p[base]")
    return "base"


def silence(n, out):
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo",
         "-af", f"atrim=end_sample={n * SR // FPS}", "-c:a", "pcm_s16le", out])


def render_part(part, cache, shots, start):
    """Render one plan part into the 5 per-track files; returns its frame count."""
    name, typ = part["name"], part["type"]
    f = {k: str(cache / f"{name}_{k}") for k in ("V1.mp4", "V2.webm", "V3.webm", "V4.webm", "A1.wav")}

    if typ == "clip":
        n = frames(part["dur"])
        card = is_card(part["src"])
        # V1: the clip itself (black when it is a full-screen card - the card goes on V3)
        G = Graph()
        cur = blank(G, n, False)
        if not card:
            i = G.inp(["-ss", str(part.get("in", 0)), "-t", str(part["dur"]), "-i", p(part["src"])])
            G.g.append(fit(f"{i}:v", "cv", part["dur"], part.get("pan")))
            fx = (f",fade=t=in:d={part['fade_in']}" if part.get("fade_in") else "") + (
                f",fade=t=out:st={part['dur'] - part['fade_out']}:d={part['fade_out']}" if part.get("fade_out") else "")
            G.g.append(f"[cv]null{fx}[cvf]")
            G.g.append(f"[{cur}][cvf]overlay=eof_action=repeat[cvo]")
            cur = "cvo"
            shots.append((start, f"{name}: clip", part["src"], part.get("in", 0), part["dur"]))
        encode(G, cur, n, f["V1.mp4"], False)
        for k in ("V2.webm", "V4.webm"):
            G = Graph()
            encode(G, blank(G, n, True), n, f[k], True)
        G = Graph()
        cur = blank(G, n, True)
        if card:
            cur = add_card(G, cur, part["src"], part["dur"], part.get("fade_in"), part.get("fade_out"))
            shots.append((start, f"{name}: title card (V3)", part["src"], 0, part["dur"]))
        encode(G, cur, n, f["V3.webm"], True)
        silence(n, f["A1.wav"])

    elif typ == "section":
        vo = p(part["vo"])
        vo_d, tail = probe_dur(vo), part.get("tail", 0.0)
        total = vo_d + tail
        card = part.get("card")
        cd = card["dur"] if card else 0.0
        n = frames(cd + total)
        labels = part.get("labels", [])
        # V1: black under the card, then the on-camera VO video, last frame held through the tail
        G = Graph()
        i = G.inp(["-i", vo])
        G.g.append(f"[{i}:v]setpts=PTS-STARTPTS,fps={FPS},scale={W}:{H},setsar=1,format=yuv420p,"
                   f"tpad=start_duration={cd}:start_mode=add:color=black,"
                   f"tpad=stop_mode=clone:stop_duration={tail + 1}[base]")
        encode(G, "base", n, f["V1.mp4"], False)
        # V2: the cut-aways
        wins = windows(part.get("overlays", []), total)
        G = Graph()
        encode(G, add_broll(G, blank(G, n, True), wins, cd), n, f["V2.webm"], True)
        for t0, t1, ov in wins:
            shots.append((start + cd + t0, f"{name}: B-roll (V2)", ov["src"], ov.get("in", 0), t1 - t0))
        # V3: card + banners/notes; V4: captions
        G = Graph()
        cur = blank(G, n, True)
        if card:
            cur = add_card(G, cur, card["src"], cd)
            shots.append((start, f"{name}: title card (V3)", card["src"], 0, cd))
        encode(G, add_labels(G, cur, [l for l in labels if not is_caption(l["src"])], cd, "t"), n, f["V3.webm"], True)
        G = Graph()
        encode(G, add_labels(G, blank(G, n, True), [l for l in labels if is_caption(l["src"])], cd, "c"),
               n, f["V4.webm"], True)
        for lb in labels:
            shots.append((start + cd + lb.get("at", 0), f"{name}: {'caption (V4)' if is_caption(lb['src']) else 'banner (V3)'}",
                          lb["src"], 0, None))
        # A1: silence under the card, then the VO (padded through the tail)
        run(["ffmpeg", "-y", "-v", "error", "-i", vo, "-af",
             f"aresample={SR},asetpts=PTS-STARTPTS,adelay={int(round(cd * 1000))}:all=1,apad,"
             f"atrim=end_sample={n * SR // FPS}", "-ac", "2", "-c:a", "pcm_s16le", f["A1.wav"]])

    elif typ == "recap":
        total = sum(b["dur"] for b in part["beats"]) + part.get("end", 5.0)
        n = frames(total)
        ovs, t = [], 0.0
        for b in part["beats"]:
            ovs.append(dict(b, at=t))
            t += b["dur"]
        G = Graph()
        encode(G, blank(G, n, False), n, f["V1.mp4"], False)
        wins = windows(ovs, total)
        G = Graph()
        encode(G, add_broll(G, blank(G, n, True), wins, 0.0), n, f["V2.webm"], True)
        for t0, t1, ov in wins:
            shots.append((start + t0, f"{name}: recap beat (V2)", ov["src"], ov.get("in", 0), t1 - t0))
        G = Graph()
        encode(G, add_labels(G, blank(G, n, True), [{"src": part["overlay"], "at": 0.0}], 0.0, "r"),
               n, f["V3.webm"], True)
        shots.append((start, f"{name}: recap list + end card (V3)", part["overlay"], 0, total))
        G = Graph()
        encode(G, blank(G, n, True), n, f["V4.webm"], True)
        silence(n, f["A1.wav"])
    else:
        sys.exit(f"unknown part type {typ!r} in {name}")
    return n, f


def join(files, out):
    lst = Path(out).with_suffix(".concat.txt")
    lst.write_text("".join(f"file '{x.replace(chr(92), '/')}'\n" for x in files), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", out])
    lst.unlink()


def music_bed(spec, vo_wav, tot, out):
    """The render's music bed on its own: same volume, fades and VO-keyed ducking as assemble.py."""
    m = spec["music"]
    run(["ffmpeg", "-y", "-v", "error", "-i", vo_wav, "-stream_loop", "-1", "-i", p(m["src"]), "-filter_complex",
         f"[1:a]aresample={SR},volume={m.get('volume', 0.28)},atrim=duration={tot},"
         f"afade=t=in:d=1.5,afade=t=out:st={tot - 3}:d=3[m];"
         f"[m][0:a]sidechaincompress=threshold=0.03:ratio=3:attack=250:release=1500:knee=8[md]",
         "-map", "[md]", "-ac", "2", "-c:a", "pcm_s16le", "-t", str(tot), out])


def main(spec_file, version=None):
    spec_path = Path(spec_file).resolve()
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    video_dir = spec_path.parent.parent                     # ...\<NN Name>\<Sales|Production>
    course, kind = video_dir.parent.name, video_dir.name
    version = version or Path(spec["output"]).stem          # e.g. "v3"
    out_dir = video_dir / "09 Editor Layers" / version
    out_dir.mkdir(parents=True, exist_ok=True)
    cache = ROOT / "_cache" / "layers" / f"{course}_{kind}".replace(" ", "")
    cache.mkdir(parents=True, exist_ok=True)
    prefix = f"{course.split(' ')[0]} {kind} {version} - "

    shots, per, start = [], [], 0.0
    for part in spec["parts"]:
        print(f"layers: {part['name']} ...", flush=True)
        n, f = render_part(part, cache, shots, start)
        per.append(f)
        start += n / FPS
    tot = start
    names = {"V1.mp4": "V1 Picture.mp4", "V2.webm": "V2 B-roll.webm", "V3.webm": "V3 Titles.webm",
             "V4.webm": "V4 Captions.webm", "A1.wav": "A1 Voice-over.wav"}
    outs = {}
    for k, nm in names.items():
        outs[k] = str(out_dir / (prefix + nm))
        join([f[k] for f in per], outs[k])
    if spec.get("music"):
        music_bed(spec, outs["A1.wav"], tot, str(out_dir / (prefix + "A2 Music.wav")))

    lines = [f"# {course} - {kind} {version}: shot list", "",
             f"Total length {tc(tot)}. Times are from 0:00 on the editor timeline. Shots: {len(shots)}.", "",
             "| Starts | Part / track | Source file | Source in (s) | Length (s) |", "|---|---|---|---|---|"]
    for t, what, src, tin, d in sorted(shots, key=lambda s: s[0]):
        lines.append(f"| {tc(t)} | {what} | {Path(src).name} | {tin:.2f} | {'' if d is None else f'{d:.2f}'} |")
    (out_dir / "Shot list.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    (out_dir / "HOW TO LOAD.txt").write_text(f"""{course} - {kind} {version}: layers for the Bartlett Training Editor

1. Open the editor in Chrome or Edge on a computer, in a wide window.
2. Upload every file in this folder that starts with "{prefix.strip()}".
3. Drag each one to the START (0:00) of its track:
     V1 Picture      -> Video 1
     V2 B-roll       -> V2 B-roll
     V3 Titles       -> V3 Titles
     V4 Captions     -> add a video track above V3 (Sequence > Add Video Track) and drop it there
     A1 Voice-over   -> A1 Dialogue
     A2 Music        -> A2 Music
   Every file is exactly {tc(tot)} long, so they line up when they all start at 0:00.
4. Fix what you need on its own track:
     - swap a shot: cut V2 around it (Ctrl+K at each end), delete that piece, drop the new clip there.
       "Shot list.md" says which source file and time each shot came from.
     - move/remove a title or banner: cut and move/delete it on V3. Captions are on V4.
     - music too loud/quiet: change the A2 volume.
5. Press Export. The MP4 is the next version - give it back to Claude so the fix goes into the plan
   (otherwise the next render will undo it).
""", encoding="utf-8")

    # length check against the rendered version, if there is one
    rendered = p(spec["output"])
    print(f"-> {out_dir}  ({tc(tot)}, {len(shots)} shots)")
    if Path(rendered).exists():
        rd = probe_dur(rendered)
        print(f"   rendered {Path(rendered).name}: {tc(rd)}  (difference {abs(rd - tot):.2f}s)")
    for k in names:
        for f in per:
            Path(f[k]).unlink(missing_ok=True)


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ver = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else None
    main(sys.argv[1], ver)
