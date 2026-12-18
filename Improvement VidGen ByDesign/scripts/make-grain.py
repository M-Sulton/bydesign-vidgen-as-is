#!/usr/bin/env python3
"""
make-grain.py — Film Grain Texture Generator (numpy + Pillow)
Matches Robot Dock v2 PDF p. 18 (FilmGrain overlay source images).
"""

from __future__ import annotations
import argparse
from pathlib import Path
import numpy as np
from PIL import Image


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out-dir", type=Path, default=Path("public/grain"))
    parser.add_argument("--count", type=int, default=4)
    parser.add_argument("--size", type=int, default=512)
    args = parser.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)
    for i in range(args.count):
        noise = rng.normal(128, 26, (args.size, args.size)).clip(0, 255).astype(np.uint8)
        img = Image.fromarray(noise, mode="L")
        dst = args.out_dir / f"grain-{i + 1:02d}.png"
        img.save(dst)
        print(f"Saved {dst}")


if __name__ == "__main__":
    main()
