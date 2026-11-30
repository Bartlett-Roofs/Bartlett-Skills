"""Pick the H.264 video encoder for this PC.

NVIDIA card: h264_nvenc with exactly the settings the tools always used (output unchanged).
No NVIDIA card: libx264 (CPU) at matching quality - slower, same look.
Force one with the env var BARTLETT_ENCODER=nvenc|x264.
"""
import functools
import os
import subprocess


@functools.lru_cache(maxsize=1)
def has_nvenc() -> bool:
    forced = os.environ.get("BARTLETT_ENCODER", "").lower()
    if forced in ("nvenc", "x264"):
        return forced == "nvenc"
    try:
        r = subprocess.run(["ffmpeg", "-v", "error", "-f", "lavfi", "-i", "color=black:s=256x256:d=0.1",
                            "-c:v", "h264_nvenc", "-f", "null", "-"], capture_output=True, timeout=60)
        return r.returncode == 0
    except Exception:
        return False


# NVENC preset -> closest libx264 preset
_X264_PRESET = {"p5": "medium", "p6": "slow", "p7": "slower"}


def h264(preset: str, cq: int, vbr: bool = False) -> list[str]:
    """Video-encoder args. preset/cq are the NVENC values the tools used; CPU fallback maps them."""
    if has_nvenc():
        args = ["-c:v", "h264_nvenc", "-preset", preset]
        if vbr:
            args += ["-rc", "vbr"]
        return args + ["-cq", str(cq), "-b:v", "0"]
    return ["-c:v", "libx264", "-preset", _X264_PRESET.get(preset, "medium"), "-crf", str(cq)]


if __name__ == "__main__":
    print("encoder:", "h264_nvenc (NVIDIA)" if has_nvenc() else "libx264 (CPU)")
