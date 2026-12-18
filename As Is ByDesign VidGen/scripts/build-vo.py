#!/usr/bin/env python3
"""
build-vo.py — Reference AS-IS Voice-Over Merge & RMS Phrase Leveller
Matches Robot Dock v2 technical workflow (PDF pp. 14–15):
  - Concatenates ordered sentence clips (001.wav, 002.wav, ...) with optional pauses
  - Detects speech phrases from 20 ms RMS frames (speech above -40 dBFS)
  - Adjusts each phrase gain toward the median RMS, capped at ±6 dB, changing gain only inside pauses
  - Applies ffmpeg alimiter to prevent peak clipping
  - Emits master.wav and timestamps.csv
"""

from __future__ import annotations
import argparse
import csv
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np


SAMPLE_RATE = 48000
FRAME_MS = 20
SPEECH_THRESHOLD_DBFS = -40.0
MAX_GAIN_DB = 6.0
MIN_PAUSE_SEC = 0.12


def fmt_ts(sec: float) -> str:
    mins = int(sec // 60)
    rem = sec - mins * 60
    return f"{mins:02d}:{rem:05.2f}"


def decode_to_mono_f32(path: Path, sr: int = SAMPLE_RATE) -> np.ndarray:
    if path.suffix.lower() == ".wav" and not shutil.which("ffmpeg"):
        with wave.open(str(path), "rb") as wf:
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            raw = wf.readframes(wf.getnframes())
            dtype = np.int16 if sw == 2 else np.int32
            data = np.frombuffer(raw, dtype=dtype).astype(np.float32)
            scale = float(2 ** (8 * sw - 1))
            data = data / scale
            if ch > 1:
                data = data.reshape(-1, ch).mean(axis=1)
            return data

    cmd = [
        "ffmpeg", "-v", "error", "-i", str(path),
        "-f", "f32le", "-acodec", "pcm_f32le", "-ac", "1", "-ar", str(sr), "pipe:1",
    ]
    res = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def rms_db(samples: np.ndarray) -> float:
    rms = float(np.sqrt(np.mean(samples ** 2) + 1e-12))
    return 20.0 * np.log10(max(rms, 1e-9))


def detect_phrases(audio: np.ndarray, sr: int) -> list[tuple[int, int]]:
    frame_len = int(sr * FRAME_MS / 1000)
    n_frames = len(audio) // frame_len
    if n_frames == 0:
        return [(0, len(audio))]
    is_speech = np.zeros(n_frames, dtype=bool)
    for i in range(n_frames):
        seg = audio[i * frame_len : (i + 1) * frame_len]
        is_speech[i] = rms_db(seg) > SPEECH_THRESHOLD_DBFS

    min_pause_frames = max(1, int(MIN_PAUSE_SEC * 1000 / FRAME_MS))
    phrases: list[tuple[int, int]] = []
    start = None
    silence_run = 0
    for i, sp in enumerate(is_speech):
        if sp:
            if start is None:
                start = i
            silence_run = 0
        elif start is not None:
            silence_run += 1
            if silence_run >= min_pause_frames:
                end = i - silence_run + 1
                phrases.append((start * frame_len, end * frame_len))
                start = None
                silence_run = 0
    if start is not None:
        phrases.append((start * frame_len, len(audio)))
    return phrases or [(0, len(audio))]


def level_phrases(audio: np.ndarray, sr: int) -> np.ndarray:
    phrases = detect_phrases(audio, sr)
    levels = [rms_db(audio[s:e]) for s, e in phrases if e > s]
    if not levels:
        return audio
    target = float(np.median(levels))
    gains = np.ones(len(audio), dtype=np.float32)

    prev_end = 0
    for idx, (s, e) in enumerate(phrases):
        lvl = rms_db(audio[s:e])
        delta_db = float(np.clip(target - lvl, -MAX_GAIN_DB, MAX_GAIN_DB))
        g = float(10.0 ** (delta_db / 20.0))
        if idx > 0 and s > prev_end:
            # Ramp gain smoothly ONLY inside pauses
            gains[prev_end:s] = np.linspace(gains[prev_end - 1], g, s - prev_end, dtype=np.float32)
        gains[s:e] = g
        prev_end = e
    if prev_end < len(audio):
        gains[prev_end:] = gains[prev_end - 1]
    return np.clip(audio * gains, -0.99, 0.99)


def write_wav(path: Path, audio: np.ndarray, sr: int) -> None:
    pcm = np.clip(audio * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main() -> int:
    parser = argparse.ArgumentParser(description="Merge sentence clips & apply ±6 dB RMS phrase levelling")
    parser.add_argument("--sentences-dir", required=True, type=Path)
    parser.add_argument("--out-wav", required=True, type=Path)
    parser.add_argument("--out-csv", required=True, type=Path)
    parser.add_argument("--gap-sec", type=float, default=0.28, help="Natural pause between sentences")
    parser.add_argument("--trim-ending-head", type=float, default=0.0, help="e.g. 0.025 for sean-ending sync fix")
    args = parser.parse_args()

    clips = sorted(
        p for p in args.sentences_dir.iterdir()
        if p.is_file() and p.suffix.lower() in {".wav", ".mp3", ".m4a"}
    )
    if not clips:
        print(f"No audio clips found in {args.sentences_dir}", file=sys.stderr)
        return 1

    chunks: list[np.ndarray] = []
    rows: list[tuple[str, str, str, float]] = []
    cursor = 0.25  # natural opening silence
    chunks.append(np.zeros(int(SAMPLE_RATE * cursor), dtype=np.float32))
    gap = np.zeros(int(SAMPLE_RATE * args.gap_sec), dtype=np.float32)

    for idx, clip in enumerate(clips):
        data = decode_to_mono_f32(clip)
        if idx == len(clips) - 1 and args.trim_ending_head > 0:
            trim_n = int(args.trim_ending_head * SAMPLE_RATE)
            data = data[trim_n:]
        start = cursor
        dur = len(data) / SAMPLE_RATE
        end = start + dur
        chunks.append(data)
        rows.append((clip.stem, fmt_ts(start), fmt_ts(end), round(dur, 3)))
        cursor = end
        if idx < len(clips) - 1:
            chunks.append(gap)
            cursor += args.gap_sec

    chunks.append(np.zeros(int(SAMPLE_RATE * 0.35), dtype=np.float32))
    merged = np.concatenate(chunks)
    levelled = level_phrases(merged, SAMPLE_RATE)

    args.out_wav.parent.mkdir(parents=True, exist_ok=True)
    tmp_wav = args.out_wav.with_suffix(".raw.wav")
    write_wav(tmp_wav, levelled, SAMPLE_RATE)

    if shutil.which("ffmpeg"):
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", str(tmp_wav), "-af", "alimiter=limit=0.95", str(args.out_wav)],
            check=True,
        )
        tmp_wav.unlink(missing_ok=True)
    else:
        tmp_wav.replace(args.out_wav)

    args.out_csv.parent.mkdir(parents=True, exist_ok=True)
    with args.out_csv.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["Sentence", "Start", "End", "DurationSec"])
        w.writerows(rows)

    total_sec = len(levelled) / SAMPLE_RATE
    print(f"Merged {len(clips)} clips -> {args.out_wav} ({total_sec:.3f}s)")
    print(f"Timestamps saved -> {args.out_csv}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
