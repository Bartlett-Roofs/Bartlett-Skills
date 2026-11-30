"""Assemble a training video from an edit spec (VO-first: the VO track is the timeline).

Usage:
    .venv\\Scripts\\python.exe tools\\assemble.py projects\\<name>\\edit.json [--only <part-name>] [--join] [--preview]
    (--only re-renders one part into _cache\\assemble; then --join re-joins all cached parts + music into the output)

edit.json:
{
  "output": "output/Underlayment_v1.mp4",
  "parts": [
    {"name": "open", "type": "clip", "src": "D:/x/drone.MP4", "in": 3.0, "dur": 4.0, "pan": "lr"},
    {"name": "01", "type": "section",
     "card": {"src": "work/.../layering-5s.mp4", "dur": 5.0},          # full-screen title card before the VO
     "vo": "work/underlayment/vo/01_Layering.mp4",                       # VO video+audio: the base layer (on camera)
     "tail": 1.0,                                                         # seconds held after the VO ends
     "overlays": [ {"src": "...", "in": 12.0, "at": 6.9, "dur": 3.5, "pan": "rl"} ],   # full-frame cut-aways (muted)
     "labels":   [ {"src": "work/.../01_Layering_Label.mov", "at": 6.9} ]              # alpha overlays
    }
  ]
}
Times in "at" are seconds from the start of the VO (not counting the card).
Each part renders to work/_assemble/<name>.mp4 (1920x1080, 30 fps, AAC 48 kHz), then all parts are joined.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TMP = ROOT / "_cache" / "assemble"
FPS = 30
ENC = ["-c:v", "h264_nvenc", "-preset", "p5", "-rc", "vbr", "-cq", "20", "-b:v", "0", "-pix_fmt", "yuv420p",
       "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2"]


def p(x):
    x = Path(x)
    return str(x if x.is_absolute() else ROOT / x)


def probe_dur(f):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f],
                         capture_output=True, text=True).stdout.strip()
    return float(out)


def fit(label_in, label_out, dur, pan=None):
    """Scale any clip to fill 1920x1080 at 30 fps; optional slow pan for movement."""
    if pan in ("lr", "rl", "up", "down"):
        big = "scale=2112:1188:force_original_aspect_ratio=increase,crop=2112:1188"
        d = max(dur, 0.1)
        x = {"lr": f"(iw-1920)*t/{d}", "rl": f"(iw-1920)*(1-t/{d})"}.get(pan, "(iw-1920)/2")
        y = {"up": f"(ih-1080)*(1-t/{d})", "down": f"(ih-1080)*t/{d}"}.get(pan, "(ih-1080)/2")
        geo = f"{big},crop=1920:1080:x='{x}':y='{y}'"
    else:
        geo = "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080"
    return f"[{label_in}]setpts=PTS-STARTPTS,fps={FPS},{geo},setsar=1,format=yuv420p[{label_out}]"


def stabilized(src, tin, dur):
    """Two-pass vidstab on just the used window; cached in work/_stab. Returns (path, new_in=0)."""
    import hashlib
    sd = ROOT / "_cache" / "stab"
    sd.mkdir(parents=True, exist_ok=True)
    key = hashlib.md5(f"{src}|{tin}|{dur}".encode()).hexdigest()[:12]
    out = sd / f"{key}.mp4"
    if not out.exists():
        trf = f"{key}.trf"  # relative name: run inside sd so the filter path has no drive-letter colon
        win = ["-ss", str(tin), "-t", str(dur + 0.3), "-i", p(src)]
        subprocess.run(["ffmpeg", "-y", "-v", "error", *win, "-vf",
                        f"vidstabdetect=shakiness=7:accuracy=15:result={trf}", "-f", "null", "-"], check=True, cwd=sd)
        subprocess.run(["ffmpeg", "-y", "-v", "error", *win, "-vf",
                        f"vidstabtransform=input={trf}:smoothing=24:optzoom=1:zoomspeed=0.25:interpol=bicubic,unsharp=5:5:0.5",
                        "-an", "-c:v", "h264_nvenc", "-preset", "p6", "-cq", "17", "-b:v", "0", str(out)], check=True, cwd=sd)
    return str(out), 0.0


def render_clip(part, out):
    d = part["dur"]
    cmd = ["ffmpeg", "-y", "-v", "error", "-ss", str(part.get("in", 0)), "-t", str(d), "-i", p(part["src"]),
           "-f", "lavfi", "-t", str(d), "-i", "anullsrc=r=48000:cl=stereo",
           "-filter_complex", fit("0:v", "v", d, part.get("pan")) + (
               f";[v]fade=t=in:d={part['fade_in']}[v2]" if part.get("fade_in") else ";[v]null[v2]") + (
               f";[v2]fade=t=out:st={d - part['fade_out']}:d={part['fade_out']}[v3]" if part.get("fade_out") else ";[v2]null[v3]"),
           "-map", "[v3]", "-map", "1:a", *ENC, "-t", str(d), out]
    subprocess.run(cmd, check=True)


def render_section(part, out):
    vo = p(part["vo"])
    vo_d = probe_dur(vo)
    tail = part.get("tail", 0.0)
    total = vo_d + tail
    card = part.get("card")
    cd = card["dur"] if card else 0.0

    inputs, graph = [], []
    def add_input(args):
        inputs.extend(args)
        return len([a for a in inputs if a == "-i"]) - 1

    i_vo = add_input(["-i", vo])
    graph.append(f"[{i_vo}:v]setpts=PTS-STARTPTS,fps={FPS},scale=1920:1080,setsar=1,format=yuv420p,"
                 f"tpad=stop_mode=clone:stop_duration={tail}[base0]")
    graph.append(f"[{i_vo}:a]asetpts=PTS-STARTPTS,apad=pad_dur={tail}[vo_a]")
    cur = "base0"
    # --- flash-frame guard (Matt, v5): snap every window to the 30 fps grid, close gaps < 0.4 s between
    # cut-aways so the base never peeks through for a frame or two, and run the last cut-away past the end.
    fr = 1.0 / FPS
    snap = lambda t: round(t * FPS) / FPS
    wins = []
    for ov in sorted(part.get("overlays", []), key=lambda o: o["at"]):
        wins.append([snap(ov["at"]), snap(ov["at"] + ov["dur"]), ov])
    for a, b in zip(wins, wins[1:]):
        if 0 <= b[0] - a[1] < 0.4 or a[1] > b[0]:
            a[1] = b[0]
    if wins and total - wins[-1][1] < 0.4:
        wins[-1][1] = total + 0.2
    if wins and wins[0][0] < 0.4:
        wins[0][0] = 0.0
    # "xfade": s on an overlay = dissolve into it from the shot before (Production 03 notes, 1:20: a hard cut
    # between two different animations looked like a glitch). The previous shot stays on underneath for s seconds.
    for a, b in zip(wins, wins[1:]):
        if b[2].get("xfade") and abs(a[1] - b[0]) < 0.05:
            a[1] = b[0] + snap(b[2]["xfade"])
            a[2] = dict(a[2], dur=a[2]["dur"] + b[2]["xfade"])
    for k, (t0, t1, ov) in enumerate(wins):
        d = t1 - t0
        src, tin = p(ov["src"]), ov.get("in", 0)
        if ov.get("stab"):
            src, tin = stabilized(ov["src"], tin, ov["dur"])
        # feed extra footage past the window and hold the last frame if the source still runs dry
        feed = d + 0.6
        if src.endswith(".mov") and "Diagram" in src:
            # rendered animations fade in/out over their first/last 10 frames: never show those frames when
            # cut in hard (they read as a flash of empty background) - skip the fade-in, stop before the fade-out
            # and let tpad hold the last full frame if the window is longer than what's left.
            tin = max(tin, 0.36)
            feed = max(min(feed, probe_dur(src) - 0.36 - tin), 0.1)
        i = add_input(["-ss", str(tin), "-t", str(feed), "-i", src])
        graph.append(fit(f"{i}:v", f"o{k}f", d, ov.get("pan")))
        xf = (f",format=yuva420p,fade=t=in:st={t0:.4f}:d={ov['xfade']}:alpha=1" if ov.get("xfade") else "")
        graph.append(f"[o{k}f]tpad=stop_mode=clone:stop_duration={d + 1:.2f},setpts=PTS+{t0}/TB{xf}[o{k}]")
        graph.append(f"[{cur}][o{k}]overlay=eof_action=repeat:enable='gte(t,{t0 - fr / 2:.4f})*lt(t,{t1 - fr / 2:.4f})'[b{k}]")
        cur = f"b{k}"
    for k, lb in enumerate(part.get("labels", [])):
        i = add_input(["-i", p(lb["src"])])
        graph.append(f"[{i}:v]setpts=PTS-STARTPTS+{lb['at']}/TB,format=yuva444p10le[l{k}]")
        graph.append(f"[{cur}][l{k}]overlay=eof_action=pass:format=auto[L{k}]")
        cur = f"L{k}"
    graph.append(f"[{cur}]trim=duration={total},setpts=PTS-STARTPTS,format=yuv420p[sv]")
    graph.append(f"[vo_a]atrim=duration={total},asetpts=PTS-STARTPTS[sa]")
    if card:
        i = add_input(["-t", str(cd), "-i", p(card["src"])])
        graph.append(fit(f"{i}:v", "cv", cd))
        graph.append(f"anullsrc=r=48000:cl=stereo,atrim=duration={cd}[ca]")
        graph.append("[cv][ca][sv][sa]concat=n=2:v=1:a=1[V][A]")
    else:
        graph.append("[sv]null[V];[sa]anull[A]")
    cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(graph),
           "-map", "[V]", "-map", "[A]", *ENC, out]
    subprocess.run(cmd, check=True)
    return cd + total


def render_recap(part, out):
    """Rule 4 recap outro: one beat per section (that video's own moments - animation or B-roll), back to back,
    under the training-recap overlay (list + takeaways, then the opaque end card), on a silent bed.
    part: {"type": "recap", "beats": [{"src", "in", "dur", "stab"?}, ...], "end": 5.0, "overlay": "<...>_Recap.mov"}"""
    total = sum(b["dur"] for b in part["beats"]) + part.get("end", 5.0)
    bed = TMP / f"{part['name']}_bed.mp4"
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"color=c=black:s=1920x1080:r={FPS}:d={total}",
                    "-f", "lavfi", "-i", f"anullsrc=r=48000:cl=stereo", "-t", str(total), *ENC, str(bed)], check=True)
    ovs, t = [], 0.0
    for b in part["beats"]:
        ovs.append(dict(b, at=t))
        t += b["dur"]
    return render_section({"vo": str(bed), "tail": 0.0, "overlays": ovs,
                           "labels": [{"src": part["overlay"], "at": 0.0}]}, out)


def main(spec_file, only=None):
    global TMP
    spec = json.loads(Path(spec_file).read_text(encoding="utf-8"))
    # one parts folder per video (course + Sales/Production), so several videos can be assembled at the same time
    tag = "_".join(Path(spec["output"]).parts[-4:-2]).replace(" ", "")
    TMP = ROOT / "_cache" / "assemble" / tag
    TMP.mkdir(parents=True, exist_ok=True)
    outs = []
    for part in spec["parts"]:
        out = str(TMP / f"{part['name']}.mp4")
        outs.append(out)
        if (only and part["name"] != only) or "--join" in sys.argv:   # --join: just re-join the cached parts
            continue
        print(f"rendering {part['name']} ...", flush=True)
        if part["type"] == "clip":
            render_clip(part, out)
        elif part["type"] == "recap":
            print(f"  recap length {render_recap(part, out):.1f}s")
        else:
            d = render_section(part, out)
            print(f"  section length {d:.1f}s")
    if only:
        print(f"-> {TMP / (only + '.mp4')}")
        return
    lst = TMP / "concat.txt"
    lst.write_text("".join(f"file '{o.replace(chr(92), '/')}'\n" for o in outs), encoding="utf-8")
    final = p(spec["output"])
    Path(final).parent.mkdir(parents=True, exist_ok=True)
    music = spec.get("music")
    if music:
        tot = sum(probe_dur(o) for o in outs)
        # music bed ducked under the VO: the VO keys a sidechain compressor on the music,
        # so music sits at `volume` in the gaps (open, cards, close) and drops ~12 dB under speech.
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                        "-stream_loop", "-1", "-i", p(music["src"]),
                        "-filter_complex",
                        f"[0:a]asplit=2[vo][key];"
                        f"[1:a]aresample=48000,volume={music.get('volume', 0.28)},atrim=duration={tot},"
                        f"afade=t=in:d=1.5,afade=t=out:st={tot - 3}:d=3[m];"
                        # gentle ducking: ~6-7 dB under speech, slow attack/release so it breathes instead of pumping
                        f"[m][key]sidechaincompress=threshold=0.03:ratio=3:attack=250:release=1500:knee=8[md];"
                        f"[vo][md]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.89[a]",
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", "-t", str(tot), final], check=True)
    else:
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst),
                        "-c", "copy", "-movflags", "+faststart", final], check=True)
    print(f"-> {final}  ({probe_dur(final):.1f}s)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    only = sys.argv[sys.argv.index("--only") + 1] if "--only" in sys.argv else None
    main(sys.argv[1], only)
