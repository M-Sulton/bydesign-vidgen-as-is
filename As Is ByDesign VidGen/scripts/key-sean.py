#!/usr/bin/env python3
"""
key-sean.py — Wrapper around key-green.py for all Sean avatar slots:
  sean-{intro,middle,closing,cta,hook,ending}.{webm,png}
Note from PDF p. 14 & p. 20:
  Original green-screen MP4s were placed in public/footage/_inbox/ and are NOT stored in git.
  Re-upload raw MP4s before running this script.
"""

from __future__ import annotations
import subprocess
import sys
from pathlib import Path

SLOTS = ["intro", "middle", "closing", "cta", "hook", "ending"]


def main() -> int:
    in_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("public/footage/_inbox")
    out_dir = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("public/rdv2/sean")
    key_script = Path(__file__).with_name("key-green.py")

    for slot in SLOTS:
        src = in_dir / f"sean-{slot}.mp4"
        if not src.exists():
            print(f"[skip] Missing {src}")
            continue
        dst = out_dir / f"sean-{slot}.webm"
        subprocess.run([sys.executable, str(key_script), str(src), str(dst)], check=True)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
