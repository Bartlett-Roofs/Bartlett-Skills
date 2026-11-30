"""Make an editor project from a training video's plan, for the Bartlett Plan Editor (manual fixes).

Usage:
    .venv\\Scripts\\python.exe "04 Tools\\editor_project.py" "02 Projects\\<NN Name>\\<Video>\\01 Plan\\edit.json" [--version vN]

Reads the same edit.json that assemble.py renders (changes neither) and writes
    <Video>\\10 Editor Project\\v<N>\\project.json
    <Video>\\10 Editor Project\\v<N>\\media\\...        one small file per clip, ready to play in a browser
Every piece of the video becomes its own clip on its own track, at the time it plays in vN:
    V4 Captions   caption pages per section (see-through)
    V3 Titles     title cards, section banners, notes, the recap list + end card (see-through)
    V2 B-roll     every cut-away shot and recap beat, with its pan / stabilise / dissolve baked in
    V1 A-roll     the on-camera VO video per section, open and close clips
    A1 Voice-over the VO per section (linked to its V1 clip: they move and trim together)
    A2 Music      the music bed, ducked under the VO exactly like the render
It also makes <project>/web/ - light preview packs (a few files per track, each under 20 MiB) that Claude puts
into the Bartlett Plan Editor artifact (editor_publish.py). The person makes small fixes there and presses Export;
Claude reads the edit back and renders the full-quality MP4 with render_project.py.
"""
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from assemble import FPS, fit, p, probe_dur, stabilized  # noqa: E402
from encoder import h264  # noqa: E402
from layers import ROOT, SR, VP9, frames, is_card, is_caption, music_bed, run, windows  # noqa: E402

PROXY = [*h264("p5", 21, vbr=True), "-pix_fmt", "yuv420p", "-g", "15", "-movflags", "+faststart"]


class Project:
    def __init__(self, out_dir):
        self.out = out_dir
        self.media_dir = out_dir / "media"
        self.media_dir.mkdir(parents=True, exist_ok=True)
        self.media, self.tracks = {}, {k: [] for k in ("V4", "V3", "V2", "V1", "A1", "A2")}
        self.n = 0

    def new_media(self, ext, label, kind, dur, alpha=False, source=None, source_in=0.0):
        self.n += 1
        mid = f"m{self.n:03d}"
        safe = "".join(c if c.isalnum() or c in "-_" else "_" for c in label)[:60]
        rel = f"media/{mid}_{safe}{ext}"
        self.media[mid] = {"file": rel, "kind": kind, "alpha": alpha, "dur": round(dur, 4), "label": label,
                           "source": str(source) if source else None, "sourceIn": round(source_in, 3)}
        return mid, str(self.out / rel)

    def clip(self, track, mid, start, dur, part, role, link=None, fade_in=0.0, gain=1.0, in_=0.0):
        self.tracks[track].append({"id": f"c{sum(len(v) for v in self.tracks.values()) + 1:03d}", "media": mid,
                                   "start": round(start, 4), "in": round(in_, 4), "dur": round(dur, 4), "part": part,
                                   "role": role, "link": link, "fadeIn": fade_in, "gain": gain})


HANDLE = 5.0    # extra source footage kept before and after each shot, so the person can lengthen it in the editor


def window_fit(d, pan, hb):
    """fit() from assemble.py, but the pan runs only over the used window (hb .. hb+d) and holds in the handles."""
    if pan in ("lr", "rl", "up", "down"):
        big = "scale=2112:1188:force_original_aspect_ratio=increase,crop=2112:1188"
        u = f"clip((t-{hb:.4f})/{max(d, 0.1):.4f},0,1)"   # commas are safe inside the '...' quotes below
        x = {"lr": f"(iw-1920)*{u}", "rl": f"(iw-1920)*(1-{u})"}.get(pan, "(iw-1920)/2")
        y = {"up": f"(ih-1080)*(1-{u})", "down": f"(ih-1080)*{u}"}.get(pan, "(ih-1080)/2")
        return f"{big},crop=1920:1080:x='{x}':y='{y}'"
    return "scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080"


def proxy_clip(src, s_in, d, out, pan=None, fade_in=None, fade_out=None, hb=0.0, ha=0.0):
    T = hb + d + ha
    fx = (f",fade=t=in:st={hb:.4f}:d={fade_in}" if fade_in else "") + (
        f",fade=t=out:st={hb + d - fade_out:.4f}:d={fade_out}" if fade_out else "")
    run(["ffmpeg", "-y", "-v", "error", "-ss", f"{s_in:.4f}", "-t", f"{T + 0.6:.4f}", "-i", src, "-filter_complex",
         f"[0:v]setpts=PTS-STARTPTS,fps={FPS},{window_fit(d, pan, hb)},setsar=1,format=yuv420p,"
         f"tpad=stop_mode=clone:stop_duration={T + 1:.2f}{fx}[v]", "-map", "[v]",
         *PROXY, "-an", "-frames:v", str(frames(T)), out])


def proxy_stab(exact, long_, d, out, pan, hb, ha):
    """Stabilised shot: the used window comes from the SAME stabilised file assemble.py renders (identical
    framing); the handles come from a longer stabilised run (framing may shift a little where they start)."""
    T = hb + d + ha
    parts, ins = [], []
    for i, (f, s_in, dur) in enumerate(((long_, 0.0, hb), (exact, 0.0, d), (long_, hb + d, ha))):
        if dur <= 0:
            continue
        ins += ["-ss", f"{s_in:.4f}", "-t", f"{dur + 0.6:.4f}", "-i", f]
        k = len(parts)
        parts.append(f"[{k}:v]setpts=PTS-STARTPTS,fps={FPS},scale=1920:1080,setsar=1,format=yuv420p,"
                     f"tpad=stop_mode=clone:stop_duration=1,trim=end_frame={frames(dur)},setpts=PTS-STARTPTS[p{k}]")
    lab = "".join(f"[p{k}]" for k in range(len(parts)))
    run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex",
         ";".join(parts) + f";{lab}concat=n={len(parts)}:v=1:a=0,{window_fit(d, pan, hb)},setsar=1,format=yuv420p[v]",
         "-map", "[v]", *PROXY, "-an", "-frames:v", str(frames(T)), out])


def shot(P, label, src_rel, tin, d, pan=None, stab=False, fade_in=None, fade_out=None, stab_dur=None):
    """One footage shot as editor media with up to HANDLE s of the source before and after it.
    Returns (media id, seconds of handle before = the clip's "in")."""
    import math
    src = p(src_rel)
    sd = probe_dur(src)
    diagram = src.lower().endswith(".mov") and "Diagram" in src
    lo, hi = (0.36, sd - 0.36) if diagram else (0.0, sd)      # never the fade frames of rendered animations
    if diagram:
        tin = max(tin, 0.36)
    hb = math.floor(max(0.0, min(HANDLE, tin - lo)) * FPS) / FPS
    ha = math.floor(max(0.0, min(HANDLE, hi - (tin + d))) * FPS) / FPS
    mid, f = P.new_media(".mp4", label, "video", hb + d + ha, False, src_rel, tin - hb)
    P.media[mid]["handles"] = [round(hb, 4), round(ha, 4)]
    if stab:
        exact, _ = stabilized(src_rel, tin, stab_dur or d)         # same cache entry assemble.py uses
        long_, _ = stabilized(src_rel, tin - hb, hb + d + ha) if (hb or ha) else (exact, 0)
        proxy_stab(exact, long_, d, f, pan, hb, ha)
    else:
        proxy_clip(src, tin - hb, d, f, pan, fade_in, fade_out, hb, ha)
    return mid, hb


def alpha_clip(src, out, d=None, fade_in=None, fade_out=None, opaque_fit=False):
    """Any graphic (ProRes 4444 .mov etc.) -> see-through VP9 WebM the browser can play."""
    d = d or probe_dur(src)
    fx = (f",fade=t=in:d={fade_in}:alpha=1" if fade_in else "") + (
        f",fade=t=out:st={d - fade_out}:d={fade_out}:alpha=1" if fade_out else "")
    vf = (fit("0:v", "f", d) + ";[f]") if opaque_fit else "[0:v]"
    run(["ffmpeg", "-y", "-v", "error", "-t", str(d), "-i", src, "-filter_complex",
         f"{vf}fps={FPS},format=yuva420p{fx}[v]", "-map", "[v]", *VP9, "-an", "-frames:v", str(frames(d)), out])
    return d


WEB_MAX = 19 * 1024 * 1024        # artifact asset limit is 20 MiB per file


PACK_KBPS = {"video": 1800, "alpha": 900, "audio": 128}


def encode_pack(out_dir, mids, project, kind, out, kbps):
    """Join the preview of several media, back to back, into one file (frame/sample exact)."""
    inputs, graph = [], []
    for i, mid in enumerate(mids):
        m = project["media"][mid]
        f = str(out_dir / m["file"])
        if kind == "audio":
            inputs += ["-i", f]
            n = int(round(m["dur"] * SR))
            graph.append(f"[{i}:a]aresample={SR},aformat=channel_layouts=stereo,apad,atrim=end_sample={n},"
                         f"asetpts=PTS-STARTPTS[s{i}]")
        else:
            inputs += (["-c:v", "libvpx-vp9"] if f.endswith(".webm") else []) + ["-i", f]
            fmt = "yuva420p" if kind == "alpha" else "yuv420p"
            graph.append(f"[{i}:v]fps={FPS},scale=1280:720,setsar=1,format={fmt},"
                         f"tpad=stop_mode=clone:stop_duration=1,trim=end_frame={frames(m['dur'])},"
                         f"setpts=PTS-STARTPTS[s{i}]")
    lab = "".join(f"[s{i}]" for i in range(len(mids)))
    if kind == "audio":
        graph.append(f"{lab}concat=n={len(mids)}:v=0:a=1[o]")
        enc = ["-c:a", "libopus", "-b:a", f"{kbps}k", "-vn"]
    else:
        graph.append(f"{lab}concat=n={len(mids)}:v=1:a=0[o]")
        if kind == "alpha":
            enc = ["-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0", "-deadline", "good",
                   "-cpu-used", "5", "-row-mt", "1", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 1.4)}k",
                   "-g", "15", "-an"]
        else:
            enc = ["-c:v", "libx264", "-preset", "veryfast", "-b:v", f"{kbps}k", "-maxrate", f"{int(kbps * 1.4)}k",
                   "-bufsize", f"{kbps * 2}k", "-pix_fmt", "yuv420p", "-g", "15", "-an", "-movflags", "+faststart"]
    script = out.with_suffix(".graph.txt")
    script.write_text(";\n".join(graph), encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-/filter_complex", str(script), "-map", "[o]", *enc, str(out)])
    script.unlink()


def make_web(out_dir, project):
    """Light preview packs for the editor artifact's storage: per track, every clip's media back to back in a
    few files under 20 MiB (720p H.264 / VP9-with-alpha video, Opus audio in WebM). Each media gets
    "pack" + "packIn" (its start inside the pack). The editor only previews with these; the final MP4 is
    rendered from the full-quality media by render_project.py."""
    web = out_dir / "web"
    web.mkdir(exist_ok=True)
    for old in web.glob("*"):
        old.unlink()
    packs = {}
    for tr in project["tracks"]:
        mids = []
        for c in sorted(tr["clips"], key=lambda c: c["start"]):
            if c["media"] not in mids:
                mids.append(c["media"])
        if not mids:
            continue
        kind = "audio" if tr["kind"] == "audio" else (
            "alpha" if any(project["media"][m]["alpha"] for m in mids) else "video")
        kbps = PACK_KBPS[kind]
        max_s = WEB_MAX * 8 / (kbps * 1000) * 0.8
        chunks, acc = [[]], 0.0
        for mid in mids:
            d = project["media"][mid]["dur"]
            if chunks[-1] and acc + d > max_s:
                chunks.append([])
                acc = 0.0
            chunks[-1].append(mid)
            acc += d
        for i, ch in enumerate(chunks):
            pid = f"{tr['id']}_{i + 1}"
            out = web / f"{pid}.webm" if kind in ("alpha", "audio") else web / f"{pid}.mp4"
            total = sum(project["media"][m]["dur"] for m in ch)
            k = int(min(kbps, WEB_MAX * 8 / total / 1000 * 0.8))
            for attempt in range(3):
                encode_pack(out_dir, ch, project, kind, out, k)
                if out.stat().st_size <= WEB_MAX:
                    break
                k = int(k * 0.7)
            else:
                sys.exit(f"{out.name} stays over the 20 MiB artifact limit")
            off = 0.0
            for mid in ch:
                m = project["media"][mid]
                m["pack"], m["packIn"] = pid, round(off, 6)
                off += int(round(m["dur"] * SR)) / SR if kind == "audio" else frames(m["dur"]) / FPS
            packs[pid] = {"file": f"web/{out.name}", "kind": "audio" if kind == "audio" else "video",
                          "alpha": kind == "alpha", "dur": round(off, 4)}
    project["packs"] = packs


def main(spec_file, version=None):
    spec_path = Path(spec_file).resolve()
    spec = json.loads(spec_path.read_text(encoding="utf-8"))
    video_dir = spec_path.parent.parent
    course, kind = video_dir.parent.name, video_dir.name
    version = version or Path(spec["output"]).stem
    out_dir = video_dir / "10 Editor Project" / version
    P = Project(out_dir)
    cache = ROOT / "_cache" / "editor_project" / f"{course}_{kind}".replace(" ", "")
    cache.mkdir(parents=True, exist_ok=True)
    vo_parts, start = [], 0.0

    for part in spec["parts"]:
        name, typ = part["name"], part["type"]
        print(f"project: {name} ...", flush=True)
        if typ == "clip":
            n = frames(part["dur"])
            d = n / FPS
            if is_card(part["src"]):
                mid, f = P.new_media(".webm", f"{name} title card", "video", d, True, part["src"])
                alpha_clip(p(part["src"]), f, d, part.get("fade_in"), part.get("fade_out"), opaque_fit=True)
                P.clip("V3", mid, start, d, name, "card")
            else:
                mid, hb = shot(P, f"{name} {Path(part['src']).stem}", part["src"], part.get("in", 0), d,
                               part.get("pan"), False, part.get("fade_in"), part.get("fade_out"))
                P.clip("V1", mid, start, d, name, "clip", in_=hb)
            vo_parts.append(("silence", n))

        elif typ == "section":
            vo = p(part["vo"])
            vo_d, tail = probe_dur(vo), part.get("tail", 0.0)
            total = vo_d + tail
            card = part.get("card")
            cd = card["dur"] if card else 0.0
            n = frames(cd + total)
            body = n / FPS - cd
            if card:
                mid, f = P.new_media(".webm", f"{name} title card", "video", cd, True, card["src"])
                alpha_clip(p(card["src"]), f, cd, opaque_fit=True)
                P.clip("V3", mid, start, cd, name, "card")
            # on-camera VO video (V1) + its sound (A1), linked
            mid, f = P.new_media(".mp4", f"{name} on camera", "video", body, False, part["vo"])
            run(["ffmpeg", "-y", "-v", "error", "-i", vo, "-vf",
                 f"setpts=PTS-STARTPTS,fps={FPS},scale=1920:1080,setsar=1,format=yuv420p,"
                 f"tpad=stop_mode=clone:stop_duration={tail + 1}", *PROXY, "-an", "-frames:v", str(frames(body)), f])
            aid, fa = P.new_media(".wav", f"{name} voice-over", "audio", body, False, part["vo"])
            run(["ffmpeg", "-y", "-v", "error", "-i", vo, "-af",
                 f"aresample={SR},asetpts=PTS-STARTPTS,apad,atrim=end_sample={int(round(body * SR))}",
                 "-ac", "2", "-c:a", "pcm_s16le", fa])
            P.clip("V1", mid, start + cd, body, name, "aroll", link=f"L_{name}")
            P.clip("A1", aid, start + cd, body, name, "vo", link=f"L_{name}")
            # B-roll windows (V2)
            for k, (t0, t1, ov) in enumerate(windows(part.get("overlays", []), total)):
                d = min(t1, body) - t0
                if d <= 0:
                    continue
                mid, hb = shot(P, f"{name} B-roll {k + 1} {Path(ov['src']).stem}", ov["src"], ov.get("in", 0), d,
                               ov.get("pan"), ov.get("stab"), stab_dur=ov.get("dur"))
                P.clip("V2", mid, start + cd + t0, d, name, "broll", fade_in=ov.get("xfade", 0.0), in_=hb)
            # banners / notes (V3) and captions (V4)
            for lb in part.get("labels", []):
                cap = is_caption(lb["src"])
                ld = min(probe_dur(p(lb["src"])), body - lb.get("at", 0))
                mid, f = P.new_media(".webm", f"{name} {Path(lb['src']).stem}", "video", ld, True, lb["src"])
                alpha_clip(p(lb["src"]), f, ld)
                P.clip("V4" if cap else "V3", mid, start + cd + lb.get("at", 0), ld, name,
                       "captions" if cap else "banner")
            vo_parts.append(("vo", n, cd, fa))

        elif typ == "recap":
            total = sum(b["dur"] for b in part["beats"]) + part.get("end", 5.0)
            n = frames(total)
            ovs, t = [], 0.0
            for b in part["beats"]:
                ovs.append(dict(b, at=t))
                t += b["dur"]
            for k, (t0, t1, ov) in enumerate(windows(ovs, total)):
                d = min(t1, n / FPS) - t0
                mid, hb = shot(P, f"{name} beat {k + 1} {Path(ov['src']).stem}", ov["src"], ov.get("in", 0), d,
                               ov.get("pan"), ov.get("stab"), stab_dur=ov.get("dur"))
                P.clip("V2", mid, start + t0, d, name, "recap beat", fade_in=ov.get("xfade", 0.0), in_=hb)
            mid, f = P.new_media(".webm", f"{name} recap list and end card", "video", n / FPS, True, part["overlay"])
            alpha_clip(p(part["overlay"]), f, n / FPS)
            P.clip("V3", mid, start, n / FPS, name, "recap")
            vo_parts.append(("silence", n))
        else:
            sys.exit(f"unknown part type {typ!r} in {name}")
        start += n / FPS
    tot = start

    # music: the full-length VO keys the ducking exactly like the render
    if spec.get("music"):
        pieces = []
        for i, vp in enumerate(vo_parts):
            w = str(cache / f"vo_{i:02d}.wav")
            n = vp[1]
            if vp[0] == "silence":
                run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", f"anullsrc=r={SR}:cl=stereo",
                     "-af", f"atrim=end_sample={n * SR // FPS}", "-c:a", "pcm_s16le", w])
            else:
                run(["ffmpeg", "-y", "-v", "error", "-i", vp[3], "-af",
                     f"adelay={int(round(vp[2] * 1000))}:all=1,apad,atrim=end_sample={n * SR // FPS}",
                     "-c:a", "pcm_s16le", w])
            pieces.append(w)
        lst = cache / "vo.txt"
        lst.write_text("".join(f"file '{x.replace(chr(92), '/')}'\n" for x in pieces), encoding="utf-8")
        full_vo = str(cache / "vo_full.wav")
        run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", full_vo])
        mid, f = P.new_media(".wav", "music bed (ducked)", "audio", tot, False, spec["music"]["src"])
        music_bed(spec, full_vo, tot, f)
        P.clip("A2", mid, 0.0, tot, "music", "music")
        for w in pieces + [full_vo]:
            Path(w).unlink(missing_ok=True)
        lst.unlink()

    names = {"V4": "Captions", "V3": "Titles", "V2": "B-roll", "V1": "A-roll", "A1": "Voice-over", "A2": "Music"}
    project = {
        "format": "bartlett-plan-editor/1",
        "title": f"{course} - {kind} {version}",
        "course": course, "video": kind, "baseVersion": version,
        "plan": str(spec_path.relative_to(ROOT)).replace("\\", "/"),
        "exportName": f"{course} - {kind} - edited from {version}.mp4",
        "fps": FPS, "width": 1920, "height": 1080, "duration": round(tot, 4),
        "media": P.media,
        "tracks": [{"id": k, "name": names[k], "kind": "audio" if k.startswith("A") else "video",
                    "muted": False, "gain": 1.0, "clips": sorted(P.tracks[k], key=lambda c: c["start"])}
                   for k in ("V4", "V3", "V2", "V1", "A1", "A2")],
    }
    print("making light preview copies for the editor ...", flush=True)
    make_web(out_dir, project)
    (out_dir / "project.json").write_text(json.dumps(project, indent=1), encoding="utf-8")
    size = sum(f.stat().st_size for f in P.media_dir.iterdir()) / 1e6
    print(f"-> {out_dir}  ({tot:.2f}s, {len(P.media)} media files, {size:.0f} MB)")
    rendered = p(spec["output"])
    if Path(rendered).exists():
        print(f"   rendered {Path(rendered).name}: {probe_dur(rendered):.2f}s")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    ver = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else None
    main(sys.argv[1], ver)
