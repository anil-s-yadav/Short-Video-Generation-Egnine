#!/usr/bin/env python3
"""
Pre-process all 9 Flow clips in raw-assets/ignore-person-video/ into crisp
60fps 1080x1920 H.264 derivatives inside public/ignore-person-video/clips/:

- Trims initial AI motion ramp-up (first 0.42-0.50s) and trailing pad (last 0.25-0.30s)
- Erases bottom-right Veo watermark (1016x1806 crop -> 1080x1920 Lanczos)
- Smoothly patches any translucent Gemini corner sparkle over dark background shadow
- Bakes exact brief speeds at 60fps:
    01/02/07 -> 1.12-1.15x
    03/05/08 -> 1.22-1.25x
    04/06    -> 1.00x
    09       -> 1.35x hand approach (0.50..3.15s) -> 0.75x red-king smash slow-mo (3.15..4.70s)
"""
from __future__ import annotations

from fractions import Fraction
import shutil
from dataclasses import dataclass
from pathlib import Path

import av
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / "raw-assets" / "ignore-person-video"
OUT_DIR = ROOT / "public" / "ignore-person-video" / "clips"

W, H = 1080, 1920
OUT_FPS = 60


@dataclass(frozen=True)
class ClipSpec:
    src_name: str
    out_name: str
    start_sec: float
    end_sec: float
    speed: float
    # Optional Gemini star region (x0, y0, x1, y1) in 1080x1920 raw coords
    star_box: tuple[int, int, int, int] | None = None
    # Optional target min duration (adds gentle reverse tail cushion if voiceover needs extra 0.2-0.4s)
    min_out_sec: float = 0.0
    # Optional nonlinear ramp: switch speed at src timestamp `ramp_split_sec` -> `ramp_end_speed`
    ramp_split_sec: float | None = None
    ramp_end_speed: float | None = None


SPECS = [
    ClipSpec("01_hook_ignore_test_b3936e96_1080p.mp4", "01_hook_ignore_test.mp4", 0.45, 7.66, 1.15, None, min_out_sec=6.4),
    ClipSpec("02_corridor_silent_pressure_371a9146_1080p.mp4", "02_corridor_silent_pressure.mp4", 0.42, 7.66, 1.12, (790, 1612, 934, 1756), min_out_sec=7.3),
    ClipSpec("03_frantic_texting_trap_6f034e21_1080p.mp4", "03_frantic_texting_trap.mp4", 0.50, 7.64, 1.25, None, min_out_sec=5.6),
    ClipSpec("04_remote_control_strings_2e81edde_1080p.mp4", "04_remote_control_strings.mp4", 0.50, 7.64, 1.00, (832, 1678, 976, 1822), min_out_sec=6.8),
    ClipSpec("05_anger_block_trap_4e0394ea_1080p.mp4", "05_anger_block_trap.mp4", 0.50, 7.72, 1.24, (826, 1666, 970, 1810), min_out_sec=5.8),
    ClipSpec("06_calm_phone_facedown.mp4", "06_calm_phone_facedown.mp4", 0.50, 7.64, 1.00, (838, 1708, 982, 1852), min_out_sec=5.2),
    ClipSpec("07_walking_away_calm.mp4", "07_walking_away_calm.mp4", 0.45, 7.66, 1.12, None, min_out_sec=6.4),
    ClipSpec("08_role_reversal_anxiety_4b74109d_1080p.mp4", "08_role_reversal_anxiety.mp4", 0.45, 7.70, 1.22, (826, 1672, 970, 1816), min_out_sec=6.0),
    ClipSpec(
        "09_chess_game_flip_13ca0064_1080p.mp4",
        "09_chess_game_flip.mp4",
        0.50,
        4.68,
        1.35,
        (826, 1666, 970, 1810),
        min_out_sec=3.95,
        ramp_split_sec=3.10,
        ramp_end_speed=0.75,
    ),
]


def patch_corner_star(frame: np.ndarray, box: tuple[int, int, int, int]) -> np.ndarray:
    """
    Smoothly fills the small translucent Gemini 4-point corner sparkle using surrounding
    border medians plus subtle adjacent floor grain with a flat-top Tukey mask so 0% leaks.
    """
    x0, y0, x1, y1 = box
    bh, bw = y1 - y0, x1 - x0
    out = frame.copy()

    # Sample 6px strips completely outside the 144x144 star zone using medians (immune to single bright sparks)
    top_strip = np.median(out[max(0, y0 - 6) : y0, x0:x1], axis=0, keepdims=True)
    bot_strip = np.median(out[y1 : min(H, y1 + 6), x0:x1], axis=0, keepdims=True)
    left_strip = np.median(out[y0:y1, max(0, x0 - 6) : x0], axis=1, keepdims=True)
    right_strip = np.median(out[y0:y1, x1 : min(W, x1 + 6)], axis=1, keepdims=True)

    ty = np.linspace(0.0, 1.0, bh, dtype=np.float32)[:, None, None]
    tx = np.linspace(0.0, 1.0, bw, dtype=np.float32)[None, :, None]
    vert = (1.0 - ty) * top_strip + ty * bot_strip
    horiz = (1.0 - tx) * left_strip + tx * right_strip
    base = 0.5 * (vert + horiz)

    # Blend subtle local high-pass texture shifted cleanly above the box
    src_y0 = max(0, y0 - bh - 12)
    tex_ref = out[src_y0 : src_y0 + bh, x0:x1].astype(np.float32)
    if tex_ref.shape[:2] == (bh, bw):
        tex_hp = tex_ref - np.median(tex_ref, axis=(0, 1), keepdims=True)
        base = np.clip(base + tex_hp * 0.45, 0, 255)

    # Flat-top Tukey mask: solid 1.000 over inner 112x112 core, smooth cosine taper on outer 16px border only
    wy = np.clip(3.2 * np.maximum(0.0, np.sin(np.linspace(0.0, np.pi, bh, dtype=np.float32))), 0.0, 1.0)
    wx = np.clip(3.2 * np.maximum(0.0, np.sin(np.linspace(0.0, np.pi, bw, dtype=np.float32))), 0.0, 1.0)
    mask = (wy[:, None] * wx[None, :])[:, :, None]

    orig = out[y0:y1, x0:x1].astype(np.float32)
    blended = orig * (1.0 - mask) + base * mask
    out[y0:y1, x0:x1] = np.clip(blended, 0, 255).astype(np.uint8)
    return out


def decode_raw_frames(src_path: Path) -> list[np.ndarray]:
    with av.open(str(src_path)) as container:
        frames = [frame.to_ndarray(format="rgb24") for frame in container.decode(video=0)]
    return frames


def clean_and_crop_frame(frame: np.ndarray, star_box: tuple[int, int, int, int] | None) -> np.ndarray:
    cleaned = patch_corner_star(frame, star_box) if star_box else frame
    # Crop 1016x1806 from (x=32, y=22) -> cuts bottom 92px (entire Veo text) while keeping 9:16 ratio & full framing
    cropped = cleaned[22 : 22 + 1806, 32 : 32 + 1016]
    pil_img = Image.fromarray(cropped, mode="RGB").resize((W, H), Image.Resampling.LANCZOS)
    return np.asarray(pil_img, dtype=np.uint8)


def build_clip(spec: ClipSpec, force: bool = False) -> None:
    src_path = RAW_DIR / spec.src_name
    out_path = OUT_DIR / spec.out_name
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    if not force and out_path.exists() and out_path.stat().st_size > 100_000:
        print(f"[SKIP CACHED] {spec.out_name}", flush=True)
        return

    frames = decode_raw_frames(src_path)
    n_src = len(frames)
    src_fps = 24.0

    # Build output frame source timestamps at 60fps
    src_times: list[float] = []
    t = spec.start_sec
    dt_base = 1.0 / OUT_FPS

    if spec.ramp_split_sec is not None and spec.ramp_end_speed is not None:
        while t < spec.ramp_split_sec and t < spec.end_sec:
            src_times.append(t)
            t += dt_base * spec.speed
        while t < spec.end_sec:
            src_times.append(t)
            t += dt_base * spec.ramp_end_speed
    else:
        while t < spec.end_sec:
            src_times.append(t)
            t += dt_base * spec.speed

    # Gentle seamless reverse cushion if scene narration needs an extra fraction of a second
    min_frames = int(round(spec.min_out_sec * OUT_FPS))
    if len(src_times) < min_frames and len(src_times) > 20:
        needed = min_frames - len(src_times)
        rev_tail = list(reversed(src_times[:-1]))[:needed]
        src_times.extend(rev_tail)

    # Pre-process only referenced source frame indices cleanly (deduplicated -> ultra fast)
    idx_seq = [min(n_src - 1, max(0, int(round(st * src_fps)))) for st in src_times]
    unique_cache: dict[int, av.VideoFrame] = {}
    for idx in set(idx_seq):
        rgb = clean_and_crop_frame(frames[idx], spec.star_box)
        unique_cache[idx] = av.VideoFrame.from_ndarray(rgb, format="rgb24").reformat(format="yuv420p")

    tmp_out = out_path.with_suffix(".tmp.mp4")
    with av.open(str(tmp_out), mode="w", options={"movflags": "faststart"}) as out_container:
        stream = out_container.add_stream("libx264", rate=Fraction(OUT_FPS, 1))
        stream.width = W
        stream.height = H
        stream.pix_fmt = "yuv420p"
        stream.time_base = Fraction(1, OUT_FPS)
        stream.options = {"crf": "17", "preset": "fast", "threads": "0", "g": "30", "bf": "0"}
        for pts, idx in enumerate(idx_seq):
            vf = unique_cache[idx]
            vf.pts = pts
            for pkt in stream.encode(vf):
                out_container.mux(pkt)
        for pkt in stream.encode(None):
            out_container.mux(pkt)

    shutil.move(str(tmp_out), str(out_path))
    dur_s = len(idx_seq) / OUT_FPS
    print(f"[CLIP READY] {spec.out_name} -> {len(idx_seq)} frames @ {OUT_FPS}fps ({dur_s:.2f}s)", flush=True)


def main() -> None:
    for spec in SPECS:
        build_clip(spec)

    # Hygiene: remove leftover raw copies inside public/ignore-person-video/ root (all originals safe in raw-assets/)
    pub_root = ROOT / "public" / "ignore-person-video"
    for item in pub_root.iterdir():
        if item.is_file() and item.name != "vo_master.wav":
            item.unlink()
            print(f"[CLEANED PUBLIC] removed raw duplicate {item.name}")

    # Clean old probe scratch inside .remotion-tmp
    for stale in (ROOT / ".remotion-tmp" / "ignore-check", ROOT / ".remotion-tmp" / "vo_tail.wav"):
        if stale.is_dir():
            shutil.rmtree(stale, ignore_errors=True)
        elif stale.is_file():
            stale.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
