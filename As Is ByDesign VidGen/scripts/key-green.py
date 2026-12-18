#!/usr/bin/env python3
"""
key-green.py — Custom OpenCV Green-Screen Keying (BT.709 Safe)
Matches Robot Dock v2 PDF p. 16:
  Why not ffmpeg chromakey? Built-in ffmpeg chromakey made skin tones look harsh.
  Pipeline:
    1. Decode raw RGB using source color matrix BT.709 (prevents yellow-green skin from BT.601 mismatch).
    2. Matte: green_excess = G - max(R, B)
       - opaque below 12
       - transparent above 30
       - 5 px median blur + sigma=1 Gaussian blur to soften edges.
    3. Despill: reduce green channel ONLY on green-tinted pixels.
    4. Encode VP9 WebM with transparency (libvpx-vp9, yuva420p, CRF 14), tagged BT.709 + 1 PNG still.
"""

from __future__ import annotations
import argparse
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np


EXCESS_LOW = 12.0
EXCESS_HIGH = 30.0


def probe_video(path: Path) -> tuple[int, int, float]:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate", "-of", "json", str(path),
    ])
    stream = json.loads(out)["streams"][0]
    w, h = int(stream["width"]), int(stream["height"])
    num, den = stream["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    return w, h, fps


def process_frame_rgba(rgb: np.ndarray) -> np.ndarray:
    f = rgb.astype(np.float32)
    r, g, b = f[:, :, 0], f[:, :, 1], f[:, :, 2]
    max_rb = np.maximum(r, b)
    excess = g - max_rb

    # Alpha matte: 255 opaque (<12), 0 transparent (>30)
    alpha = 1.0 - np.clip((excess - EXCESS_LOW) / (EXCESS_HIGH - EXCESS_LOW), 0.0, 1.0)
    alpha_u8 = (alpha * 255.0).astype(np.uint8)
    alpha_u8 = cv2.medianBlur(alpha_u8, 5)
    alpha_u8 = cv2.GaussianBlur(alpha_u8, (0, 0), sigmaX=1.0)

    # Selective despill only on green-tinted pixels
    despilled = f.copy()
    mask = excess > 0
    despilled[:, :, 1][mask] = np.minimum(g[mask], max_rb[mask])
    rgb_u8 = np.clip(despilled, 0, 255).astype(np.uint8)

    return np.dstack([rgb_u8, alpha_u8])


def key_clip(input_mp4: Path, out_webm: Path, out_png: Path) -> None:
    w, h, fps = probe_video(input_mp4)
    frame_bytes = w * h * 3

    dec_cmd = [
        "ffmpeg", "-v", "error", "-i", str(input_mp4),
        "-vf", "scale=in_color_matrix=bt709:out_color_matrix=bt709",
        "-pix_fmt", "rgb24", "-f", "rawvideo", "pipe:1",
    ]
    out_webm.parent.mkdir(parents=True, exist_ok=True)
    enc_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{w}x{h}", "-r", f"{fps:.6f}",
        "-i", "pipe:0",
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-crf", "14", "-b:v", "0",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        str(out_webm),
    ]

    dec = subprocess.Popen(dec_cmd, stdout=subprocess.PIPE)
    enc = subprocess.Popen(enc_cmd, stdin=subprocess.PIPE)
    assert dec.stdout is not None and enc.stdin is not None

    frame_idx = 0
    saved_still = False
    while True:
        raw = dec.stdout.read(frame_bytes)
        if len(raw) < frame_bytes:
            break
        rgb = np.frombuffer(raw, dtype=np.uint8).reshape((h, w, 3))
        rgba = process_frame_rgba(rgb)
        enc.stdin.write(rgba.tobytes())
        if not saved_still and frame_idx == 15:
            cv2.imwrite(str(out_png), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA))
            saved_still = True
        frame_idx += 1

    enc.stdin.close()
    dec.wait()
    enc.wait()
    print(f"Keyed {frame_idx} frames -> {out_webm} (still: {out_png})")


def main() -> int:
    parser = argparse.ArgumentParser(description="OpenCV BT.709 green-screen removal -> VP9 yuva420p WebM")
    parser.add_argument("input", type=Path)
    parser.add_argument("output_webm", type=Path)
    parser.add_argument("--still", type=Path, default=None)
    args = parser.parse_args()
    still = args.still or args.output_webm.with_suffix(".png")
    key_clip(args.input, args.output_webm, still)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
