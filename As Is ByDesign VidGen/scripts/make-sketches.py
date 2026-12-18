#!/usr/bin/env python3
"""
make-sketches.py — OpenCV Pencil Pass + Canny Edges Sketch Generator
Matches Robot Dock v2 PDF p. 19:
  - Default mode: dark pencil lines on light paper
  - --paper mode: white-line architectural sketches for dark DotField background
"""

from __future__ import annotations
import argparse
from pathlib import Path
import cv2
import numpy as np


def to_sketch(img_bgr: np.ndarray, paper_dark: bool = False) -> np.ndarray:
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    inv = 255 - gray
    blur = cv2.GaussianBlur(inv, (21, 21), 0)
    pencil = cv2.divide(gray, 255 - blur, scale=256)
    edges = cv2.Canny(cv2.GaussianBlur(gray, (5, 5), 0), 50, 140)
    edges_inv = 255 - edges
    combined = cv2.min(pencil, edges_inv)
    if paper_dark:
        # White lines on transparent/dark background
        alpha = np.clip(255 - combined, 0, 255).astype(np.uint8)
        white = np.full((gray.shape[0], gray.shape[1], 3), 240, dtype=np.uint8)
        return np.dstack([white, alpha])
    return combined


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("input", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--paper", action="store_true", help="Output white-line PNG for dark background")
    args = parser.parse_args()

    img = cv2.imread(str(args.input))
    if img is None:
        raise FileNotFoundError(args.input)
    out = to_sketch(img, paper_dark=args.paper)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    cv2.imwrite(str(args.output), out)
    print(f"Sketch saved -> {args.output} (paper={args.paper})")


if __name__ == "__main__":
    main()
