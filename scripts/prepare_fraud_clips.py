#!/usr/bin/env python3
"""
Builds watermark-free, bottom-right-star-free, fast-seek (`-g 8 -bf 0 -an`) 1080x1920 @ 30fps
proxy clips in `public/fraud-call/clips/` from archived originals in `raw-assets/fraud-call/`.
Also archives/removes raw unreferenced originals from `public/fraud-call/` root per AGENTS.md Rule 4.
"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe")
FFPROBE = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe")

RAW_DIR = ROOT / "raw-assets" / "fraud-call"
PUB_DIR = ROOT / "public" / "fraud-call"
CLIPS_DIR = PUB_DIR / "clips"
TMP_DIR = ROOT / ".remotion-tmp" / "fraud-clips"


def find_raw(prefix: str) -> Path:
    for d in (RAW_DIR, PUB_DIR):
        if d.exists():
            matches = sorted(d.glob(f"{prefix}*.mp4"))
            if matches:
                return matches[0]
    raise FileNotFoundError(f"Missing raw clip matching prefix '{prefix}' in {RAW_DIR} or {PUB_DIR}")


def encode_clip(
    src: Path,
    out_path: Path,
    vf: str,
    ss: float | None = None,
    to: float | None = None,
) -> None:
    cmd = [FFMPEG, "-y", "-loglevel", "error"]
    if ss is not None:
        cmd += ["-ss", f"{ss:.3f}"]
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


def build_ping_pong(
    src: Path,
    out_path: Path,
    vf: str,
    seg_start: float,
    seg_end: float,
    loop_back_to: float,
) -> None:
    """
    Creates a smooth forward -> reverse -> forward clip without spoilers or frozen end frames.
    Reverses frames in Python (via ffmpeg image sequence) because bundled ffmpeg omits `reverse` filter.
    """
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    f1 = TMP_DIR / f"{out_path.stem}_f1.mp4"
    rev = TMP_DIR / f"{out_path.stem}_rev.mp4"
    f2 = TMP_DIR / f"{out_path.stem}_f2.mp4"
    frames_dir = TMP_DIR / f"{out_path.stem}_frames"
    shutil.rmtree(frames_dir, ignore_errors=True)
    frames_dir.mkdir(parents=True, exist_ok=True)

    # Forward full opening segment
    encode_clip(src, f1, vf, ss=seg_start, to=seg_end)

    # Extract cropped 30fps frames of tail window, reverse file order, and re-encode
    f_sub = TMP_DIR / f"{out_path.stem}_sub.mp4"
    encode_clip(src, f_sub, vf, ss=loop_back_to, to=seg_end)
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(f_sub),
            "-q:v",
            "2",
            str(frames_dir / "fwd_%05d.jpg"),
        ],
        check=True,
    )
    fwd_imgs = sorted(frames_dir.glob("fwd_*.jpg"))
    for r_idx, img_path in enumerate(reversed(fwd_imgs), start=1):
        shutil.copy2(img_path, frames_dir / f"rev_{r_idx:05d}.jpg")

    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-framerate",
            "30",
            "-i",
            str(frames_dir / "rev_%05d.jpg"),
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
            str(rev),
        ],
        check=True,
    )
    encode_clip(src, f2, vf, ss=loop_back_to, to=seg_end)

    concat_txt = TMP_DIR / f"{out_path.stem}_concat.txt"
    concat_txt.write_text(
        f"file '{f1.as_posix()}'\nfile '{rev.as_posix()}'\nfile '{f2.as_posix()}'\n",
        encoding="utf-8",
    )
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_txt),
            "-c",
            "copy",
            "-movflags",
            "+faststart",
            str(out_path),
        ],
        check=True,
    )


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
    shutil.rmtree(TMP_DIR, ignore_errors=True)

    # Ensure raw originals are safely archived in raw-assets/fraud-call/ before cleaning public/fraud-call/
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    for item in PUB_DIR.iterdir():
        if item.is_file() and (item.suffix.lower() == ".mp4" or item.name in ("voiceover.mp3", "voiceoer.mp3", "vo.mp3")):
            dest = RAW_DIR / item.name
            if not dest.exists() or dest.stat().st_size != item.stat().st_size:
                shutil.copy2(item, dest)
                print(f"Archived raw -> {dest.relative_to(ROOT)}")

    crop_std = "crop=972:1728:54:24,scale=1080:1920:flags=lanczos"
    crop_tight_br = "crop=936:1664:44:24,scale=1080:1920:flags=lanczos"

    # 01: Single vibrating call only (0.0..2.65s ping-ponged -> ~7.1s, never spoils spam swarm!)
    build_ping_pong(
        find_raw("Phone_vibrates_on_wooden_desk"),
        CLIPS_DIR / "01_frame0_trap_call.mp4",
        crop_std,
        seg_start=0.0,
        seg_end=2.65,
        loop_back_to=0.45,
    )

    # 02: Man speaking urgently into phone
    encode_clip(find_raw("Man_speaking_into_phone"), CLIPS_DIR / "02_hello_network.mp4", crop_std)

    # 03: Golden soundwave colliding with red laser web
    encode_clip(find_raw("Golden_soundwave_colliding_"), CLIPS_DIR / "03_smart_trap.mp4", crop_std)

    # 04: Robotic head glowing red eye
    encode_clip(find_raw("Robotic_head_glowing_eye"), CLIPS_DIR / "04_automated_bot.mp4", crop_std)

    # 05: Camera locks onto golden waveform (2.40..6.10s ping-ponged -> skips 2.0s & 6.5s corner stars!)
    build_ping_pong(
        find_raw("Camera_locks_onto_golden_waveform"),
        CLIPS_DIR / "05_active_lock.mp4",
        crop_tight_br,
        seg_start=2.40,
        seg_end=6.05,
        loop_back_to=2.75,
    )

    # 06: Spam swarm (3.45..7.85s of desk phone erupting with call/alert swarm) + shocked man cutaway
    encode_clip(
        find_raw("Phone_vibrates_on_wooden_desk"),
        CLIPS_DIR / "06_spam_swarm.mp4",
        crop_std,
        ss=3.45,
        to=7.85,
    )
    encode_clip(
        find_raw("Man_looking_at_smartphone"),
        CLIPS_DIR / "06_man_shock.mp4",
        crop_tight_br,
        ss=2.00,
        to=5.60,
    )

    # 07: Calm silence & green waveform nod (2.15..7.85s skips early star; tight crop removes 6.5s corner star)
    encode_clip(
        find_raw("Man_nodding_with_glowing_phone"),
        CLIPS_DIR / "07_calm_silence.mp4",
        crop_tight_br,
        ss=2.15,
        to=7.85,
    )

    # 08: Outro question (man raising eyebrows at camera)
    encode_clip(find_raw("Young_man_raising_eyebrows"), CLIPS_DIR / "08_outro_question.mp4", crop_std)

    shutil.rmtree(TMP_DIR, ignore_errors=True)

    # Verify all generated clips and print durations
    for cp in sorted(CLIPS_DIR.glob("*.mp4")):
        print(f"Proxy clip ready: {cp.relative_to(ROOT)} | dur={probe_dur(cp):.2f}s")

    # Remove raw unreferenced copies from public/fraud-call/ root ONLY after confirming raw-assets backup exists
    for item in list(PUB_DIR.iterdir()):
        if item.is_file() and item.name != "vo_master.wav":
            archived = RAW_DIR / item.name
            if archived.exists() and archived.stat().st_size == item.stat().st_size:
                item.unlink()
                print(f"Cleaned raw from public/: {item.name} (kept in raw-assets/)")


if __name__ == "__main__":
    main()
