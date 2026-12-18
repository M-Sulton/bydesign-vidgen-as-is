#!/usr/bin/env python3
"""
make-sfx.py — Procedural Sound Effects Generator (no stock library)
Matches Robot Dock v2 reference (PDF p. 15): numpy synthesis -> WAV -> optional MP3 via ffmpeg.
Generates: pop.wav, whoosh.wav, click.wav, chime.wav
"""

from __future__ import annotations
import argparse
import shutil
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000


def save(path: Path, sig: np.ndarray, make_mp3: bool = True) -> None:
    sig = np.clip(sig, -0.85, 0.85)  # leave headroom (avoid clipping like 19.88s note)
    pcm = (sig * 32767.0).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    if make_mp3 and shutil.which("ffmpeg"):
        mp3 = path.with_suffix(".mp3")
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-b:a", "192k", str(mp3)], check=True)


def make_pop() -> np.ndarray:
    t = np.linspace(0, 0.14, int(SR * 0.14), endpoint=False)
    freq = 180 + 520 * np.exp(-t * 32)
    env = np.exp(-t * 28) * np.minimum(1.0, t / 0.004)
    return 0.45 * np.sin(2 * np.pi * np.cumsum(freq) / SR) * env


def make_whoosh() -> np.ndarray:
    n = int(SR * 0.38)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(n)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** 1.6
    # Simple moving average low-pass sweep approximation
    out = np.convolve(noise, np.ones(18) / 18, mode="same")
    return 0.28 * out * env


def make_click() -> np.ndarray:
    t = np.linspace(0, 0.045, int(SR * 0.045), endpoint=False)
    env = np.exp(-t * 140)
    return 0.4 * (np.sin(2 * np.pi * 1650 * t) + 0.5 * np.sin(2 * np.pi * 3200 * t)) * env


def make_chime() -> np.ndarray:
    t = np.linspace(0, 0.65, int(SR * 0.65), endpoint=False)
    env = np.exp(-t * 5.2) * np.minimum(1.0, t / 0.008)
    return 0.22 * (np.sin(2 * np.pi * 880 * t) + 0.45 * np.sin(2 * np.pi * 1318.5 * t)) * env


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", type=Path, default=Path("sfx_out"))
    args = parser.parse_args()
    args.out_dir.mkdir(parents=True, exist_ok=True)
    save(args.out_dir / "pop.wav", make_pop())
    save(args.out_dir / "whoosh.wav", make_whoosh())
    save(args.out_dir / "click.wav", make_click())
    save(args.out_dir / "chime.wav", make_chime())
    print(f"Generated procedural SFX in {args.out_dir}")


if __name__ == "__main__":
    main()
