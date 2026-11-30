"""Transcribe a video/audio file with NVIDIA Parakeet (runs locally on the GPU).

Usage:
    .venv\\Scripts\\python.exe tools\\transcribe.py inbox\\clip.mp4 [more files...]

Writes into <--out dir>\\<clip name>\\ (default _cache\\transcripts\\<clip name>\\):
    words.json      every word with start/end seconds (what Claude uses to plan cuts)
    transcript.txt  readable transcript, one line per phrase with timecodes
    captions.srt    subtitle file (import into Premiere or burn in with ffmpeg)
"""
import json
import subprocess
import sys
import warnings
from pathlib import Path

warnings.filterwarnings("ignore")
import onnxruntime as ort  # noqa: E402

ort.set_default_logger_severity(3)
ort.preload_dlls()
import onnx_asr  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
MODEL = "nemo-parakeet-tdt-0.6b-v2"  # English. Use "nemo-parakeet-tdt-0.6b-v3" for other languages.


def tc(t: float, srt: bool = False) -> str:
    h, rem = divmod(t, 3600)
    m, s = divmod(rem, 60)
    if srt:
        return f"{int(h):02}:{int(m):02}:{int(s):02},{int(round((s % 1) * 1000)) % 1000:03}"
    return f"{int(h):02}:{int(m):02}:{s:05.2f}"


def extract_audio(src: Path, wav: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vn", "-ac", "1", "-ar", "16000",
         "-c:a", "pcm_s16le", str(wav)],
        check=True,
    )


def segment_words(seg) -> list[dict]:
    words: list[dict] = []
    for i, (tok, ts) in enumerate(zip(seg.tokens, seg.timestamps)):
        t = seg.start + ts
        if tok.startswith(" ") or not words:
            words.append({"word": tok.strip(), "start": round(t, 3)})
        else:
            words[-1]["word"] += tok
    # word end = start of next word, capped at the segment end
    for i, w in enumerate(words):
        nxt = words[i + 1]["start"] if i + 1 < len(words) else seg.end
        w["end"] = round(min(max(nxt, w["start"] + 0.05), seg.end), 3)
    return words


def main(files: list[str]) -> None:
    # NVIDIA GPU when available, otherwise CPU (slower, same result)
    providers = [p for p in ["CUDAExecutionProvider", "CPUExecutionProvider"] if p in ort.get_available_providers()]
    model = onnx_asr.load_model(MODEL, providers=providers)
    vad = onnx_asr.load_vad("silero")
    asr = model.with_vad(vad).with_timestamps()

    for f in files:
        src = Path(f).resolve()
        out = (OUT / src.stem) if OUT else (ROOT / "_cache" / "transcripts" / src.stem)
        out.mkdir(parents=True, exist_ok=True)
        wav = out / "audio_16k.wav"
        print(f"[1/2] extracting audio from {src.name}")
        extract_audio(src, wav)
        print("[2/2] transcribing with Parakeet")

        segments, words = [], []
        for seg in asr.recognize(str(wav)):
            if not seg.text.strip():
                continue
            segments.append({"start": round(seg.start, 3), "end": round(seg.end, 3), "text": seg.text.strip()})
            words.extend(segment_words(seg))

        (out / "words.json").write_text(
            json.dumps({"source": str(src), "segments": segments, "words": words}, indent=1), encoding="utf-8")
        (out / "transcript.txt").write_text(
            "\n".join(f"[{tc(s['start'])} - {tc(s['end'])}] {s['text']}" for s in segments), encoding="utf-8")
        (out / "captions.srt").write_text(
            "\n".join(f"{i}\n{tc(s['start'], True)} --> {tc(s['end'], True)}\n{s['text']}\n"
                      for i, s in enumerate(segments, 1)), encoding="utf-8")
        wav.unlink(missing_ok=True)
        print(f"done: {len(words)} words, {len(segments)} phrases -> {out}")


OUT = None

if __name__ == "__main__":
    args = sys.argv[1:]
    if "--out" in args:  # --out "<project>/03 Transcripts"  (one sub-folder per take)
        i = args.index("--out"); OUT = Path(args[i + 1]); args = args[:i] + args[i + 2:]
        OUT = OUT if OUT.is_absolute() else ROOT / OUT
    if not args:
        sys.exit(__doc__)
    main(args)
