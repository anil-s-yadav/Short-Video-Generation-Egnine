#!/usr/bin/env python3
"""
Pre-process all 11 Flow clips in raw-assets/real-value-psychology/ into crisp
60fps 1080x1920 H.264 derivatives inside public/real-value-psychology/clips/:

- Trims initial AI motion ramp-up (first 0.45s) and trailing pad (last 0.25-0.30s)
- Erases bottom-right Veo watermark cleanly (1016x1806 crop -> 1080x1920 Lanczos)
- Smoothly patches the faint asphalt Gemini sparkle on Clip 01 with flat-top Tukey mask
- Bakes crisp retention playback speeds (1.12x - 1.22x) at 60fps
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
RAW_DIR = ROOT / "raw-assets" / "real-value-psychology"
OUT_DIR = ROOT / "public" / "real-value-psychology" / "clips"

W, H = 1080, 1920
OUT_FPS = 60


@dataclass(frozen=True)
class ClipSpec:
    src_name: str
    out_name: str
    start_sec: float
    end_sec: float
    speed: float
    star_box: tuple[int, int, int, int] | None = None
    min_out_sec: float = 0.0


SPECS = [
    ClipSpec("01_hook_reverse_pull_3c4366a5_1080p.mp4", "01_hook_reverse_pull.mp4", 0.45, 7.72, 1.18, (780, 1485, 875, 1580), min_out_sec=6.2),
    ClipSpec("02_franklin_rival_hate.mp4", "02_franklin_rival_hate.mp4", 0.45, 7.72, 1.15, None, min_out_sec=5.5),
    ClipSpec("03_franklin_rare_book_ba0d31b6_1080p.mp4", "03_franklin_rare_book.mp4", 0.45, 7.72, 1.15, None, min_out_sec=5.5),
    ClipSpec("04_enemy_to_loyal_friend_90aede8b_1080p.mp4", "04_enemy_to_loyal_friend.mp4", 0.45, 7.75, 1.10, None, min_out_sec=6.8),
    ClipSpec("05_cognitive_dissonance_clash_ce1d3bb9_1080p.mp4", "05_cognitive_dissonance_clash.mp4", 0.45, 7.75, 1.15, None, min_out_sec=6.4),
    ClipSpec("06_mind_asking_why_163892f6_1080p.mp4", "06_mind_asking_why.mp4", 0.45, 7.72, 1.18, None, min_out_sec=5.6),
    ClipSpec("07_brain_rewires_special_451ea7eb_1080p.mp4", "07_brain_rewires_special.mp4", 0.45, 7.72, 1.18, None, min_out_sec=5.2),
    ClipSpec("08_ignored_helper_friend_16d122d0_1080p.mp4", "08_ignored_helper_friend.mp4", 0.45, 7.72, 1.18, None, min_out_sec=6.0),
    ClipSpec("09_big_favor_fail_trap_0536fd1e_1080p.mp4", "09_big_favor_fail_trap.mp4", 0.45, 7.72, 1.22, None, min_out_sec=5.0),
    ClipSpec("10_small_advice_key_2db3525b_1080p.mp4", "10_small_advice_key.mp4", 0.45, 7.72, 1.15, None, min_out_sec=4.6),
    ClipSpec("11_gave_too_much_loop_cc914a03_1080p.mp4", "11_gave_too_much_loop.mp4", 0.45, 7.72, 1.20, None, min_out_sec=4.8),
]


def patch_corner_star(frame: np.ndarray, box: tuple[int, int, int, int]) -> np.ndarray:
    x0, y0, x1, y1 = box
    bh, bw = y1 - y0, x1 - x0
    out = frame.copy()

    top_strip = np.median(out[max(0, y0 - 6) : y0, x0:x1], axis=0, keepdims=True)
    bot_strip = np.median(out[y1 : min(H, y1 + 6), x0:x1], axis=0, keepdims=True)
    left_strip = np.median(out[y0:y1, max(0, x0 - 6) : x0], axis=1, keepdims=True)
    right_strip = np.median(out[y0:y1, x1 : min(W, x1 + 6)], axis=1, keepdims=True)

    ty = np.linspace(0.0, 1.0, bh, dtype=np.float32)[:, None, None]
    tx = np.linspace(0.0, 1.0, bw, dtype=np.float32)[None, :, None]
    base = 0.5 * ((1.0 - ty) * top_strip + ty * bot_strip + (1.0 - tx) * left_strip + tx * right_strip)

    src_y0 = max(0, y0 - bh - 12)
    tex_ref = out[src_y0 : src_y0 + bh, x0:x1].astype(np.float32)
    if tex_ref.shape[:2] == (bh, bw):
        tex_hp = tex_ref - np.median(tex_ref, axis=(0, 1), keepdims=True)
        base = np.clip(base + tex_hp * 0.45, 0, 255)

    wy = np.clip(3.2 * np.maximum(0.0, np.sin(np.linspace(0.0, np.pi, bh, dtype=np.float32))), 0.0, 1.0)
    wx = np.clip(3.2 * np.maximum(0.0, np.sin(np.linspace(0.0, np.pi, bw, dtype=np.float32))), 0.0, 1.0)
    mask = (wy[:, None] * wx[None, :])[:, :, None]

    orig = out[y0:y1, x0:x1].astype(np.float32)
    out[y0:y1, x0:x1] = np.clip(orig * (1.0 - mask) + base * mask, 0, 255).astype(np.uint8)
    return out


def decode_raw_frames(src_path: Path) -> list[np.ndarray]:
    with av.open(str(src_path)) as container:
        return [frame.to_ndarray(format="rgb24") for frame in container.decode(video=0)]


def clean_and_crop_frame(frame: np.ndarray, star_box: tuple[int, int, int, int] | None) -> np.ndarray:
    cleaned = patch_corner_star(frame, star_box) if star_box else frame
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

    src_times: list[float] = []
    t = spec.start_sec
    dt_base = 1.0 / OUT_FPS
    while t < spec.end_sec:
        src_times.append(t)
        t += dt_base * spec.speed

    min_frames = int(round(spec.min_out_sec * OUT_FPS))
    if len(src_times) < min_frames and len(src_times) > 20:
        needed = min_frames - len(src_times)
        src_times.extend(list(reversed(src_times[:-1]))[:needed])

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
    for stale in (ROOT / ".remotion-tmp" / "rv-check", ROOT / ".remotion-tmp" / "p1.wav", ROOT / ".remotion-tmp" / "p2.wav"):
        if stale.is_dir():
            shutil.rmtree(stale, ignore_errors=True)
        elif stale.is_file():
            stale.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
