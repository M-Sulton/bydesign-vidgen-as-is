#!/usr/bin/env python3
"""
prep-footage.py — Original Footage Preparation & Feathered Brand Blur
Matches Robot Dock v2 PDF pp. 18–19:
  - Renames uploaded showroom photos/videos into standardized slots
  - Resizes photos & converts transparent PNGs to RGB
  - Applies feathered Gaussian-blurred boxes over brand marks & product codes (BLUR dictionary)
"""

from __future__ import annotations
import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

# Example percentage coordinates: (x0, y0, x1, y1) in [0..1]
DEFAULT_BLUR_BOXES: dict[str, list[tuple[float, float, float, float]]] = {
    "photo-02": [(0.34, 0.42, 0.58, 0.49)],
    "photo-03": [(0.62, 0.28, 0.85, 0.36)],
    "photo-04": [(0.15, 0.72, 0.39, 0.79)],
}


def apply_feathered_blur(img: Image.Image, boxes: list[tuple[float, float, float, float]], radius: int = 18) -> Image.Image:
    w, h = img.size
    out = img.copy()
    for (x0, y0, x1, y1) in boxes:
        rect = (int(x0 * w), int(y0 * h), int(x1 * w), int(y1 * h))
        crop = out.crop(rect).filter(ImageFilter.GaussianBlur(radius=radius))
        mask = Image.new("L", crop.size, 0)
        draw = ImageDraw.Draw(mask)
        pad = max(2, min(crop.size) // 10)
        draw.rectangle([pad, pad, crop.size[0] - pad, crop.size[1] - pad], fill=255)
        mask = mask.filter(ImageFilter.GaussianBlur(radius=max(3, pad // 2)))
        out.paste(crop, rect[:2], mask)
    return out


def prep_image(src: Path, dst: Path, max_w: int = 1440, blur_boxes: list[tuple[float, float, float, float]] | None = None) -> None:
    img = Image.open(src)
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (15, 17, 19))
        rgba = img.convert("RGBA")
        bg.paste(rgba, mask=rgba.split()[3])
        img = bg
    else:
        img = img.convert("RGB")
    if img.width > max_w:
        nh = int(img.height * (max_w / img.width))
        img = img.resize((max_w, nh), Image.Resampling.LANCZOS)
    if blur_boxes:
        img = apply_feathered_blur(img, blur_boxes)
    dst.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst, quality=92)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--in-dir", required=True, type=Path)
    parser.add_argument("--out-dir", required=True, type=Path)
    parser.add_argument("--blur-json", type=Path, default=None)
    args = parser.parse_args()

    blur_map = DEFAULT_BLUR_BOXES
    if args.blur_json and args.blur_json.exists():
        blur_map = json.loads(args.blur_json.read_text(encoding="utf-8"))

    for p in sorted(args.in_dir.iterdir()):
        if p.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
            continue
        boxes = blur_map.get(p.stem, [])
        dst = args.out_dir / f"{p.stem}.jpg"
        prep_image(p, dst, blur_boxes=boxes)
        print(f"Prepped {p.name} -> {dst.name} ({len(boxes)} blur boxes)")


if __name__ == "__main__":
    main()
