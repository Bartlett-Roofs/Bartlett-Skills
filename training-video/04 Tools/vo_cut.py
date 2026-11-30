"""Cut clean VO tracks from raw on-camera takes.

Usage:
    .venv\\Scripts\\python.exe tools\\vo_cut.py projects\\<name>\\vo_plan.json [--dry]

vo_plan.json:
{
  "out_dir": "work/underlayment/vo",
  "sections": [
    {"id": "01", "name": "Layering",
     "pieces": [{"src": "D:/.../VO.mp4", "words": "work/VO/words.json", "ranges": [[0.9, 7.5], [8.0, 12.0]]}]}
  ]
}
Each range is snapped to whole words (words whose start falls inside it), padded so breaths
aren't clipped, and never runs into the neighbouring words. Output per section:
<out_dir>/<id>_<name>.mp4 (1920x1080 30fps, video kept for on-camera moments, loudness-normalised audio)
and <out_dir>/<id>_<name>.json listing every piece's source in/out and its position in the section.
"""
import json
import subprocess
import sys
from pathlib import Path

from encoder import h264  # NVIDIA NVENC when present, else CPU x264

ROOT = Path(__file__).resolve().parent.parent
PAD_IN, PAD_OUT, GAP = 0.12, 0.22, 0.06
# rule 8: VO clean-up (on by default; --raw turns it off to compare)
CLEAN = "--raw" not in sys.argv
DENOISE = "highpass=f=80,afftdn=nr=20:nf=-40:tn=1"
DUCK_GAIN, DUCK_PRE, DUCK_POST, DUCK_MIN, RAMP = 0.15, 0.06, 0.12, 0.15, 0.04   # -16 dB between words


def gap_duck(mp4, segs, total):
    """Pull the room / wind / job-site noise down between words and in pauses: a smooth gain envelope (40 ms
    cosine ramps that sit inside the gap, so no syllable is touched), applied AFTER loudnorm so it can't pump the
    noise back up. Rewrites the audio of `mp4` in place (video stream copied)."""
    import numpy as np
    sr = 48000
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32).reshape(-1, 2).copy()
    sp = sorted([max(sg["at"] + a - sg["in"] - DUCK_PRE, 0), sg["at"] + b - sg["in"] + DUCK_POST]
                for sg in segs for a, b in sg["spans"])
    gaps, prev = [], 0.0
    for a, b in sp:
        if a - prev >= DUCK_MIN:
            gaps.append((prev, a))
        prev = max(prev, b)
    if total - prev >= DUCK_MIN:
        gaps.append((prev, total + 1))
    env = np.ones(len(x), np.float32)
    r = int(RAMP * sr)
    ramp = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, r))).astype(np.float32)   # 0 -> 1
    for a, b in gaps:
        i0, i1 = int(a * sr), min(int(b * sr), len(x))
        if i1 - i0 < 2 * r:
            continue
        env[i0:i1] = DUCK_GAIN
        env[i0:i0 + r] = 1 - (1 - DUCK_GAIN) * ramp
        if i1 < len(x):
            env[i1 - r:i1] = DUCK_GAIN + (1 - DUCK_GAIN) * ramp
    x *= env[:, None]
    tmp = Path(str(mp4) + ".tmp.mp4")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(mp4), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-i", "-",
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", str(tmp)],
                   input=x.tobytes(), check=True)
    tmp.replace(mp4)
    return len(gaps)


def p(x):
    x = Path(x)
    return x if x.is_absolute() else ROOT / x


def snap(words, a, b):
    inside = [i for i, w in enumerate(words) if a - 0.05 <= w["start"] <= b]
    if not inside:
        raise ValueError(f"no words in {a}-{b}")
    i0, i1 = inside[0], inside[-1]
    s = words[i0]["start"] - PAD_IN
    e = words[i1]["end"] + PAD_OUT
    if i0 > 0:
        s = max(s, words[i0 - 1]["end"] + GAP)
    if i1 + 1 < len(words):
        e = min(e, words[i1 + 1]["start"] - GAP)
    text = " ".join(w["word"] for w in words[i0:i1 + 1])
    # snap to whole frames (30 fps) so each piece is an exact number of frames and the recorded join
    # positions match the rendered track exactly (unsnapped pieces drift ~0.1 s over a section)
    return round(max(s, 0) * 30) / 30, round(e * 30) / 30, text


def main(plan_file, dry=False):
    plan = json.loads(Path(plan_file).read_text(encoding="utf-8"))
    out_dir = p(plan["out_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    for sec in plan["sections"]:
        segs = []
        for piece in sec["pieces"]:
            words = json.loads(p(piece["words"]).read_text(encoding="utf-8"))["words"]
            for rng in piece["ranges"]:
                a, b = rng[0], rng[1]
                s, e, text = snap(words, a, b)
                # [a, b, "keep_start"]: start exactly at a, even before the first transcribed word - for a word the
                # transcriber missed (e.g. "Probe" before "soft spots"). Check the audio level first.
                if len(rng) > 2 and rng[2] == "keep_start":
                    s = round(a * 30) / 30
                # "mute": [[a, b], ...] in source seconds -> silenced inside this range without cutting
                # (e.g. an off-camera "mm-hmm" in the middle of an otherwise continuous take)
                mutes = [[ma, mb] for ma, mb in piece.get("mute", []) if s < mb and ma < e]
                # {"pause_after": s} anywhere after [a, b]: hold s seconds of room silence (last frame frozen) after
                # this range - gives an animation time to play out before the next line (rule 24)
                pause = next((x["pause_after"] for x in rng[2:] if isinstance(x, dict) and "pause_after" in x), 0)
                spans = [[w["start"], w["end"]] for w in words if s - 0.05 <= w["start"] < e]
                segs.append({"src": piece["src"], "in": s, "out": e, "text": text, "mute": mutes, "pause": pause,
                             "spans": spans})
        t = 0.0
        for sg in segs:
            sg["at"] = round(t, 3)
            t += sg["out"] - sg["in"] + sg["pause"]
        name = f"{sec['id']}_{sec['name'].replace(' ', '')}"
        print(f"\n== {name}  ({t:.1f}s)")
        for sg in segs:
            print(f"  [{sg['at']:6.2f}] {Path(sg['src']).name} {sg['in']:.2f}-{sg['out']:.2f}: {sg['text']}")
        (out_dir / f"{name}.json").write_text(json.dumps({"duration": round(t, 3), "segments": [
            {k: v for k, v in sg.items() if k != "spans"} for sg in segs]}, indent=1), encoding="utf-8")
        if dry:
            continue
        srcs = list(dict.fromkeys(sg["src"] for sg in segs))
        inputs = []
        for s_ in srcs:
            inputs += ["-i", str(p(s_))]
        parts, labels = [], []
        for i, sg in enumerate(segs):
            k = srcs.index(sg["src"])
            d = sg["out"] - sg["in"]
            hold = f",tpad=stop_mode=clone:stop_duration={sg['pause']}" if sg["pause"] else ""
            parts.append(f"[{k}:v]fps=30,trim={sg['in']}:{sg['out']},setpts=PTS-STARTPTS,"
                         f"scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:-1:-1,setsar=1{hold}[v{i}]")
            mute = "".join(f"volume=enable='between(t,{ma - sg['in']:.3f},{mb - sg['in']:.3f})':volume=0,"
                           for ma, mb in sg.get("mute", []))
            pad = f",apad=pad_dur={sg['pause']}" if sg["pause"] else ""
            parts.append(f"[{k}:a]atrim={sg['in']}:{sg['out']},asetpts=PTS-STARTPTS,aresample=48000,{mute}"
                         f"afade=t=in:d=0.06,afade=t=out:st={max(d - 0.08, 0):.3f}:d=0.08{pad}[a{i}]")
            labels.append(f"[v{i}][a{i}]")
        parts.append("".join(labels) + f"concat=n={len(segs)}:v=1:a=1[vc][ac]")
        # VO clean-up (rule 8, "background noise around the VO"): rumble high-pass + FFT noise reduction on the
        # whole track, then loudnorm, then gap_duck() pulls what's left down between words.
        parts.append(f"[ac]{DENOISE + ',' if CLEAN else ''}loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[an]")
        cmd = ["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(parts),
               "-map", "[vc]", "-map", "[an]", *h264("p5", 19),
               "-c:a", "aac", "-b:a", "192k", "-ac", "2", str(out_dir / f"{name}.mp4")]
        subprocess.run(cmd, check=True)
        if CLEAN:
            print(f"  clean-up: denoise + {gap_duck(out_dir / f'{name}.mp4', segs, t)} gaps pulled down")
        print(f"  -> {out_dir / (name + '.mp4')}")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1], "--dry" in sys.argv)


