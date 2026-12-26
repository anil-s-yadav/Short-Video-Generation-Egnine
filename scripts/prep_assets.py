#!/usr/bin/env python3
"""
Asset Prep Pipeline for 2.5D Living Diorama Shorts.

Scans `public/<video-name>/`, validates required assets from `timeline.json` (if present),
strips `#00FF00` green-screen backgrounds from `prop_*_raw.png` -> `prop_*.png` using HSV
chroma detection + green spill suppression + 1px edge feathering, trims transparent
margins (using union bounding boxes for locked state-swap pairs so Layer C crossfades
stay pixel-aligned), enforces plate resolution minimums, and writes
`public/<video-name>/asset_manifest.json`.

Usage:
  python scripts/prep_assets.py <video-name> [--min-plate-edge 720] [--no-trim-pairs]
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent

PAIR_SUFFIX_RE = re.compile(
    r"^(?P<base>.+?)_(?:before|after|off|on|open|closed|clean|dirty|cold|hot|dry|wet|idle|active|a|b)$",
    flags=re.IGNORECASE,
)


def require_imaging_deps() -> tuple[Any, Any]:
    missing: list[str] = []
    try:
        import numpy as np  # type: ignore
    except ImportError:
        np = None
        missing.append("numpy")
    try:
        from PIL import Image  # type: ignore
    except ImportError:
        Image = None
        missing.append("pillow")

    if missing:
        pkgs = " ".join(missing)
        print(
            f"[ERROR] Missing Python imaging dependency ({pkgs}). Install with:\n  pip install {pkgs}",
            file=sys.stderr,
        )
        sys.exit(1)
    return np, Image


def remove_green_screen_hsv(im: Any, np: Any, Image: Any) -> Any:
    """
    Strip solid #00FF00 chroma backdrop with HSV smooth matte, edge green-spill
    suppression, and subtle 1px alpha feathering.
    """
    rgba = im.convert("RGBA")
    arr = np.asarray(rgba, dtype=np.float32) / 255.0
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]

    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    delta = cmax - cmin

    # Hue in [0, 360)
    hue = np.zeros_like(cmax)
    nz = delta > 1e-6
    mask_r = nz & (cmax == r)
    mask_g = nz & (cmax == g)
    mask_b = nz & (cmax == b)
    hue[mask_r] = (60.0 * ((g[mask_r] - b[mask_r]) / delta[mask_r])) % 360.0
    hue[mask_g] = 60.0 * ((b[mask_g] - r[mask_g]) / delta[mask_g] + 2.0)
    hue[mask_b] = 60.0 * ((r[mask_b] - g[mask_b]) / delta[mask_b] + 4.0)

    sat = np.where(cmax > 1e-6, delta / np.maximum(cmax, 1e-6), 0.0)
    val = cmax

    # Distance from pure green (120 deg)
    hue_dist = np.abs(hue - 120.0)
    is_green_hue = (hue_dist < 42.0) & (sat > 0.24) & (val > 0.16)
    green_dominance = g - np.maximum(r, b)

    # Strong pure chroma core -> alpha 0; soft fringe -> smooth ramp
    alpha = np.ones_like(cmax)
    core_bg = is_green_hue & (hue_dist < 28.0) & (sat > 0.42) & (green_dominance > 0.14)
    alpha[core_bg] = 0.0

    fringe = is_green_hue & ~core_bg & (green_dominance > 0.04)
    if np.any(fringe):
        strength = np.clip((green_dominance[fringe] - 0.04) / 0.16, 0.0, 1.0)
        alpha[fringe] = np.clip(1.0 - strength, 0.0, 1.0)

    # Spill suppression: clamp green channel near non-green max along fringes & bright spill
    spill_mask = (g > np.maximum(r, b)) & (hue_dist < 52.0)
    if np.any(spill_mask):
        max_rb = np.maximum(r[spill_mask], b[spill_mask])
        g[spill_mask] = np.minimum(g[spill_mask], max_rb + 0.025)

    # Subtle 1px box feather ONLY along semi-transparent edge boundary
    a_pad = np.pad(alpha, 1, mode="edge")
    a_blur = (
        a_pad[:-2, :-2] + a_pad[:-2, 1:-1] + a_pad[:-2, 2:]
        + a_pad[1:-1, :-2] + a_pad[1:-1, 1:-1] * 2.0 + a_pad[1:-1, 2:]
        + a_pad[2:, :-2] + a_pad[2:, 1:-1] + a_pad[2:, 2:]
    ) / 10.0
    edge_zone = (alpha > 0.01) & (alpha < 0.99)
    # Also softly feather opaque border pixels touching transparent background
    bg_neighbor = (
        (a_pad[:-2, 1:-1] < 0.05)
        | (a_pad[2:, 1:-1] < 0.05)
        | (a_pad[1:-1, :-2] < 0.05)
        | (a_pad[1:-1, 2:] < 0.05)
    )
    alpha = np.where(edge_zone | bg_neighbor, np.minimum(alpha, a_blur), alpha)

    out = np.stack([r, g, b, alpha], axis=-1)
    out_u8 = np.clip(out * 255.0, 0, 255).astype(np.uint8)
    return Image.fromarray(out_u8, mode="RGBA")


def alpha_bbox(im: Any, np: Any, threshold: int = 8) -> tuple[int, int, int, int]:
    arr = np.asarray(im.convert("RGBA"))
    mask = arr[..., 3] > threshold
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return (0, 0, im.width, im.height)
    pad = 4
    return (
        max(0, int(xs.min()) - pad),
        max(0, int(ys.min()) - pad),
        min(im.width, int(xs.max()) + 1 + pad),
        min(im.height, int(ys.max()) + 1 + pad),
    )


def file_sha1_short(path: Path) -> str:
    h = hashlib.sha1()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:12]


def probe_video_clip(path: Path) -> dict[str, Any]:
    ffprobe = shutil.which("ffprobe")
    if not ffprobe:
        return {"width": 0, "height": 0, "aspectRatio": 0.0, "durationSec": 0.0}
    try:
        out = subprocess.check_output(
            [
                ffprobe,
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=width,height:format=duration",
                "-of",
                "json",
                str(path),
            ],
            text=True,
        )
        data = json.loads(out)
        st = (data.get("streams") or [{}])[0]
        w = int(st.get("width") or 0)
        h = int(st.get("height") or 0)
        dur = float((data.get("format") or {}).get("duration") or 0.0)
        return {
            "width": w,
            "height": h,
            "aspectRatio": round(w / h, 4) if h > 0 else 0.0,
            "durationSec": round(dur, 3),
        }
    except Exception:
        return {"width": 0, "height": 0, "aspectRatio": 0.0, "durationSec": 0.0}


def collect_required_timeline_assets(timeline_path: Path) -> list[str]:
    if not timeline_path.exists():
        return []
    tl = json.loads(timeline_path.read_text(encoding="utf-8-sig"))
    needed: set[str] = set()
    for shot in tl.get("shots", []):
        layers = shot.get("layers") or {}
        bg = layers.get("bg")
        if isinstance(bg, str) and bg.strip():
            needed.add(Path(bg).name)
        for p in layers.get("props") or []:
            if isinstance(p, str) and p.strip():
                needed.add(Path(p).name)
        for c in layers.get("clips") or []:
            if isinstance(c, str) and c.strip():
                needed.add(Path(c).name)
    return sorted(needed)


def has_green_screen_corners(im: Any, np: Any) -> bool:
    """Return True when at least 2 outer corners are bright pure chroma green."""
    arr = np.asarray(im.convert("RGB"), dtype=np.float32) / 255.0
    h, w, _ = arr.shape
    pts = [
        arr[min(8, h - 1), min(8, w - 1)],
        arr[min(8, h - 1), max(0, w - 9)],
        arr[max(0, h - 9), min(8, w - 1)],
        arr[max(0, h - 9), max(0, w - 9)],
    ]
    green_hits = 0
    for r, g, b in pts:
        if g > 0.65 and (g - max(r, b)) > 0.25:
            green_hits += 1
    return green_hits >= 2


def main() -> None:
    parser = argparse.ArgumentParser(description="Chroma-key props, validate timeline assets, and emit asset_manifest.json.")
    parser.add_argument("video_name", help="Folder name under public/<video-name>/")
    parser.add_argument("--min-plate-edge", type=int, default=720, help="Minimum short edge for background plates (default 720)")
    parser.add_argument("--no-trim-pairs", action="store_true", help="Disable trimming completely on matched state-swap pairs")
    args = parser.parse_args()

    np, Image = require_imaging_deps()
    ep_dir = ROOT / "public" / args.video_name
    if not ep_dir.exists():
        print(f"[ERROR] Episode folder not found: {ep_dir}", file=sys.stderr)
        sys.exit(1)

    timeline_path = ep_dir / "timeline.json"
    required = collect_required_timeline_assets(timeline_path)

    # 1. Process raw props (png/jpg/jpeg/webp) -> RGBA cutouts (grouped so Layer C pairs share union bounds)
    raw_prop_re = re.compile(r"^(?P<base>prop_.+?)_raw(?:_[0-9a-f]{6,10})?\.(?:png|jpe?g|webp)$", flags=re.IGNORECASE)
    raw_props = sorted(p for p in ep_dir.iterdir() if p.is_file() and raw_prop_re.match(p.name))
    staged_images: dict[str, tuple[Path, Any, tuple[int, int, int, int]]] = {}
    pair_groups: dict[str, list[str]] = {}

    for raw_path in raw_props:
        m_raw = raw_prop_re.match(raw_path.name)
        assert m_raw is not None
        clean_name = f"{m_raw.group('base')}.png"
        im = Image.open(raw_path)
        if has_green_screen_corners(im, np):
            print(f"[CHROMA] {raw_path.name} -> {clean_name}")
            keyed = remove_green_screen_hsv(im, np, Image)
            box = alpha_bbox(keyed, np)
        else:
            print(f"[PASS]   {raw_path.name} -> {clean_name} (non-chroma surface kept intact)")
            keyed = im.convert("RGBA")
            box = (0, 0, keyed.width, keyed.height)
        staged_images[clean_name] = (ep_dir / clean_name, keyed, box)
        m = PAIR_SUFFIX_RE.match(Path(clean_name).stem)
        if m:
            pair_groups.setdefault(m.group("base"), []).append(clean_name)

    # Apply union bbox to Layer C state-swap pairs so pixel alignment stays locked
    group_union: dict[str, tuple[int, int, int, int]] = {}
    for base, names in pair_groups.items():
        if len(names) < 2:
            continue
        boxes = [staged_images[n][2] for n in names]
        group_union[base] = (
            min(b[0] for b in boxes),
            min(b[1] for b in boxes),
            max(b[2] for b in boxes),
            max(b[3] for b in boxes),
        )

    trim_offsets: dict[str, dict[str, int]] = {}
    for clean_name, (dst_path, keyed, box) in staged_images.items():
        m = PAIR_SUFFIX_RE.match(Path(clean_name).stem)
        base = m.group("base") if m else ""
        if base in group_union:
            if args.no_trim_pairs:
                crop_box = (0, 0, keyed.width, keyed.height)
            else:
                crop_box = group_union[base]
        else:
            crop_box = box
        cropped = keyed.crop(crop_box)
        tmp = dst_path.with_suffix(".tmp.png")
        cropped.save(tmp, format="PNG", optimize=True)
        os.replace(tmp, dst_path)
        trim_offsets[clean_name] = {
            "left": crop_box[0],
            "top": crop_box[1],
            "origWidth": keyed.width,
            "origHeight": keyed.height,
        }

    # 2. Validate every required file declared in timeline.json
    missing: list[str] = []
    for name in required:
        if not (ep_dir / name).exists():
            missing.append(name)
    if missing:
        print("[ERROR] Missing required assets referenced in timeline.json:", file=sys.stderr)
        for m_name in missing:
            print(f"  - {m_name}", file=sys.stderr)
        sys.exit(1)

    # 3. Inspect every ready asset and enforce plate resolution minimums
    assets: dict[str, dict[str, Any]] = {}
    low_res_errors: list[str] = []

    for item in sorted(ep_dir.iterdir()):
        if not item.is_file():
            continue
        name = item.name
        if raw_prop_re.match(name) or name.endswith(".tmp.png") or name == "asset_manifest.json":
            continue
        ext = item.suffix.lower()
        if ext in {".png", ".jpg", ".jpeg", ".webp"}:
            with Image.open(item) as im:
                w, h = im.size
            asset_type = "plate" if name.startswith("bg_") else "prop"
            if asset_type == "plate" and min(w, h) < args.min_plate_edge:
                low_res_errors.append(f"{name}: {w}x{h} (short edge < {args.min_plate_edge}px)")
            entry: dict[str, Any] = {
                "type": asset_type,
                "width": w,
                "height": h,
                "aspectRatio": round(w / h, 4) if h > 0 else 0.0,
                "fileSizeBytes": item.stat().st_size,
                "sha1": file_sha1_short(item),
            }
            if name in trim_offsets:
                entry["trimOffset"] = trim_offsets[name]
            assets[name] = entry
        elif ext in {".mp4", ".mov", ".webm"}:
            info = probe_video_clip(item)
            assets[name] = {
                "type": "clip",
                **info,
                "fileSizeBytes": item.stat().st_size,
                "sha1": file_sha1_short(item),
            }
        elif ext in {".wav", ".mp3", ".m4a", ".aac"}:
            assets[name] = {
                "type": "audio",
                "fileSizeBytes": item.stat().st_size,
                "sha1": file_sha1_short(item),
            }

    if low_res_errors:
        print("[ERROR] Background plate resolution check failed:", file=sys.stderr)
        for err in low_res_errors:
            print(f"  - {err}", file=sys.stderr)
        sys.exit(1)

    manifest = {
        "videoName": args.video_name,
        "requiredChecked": len(required),
        "processedRawProps": len(raw_props),
        "assetCount": len(assets),
        "assets": assets,
    }
    out_manifest = ep_dir / "asset_manifest.json"
    out_manifest.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"[OK] Wrote {out_manifest.relative_to(ROOT)} ({len(assets)} assets, {len(raw_props)} chroma-keyed, {len(required)} timeline refs verified).")


if __name__ == "__main__":
    main()
