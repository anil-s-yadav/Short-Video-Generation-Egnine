#!/usr/bin/env python3
"""
Builds watermark-free, bottom-right-Veo-free, fast-seek (`-g 8 -bf 0 -an`) 1080x1920 @ 30fps
clips in `public/fraud-call/clips/` strictly 1-to-1 from `public/fraud-call/correct-sequence/`
(or archived originals in `raw-assets/fraud-call/correct-sequence/`), and moves raw originals
to git-ignored `raw-assets/fraud-call/correct-sequence/` per AGENTS.md Rule 4.
"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe")
FFPROBE = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe")

RAW_DIR = ROOT / "raw-assets" / "fraud-call" / "correct-sequence"
PUB_DIR = ROOT / "public" / "fraud-call"
CORR_DIR = PUB_DIR / "correct-sequence"
CLIPS_DIR = PUB_DIR / "clips"


def find_clip(prefix: str) -> Path:
    for d in (CORR_DIR, RAW_DIR):
        if d.exists():
            matches = sorted(d.glob(f"{prefix}*.mp4"))
            if matches:
                return matches[0]
    raise FileNotFoundError(f"Missing clip '{prefix}*.mp4' in {CORR_DIR} or {RAW_DIR}")


def encode_clip(
    src: Path,
    out_path: Path,
    vf: str,
    ss: float = 0.0,
    to: float | None = None,
) -> None:
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-ss", f"{ss:.3f}"]
    if to is not None:
        cmd += ["-to", f"{to:.3f}"]
    cmd += [
        "-i",
        str(src),
        "-an",
        "-vf",
        vf,
        "-r",
        "30",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "16",
        "-g",
        "8",
        "-bf",
        "0",
        "-pix_fmt",
        "yuv420p",
        "-movflags",
        "+faststart",
        str(out_path),
    ]
    subprocess.run(cmd, check=True)


def probe_dur(p: Path) -> float:
    return float(
        subprocess.check_output(
            [
                FFPROBE,
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(p),
            ],
            text=True,
        ).strip()
    )


def main() -> None:
    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)

    # Archive corrected raw originals in raw-assets/ before encoding & cleaning public/
    if CORR_DIR.exists():
        for mp4 in sorted(CORR_DIR.glob("*.mp4")):
            dest = RAW_DIR / mp4.name
            if not dest.exists() or dest.stat().st_size != mp4.stat().st_size:
                shutil.copy2(mp4, dest)
                print(f"Archived raw -> {dest.relative_to(ROOT)}")

    # Gentle 95% top-left-anchored crop preserves top headroom while removing tiny bottom-right "Veo"
    vf_headroom_safe = "crop=1026:1824:0:0,scale=1080:1920:flags=lanczos"

    strict_map = [
        ("01_frame0_trap_call", "01_frame0_trap_call.mp4", 0.0, None),
        ("02_hello_network", "02_hello_network.mp4", 0.0, None),
        ("03_smart_trap", "03_smart_trap.mp4", 0.0, None),
        ("04_automated_bot", "04_automated_bot.mp4", 0.0, None),
        ("05_active_lock", "05_active_lock.mp4", 2.20, None),
        ("06_spam_swarm", "06_spam_swarm.mp4", 1.80, None),
        ("07_calm_silence", "07_calm_silence.mp4", 2.20, None),
        ("08_outro_question", "08_outro_question.mp4", 0.0, None),
    ]

    for prefix, out_name, ss, to in strict_map:
        src = find_clip(prefix)
        out_path = CLIPS_DIR / out_name
        encode_clip(src, out_path, vf_headroom_safe, ss=ss, to=to)
        print(f"Encoded strict 1:1 clip: {out_path.relative_to(ROOT)} | ss={ss:.2f}s | dur={probe_dur(out_path):.2f}s")

    # Remove old split cutaway clip if present
    obsolete = CLIPS_DIR / "06_man_shock.mp4"
    if obsolete.exists():
        obsolete.unlink()
        print(f"Removed obsolete clip: {obsolete.relative_to(ROOT)}")

    # Remove unreferenced raw folder public/fraud-call/correct-sequence once backed up in raw-assets/
    if CORR_DIR.exists():
        all_backed = all((RAW_DIR / f.name).exists() for f in CORR_DIR.glob("*.mp4"))
        if all_backed:
            shutil.rmtree(CORR_DIR)
            print("Cleaned raw folder from public/: public/fraud-call/correct-sequence (kept in raw-assets/)")


if __name__ == "__main__":
    main()
