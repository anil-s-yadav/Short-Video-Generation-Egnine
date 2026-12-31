#!/usr/bin/env python3
"""
Universal Multi-PC Parallel Clip Preprocessor (`30fps` default, hardware-accelerated).

Automatically detects the host machine's best available encoder (`h264_nvenc` -> `h264_qsv` ->
`h264_amf` -> `h264_videotoolbox` -> `libx264`) and full system FFmpeg filters, then crops
watermark zones, trims slow Flow/Veo ramp-ups, bakes retention speed multipliers, and encodes
clean 1080x1920 MP4s into `public/<slug>/clips/` in parallel across safe CPU workers.

Usage:
  python scripts/prepare_clips.py <slug> [--fps=30] [--speed=1.15] [--crop=veo|none] [--workers=auto] [--force]
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import os
import platform
import re
import shutil
import subprocess
from dataclasses import dataclass
from fractions import Fraction
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
W, H = 1080, 1920


def find_full_ffmpeg() -> tuple[str | None, str]:
    """Return (ffmpeg_path, ffprobe_path) preferring a full system FFmpeg with video filters."""
    ext = ".exe" if platform.system() == "Windows" else ""
    candidates: list[str] = []

    env_ff = os.environ.get("FFMPEG_PATH")
    if env_ff and Path(env_ff).exists():
        candidates.append(env_ff)

    which_ff = shutil.which("ffmpeg")
    if which_ff:
        candidates.append(which_ff)

    if platform.system() == "Windows":
        local_app = Path(os.environ.get("LOCALAPPDATA", Path.home() / "AppData" / "Local"))
        winget_dir = local_app / "Microsoft" / "WinGet" / "Packages"
        if winget_dir.exists():
            for p in winget_dir.rglob("ffmpeg.exe"):
                candidates.append(str(p))
        for p in (
            Path("C:/ProgramData/chocolatey/bin/ffmpeg.exe"),
            Path("C:/ffmpeg/bin/ffmpeg.exe"),
            Path.home() / "scoop" / "apps" / "ffmpeg" / "current" / "bin" / "ffmpeg.exe",
            local_app / "Microsoft" / "WinGet" / "Links" / "ffmpeg.exe",
        ):
            if p.exists():
                candidates.append(str(p))
    else:
        for p in ("/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"):
            if Path(p).exists():
                candidates.append(p)

    try:
        import imageio_ffmpeg  # type: ignore

        candidates.append(imageio_ffmpeg.get_ffmpeg_exe())
    except Exception:
        pass

    # Deduplicate preserving priority
    seen: set[str] = set()
    ordered: list[str] = []
    for c in candidates:
        if c not in seen and Path(c).exists():
            seen.add(c)
            ordered.append(c)

    remotion_probe = None
    remotion_dir = ROOT / "node_modules" / "@remotion"
    if remotion_dir.exists():
        for entry in remotion_dir.iterdir():
            if entry.is_dir() and entry.name.startswith("compositor-"):
                cand_probe = entry / f"ffprobe{ext}"
                if cand_probe.exists():
                    remotion_probe = str(cand_probe)
                    break

    for bin_path in ordered:
        try:
            res = subprocess.run(
                [bin_path, "-hide_banner", "-filters"],
                capture_output=True,
                text=True,
                timeout=4,
            )
            txt = (res.stdout or "") + "\n" + (res.stderr or "")
            if "scale" in txt and "crop" in txt and "silenceremove" in txt:
                sib_probe = Path(bin_path).with_name(f"ffprobe{ext}")
                ffprobe = str(sib_probe) if sib_probe.exists() else (remotion_probe or f"ffprobe{ext}")
                return bin_path, ffprobe
        except Exception:
            pass

    return None, (remotion_probe or f"ffprobe{ext}")


def detect_encoder(ffmpeg_bin: str | None) -> tuple[str, list[str], bool]:
    """Probe the best working H.264 encoder for FFmpeg or PyAV fallback."""
    sys_name = platform.system()
    order = (
        ["h264_videotoolbox", "libx264"]
        if sys_name == "Darwin"
        else ["h264_nvenc", "h264_qsv", "h264_amf", "libx264"]
    )

    if ffmpeg_bin:
        for enc in order:
            if enc == "libx264":
                return "libx264", ["-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-pix_fmt", "yuv420p"], True
            pix = "nv12" if enc == "h264_qsv" else "yuv420p"
            test = subprocess.run(
                [
                    ffmpeg_bin,
                    "-v",
                    "error",
                    "-f",
                    "lavfi",
                    "-i",
                    "color=c=black:s=256x256:r=30:d=0.05",
                    "-pix_fmt",
                    pix,
                    "-c:v",
                    enc,
                    "-f",
                    "null",
                    "-",
                ],
                capture_output=True,
                timeout=6,
            )
            if test.returncode == 0:
                if enc == "h264_nvenc":
                    return enc, ["-c:v", "h264_nvenc", "-preset", "p4", "-cq", "23", "-pix_fmt", "yuv420p"], True
                if enc == "h264_qsv":
                    return enc, ["-c:v", "h264_qsv", "-preset", "faster", "-global_quality", "24", "-pix_fmt", "nv12"], True
                if enc == "h264_amf":
                    return enc, ["-c:v", "h264_amf", "-usage", "transcoding", "-quality", "speed", "-rc", "cqp", "-qp_i", "23", "-qp_p", "23", "-pix_fmt", "yuv420p"], True
                if enc == "h264_videotoolbox":
                    return enc, ["-c:v", "h264_videotoolbox", "-q:v", "60", "-pix_fmt", "yuv420p"], True

    return "libx264", [], False


def probe_video_info(ffprobe_bin: str, src: Path) -> tuple[int, int, float, float]:
    out = subprocess.check_output(
        [
            ffprobe_bin,
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=width,height,r_frame_rate:format=duration",
            "-of",
            "json",
            str(src),
        ],
        text=True,
    )
    info = json.loads(out)
    st = info["streams"][0]
    w = int(st.get("width", W))
    h = int(st.get("height", H))
    num, den = (int(x) for x in str(st.get("r_frame_rate", "24/1")).split("/"))
    src_fps = num / max(1, den)
    dur = float(info.get("format", {}).get("duration", 8.0))
    return w, h, src_fps, dur


def safe_workers(user_workers: str) -> int:
    if user_workers != "auto":
        return max(1, int(user_workers))
    logical = os.cpu_count() or 4
    hw_cache = ROOT / ".remotion-tmp" / "hw-profile.json"
    if hw_cache.exists():
        try:
            data = json.loads(hw_cache.read_text(encoding="utf-8"))
            if isinstance(data.get("clipWorkers"), int) and data["clipWorkers"] > 0:
                return data["clipWorkers"]
        except Exception:
            pass
    return max(2, min(6, max(1, logical // 2)))


@dataclass(frozen=True)
class ClipJob:
    src: Path
    dst: Path
    fps: int
    speed: float
    trim_start: float
    trim_end: float
    crop_mode: str
    min_out_sec: float
    star_box: tuple[int, int, int, int] | None


IMAGE_EXTS = {".png", ".jpg", ".jpeg", ".webp"}


def is_image_path(p: Path) -> bool:
    return p.suffix.lower() in IMAGE_EXTS


def normalize_clip_out_name(raw_name: str, src_path: Path | None = None) -> str:
    """Turn '01_hook_reverse_pull_3c4366a5_1080p.mp4' -> '01_hook_reverse_pull.mp4' (or '.png' for stills)."""
    stem = Path(raw_name).stem
    stem = re.sub(r"_[0-9a-f]{6,10}(?:_1080p)?$", "", stem, flags=re.IGNORECASE)
    stem = re.sub(r"_1080p$", "", stem, flags=re.IGNORECASE)
    stem = re.sub(r"\s*\(\d+\)$", "", stem)
    stem = re.sub(r"[^a-zA-Z0-9_-]+", "_", stem).strip("_")
    out_ext = ".png" if (src_path and is_image_path(src_path)) else ".mp4"
    return f"{stem}{out_ext}"


def load_jobs(args: argparse.Namespace) -> list[ClipJob]:
    slug = args.slug
    raw_dir = Path(args.raw_dir) if args.raw_dir else (ROOT / "raw-assets" / slug)
    pub_clips = Path(args.out_dir) if args.out_dir else (ROOT / "public" / slug / "clips")
    pub_clips.mkdir(parents=True, exist_ok=True)

    # Check raw-assets/<slug>/ (or fallback raw-assets/<slug>/clips/) for videos + still images
    allowed_exts = {".mp4"} | IMAGE_EXTS
    src_candidates: list[Path] = []
    for folder in (raw_dir, raw_dir / "clips"):
        if folder.exists():
            src_candidates.extend(
                sorted(
                    p
                    for p in folder.iterdir()
                    if p.is_file()
                    and p.suffix.lower() in allowed_exts
                    and not p.name.startswith("_")
                    and ".tmp" not in p.name
                )
            )
            if src_candidates:
                break

    if not src_candidates:
        raise FileNotFoundError(f"No raw .mp4 clips or image stills found under {raw_dir}")

    timeline_path = Path(args.timeline) if args.timeline else (ROOT / "src" / "data" / f"{slug.replace('-', '_')}_timeline.json")
    scene_overrides: list[dict[str, Any]] = []
    if timeline_path.exists():
        try:
            tl = json.loads(timeline_path.read_text(encoding="utf-8"))
            scene_overrides = tl.get("scenes", []) if isinstance(tl.get("scenes"), list) else []
        except Exception:
            scene_overrides = []

    jobs: list[ClipJob] = []
    seen_out_names: set[str] = set()
    for idx, src_path in enumerate(src_candidates):
        ov = scene_overrides[idx] if idx < len(scene_overrides) else {}
        clip_rel = ov.get("clip")
        out_name = Path(clip_rel).name if clip_rel else normalize_clip_out_name(src_path.name, src_path)
        if out_name in seen_out_names and re.search(r"\(\d+\)$", src_path.stem):
            continue
        seen_out_names.add(out_name)
        dst_path = pub_clips / out_name

        dur_sec = float(ov.get("durationFrames", 0)) / max(1, args.fps) if ov.get("durationFrames") else 0.0
        min_out_sec = float(ov.get("minOutSec", dur_sec + 0.15 if dur_sec > 0 else 0.0))
        star_raw = ov.get("starBox")
        star_box = tuple(star_raw) if isinstance(star_raw, list) and len(star_raw) == 4 else None

        default_crop = args.still_crop if is_image_path(src_path) else args.crop
        jobs.append(
            ClipJob(
                src=src_path,
                dst=dst_path,
                fps=args.fps,
                speed=float(ov.get("speed", args.speed)),
                trim_start=float(ov.get("trimStart", args.trim_start)),
                trim_end=float(ov.get("trimEnd", args.trim_end)),
                crop_mode=str(ov.get("crop", default_crop)),
                min_out_sec=min_out_sec,
                star_box=star_box,  # type: ignore[arg-type]
            )
        )
    return jobs


def compute_crop_box(crop_mode: str, w: int, h: int) -> tuple[int, int, int, int] | None:
    if crop_mode == "veo":
        if w == 1080 and h == 1920:
            return (1016, 1806, 32, 22)
        if w == 720 and h == 1280:
            return (676, 1202, 22, 14)
        cw = (int(round(w * 0.94)) // 2) * 2
        ch = (int(round(h * 0.94)) // 2) * 2
        return (cw, ch, (w - cw) // 2, int(round(h * 0.011)))
    elif crop_mode == "clean-star":
        if w == 1080 and h == 1920:
            return (900, 1600, 90, 15)
        if w == 720 and h == 1280:
            return (600, 1066, 60, 10)
        cw = (int(round(w * 0.8333)) // 2) * 2
        ch = (int(round(h * 0.8333)) // 2) * 2
        return (cw, ch, (w - cw) // 2, int(round(h * 0.008)))
    elif ":" in crop_mode:
        vals = [int(v) for v in crop_mode.split(":")]
        if len(vals) == 4:
            return (vals[0], vals[1], vals[2], vals[3])
    return None


def crop_filter_for_mode(crop_mode: str, w: int, h: int) -> str | None:
    box = compute_crop_box(crop_mode, w, h)
    if box:
        cw, ch, x, y = box
        return f"crop={cw}:{ch}:{x}:{y}"
    return f"crop={crop_mode}" if ":" in crop_mode else None


def process_one_image_pil(job: ClipJob, force: bool) -> str:
    if not force and job.dst.exists() and job.dst.stat().st_size > 20_000:
        return f"[SKIP] {job.dst.name}"

    from PIL import Image

    im = Image.open(job.src).convert("RGB")
    w, h = im.size
    box = compute_crop_box(job.crop_mode, w, h)
    if box:
        cw, ch, x, y = box
        im = im.crop((x, y, x + cw, y + ch))
    if im.size != (W, H):
        im = im.resize((W, H), Image.Resampling.LANCZOS)
    tmp = job.dst.with_suffix(".tmp.png")
    im.save(tmp, format="PNG", optimize=True)
    os.replace(tmp, job.dst)
    size_mb = job.dst.stat().st_size / (1024 * 1024)
    return f"[READY STILL] {job.dst.name} ({size_mb:.1f} MB)"


def build_ffmpeg_filter(job: ClipJob, w: int, h: int, dur: float) -> str:
    end_sec = max(job.trim_start + 1.0, dur - job.trim_end)
    parts: list[str] = [
        f"trim=start={job.trim_start:.3f}:end={end_sec:.3f}",
        f"setpts=(PTS-STARTPTS)/{job.speed:.4f}",
    ]

    if job.star_box:
        x0, y0, x1, y1 = job.star_box
        parts.append(f"delogo=x={x0}:y={y0}:w={max(8, x1 - x0)}:h={max(8, y1 - y0)}")

    cf = crop_filter_for_mode(job.crop_mode, w, h)
    if cf:
        parts.append(cf)

    parts.append(f"scale={W}:{H}:flags=lanczos")
    parts.append(f"fps={job.fps}")
    return ",".join(parts)


def process_one_ffmpeg(job: ClipJob, ffmpeg_bin: str, ffprobe_bin: str, enc_args: list[str], force: bool) -> str:
    if is_image_path(job.src):
        return process_one_image_pil(job, force)
    if not force and job.dst.exists() and job.dst.stat().st_size > 100_000:
        return f"[SKIP] {job.dst.name}"

    w, h, src_fps, raw_dur = probe_video_info(ffprobe_bin, job.src)
    vf = build_ffmpeg_filter(job, w, h, raw_dur)
    tmp = job.dst.with_suffix(".tmp.mp4")
    tmp.unlink(missing_ok=True)

    trimmed_out_sec = max(0.5, (raw_dur - job.trim_start - job.trim_end) / job.speed)
    if job.min_out_sec > trimmed_out_sec + 0.1:
        end_sec = max(job.trim_start + 1.0, raw_dur - job.trim_end)
        seg_frames = max(16, int(round((end_sec - job.trim_start) * src_fps)) + 2)
        delogo = (
            f"delogo=x={job.star_box[0]}:y={job.star_box[1]}:w={max(8, job.star_box[2] - job.star_box[0])}:h={max(8, job.star_box[3] - job.star_box[1])},"
            if job.star_box
            else ""
        )
        cf = crop_filter_for_mode(job.crop_mode, w, h)
        crop = f"{cf}," if cf else ""
        vf = (
            f"trim=start={job.trim_start:.3f}:end={end_sec:.3f},setpts=PTS-STARTPTS,"
            + delogo
            + crop
            + f"scale={W}:{H}:flags=lanczos,loop=loop=1:size={seg_frames}:start=0,"
            + f"setpts=(N/({src_fps:.4f}*{job.speed:.4f})/TB),"
            + f"fps={job.fps},trim=duration={job.min_out_sec:.3f}"
        )

    cmd = [
        ffmpeg_bin,
        "-y",
        "-v",
        "error",
        "-i",
        str(job.src),
        "-vf",
        vf,
        "-an",
        *enc_args,
        "-g",
        str(max(12, job.fps // 2)),
        "-bf",
        "0",
        "-movflags",
        "+faststart",
        str(tmp),
    ]
    subprocess.run(cmd, check=True)
    os.replace(tmp, job.dst)
    size_mb = job.dst.stat().st_size / (1024 * 1024)
    return f"[READY] {job.dst.name} ({size_mb:.1f} MB)"


def process_one_pyav_worker(payload: tuple[ClipJob, int, bool]) -> str:
    """Fallback parallel PyAV encoder when full system FFmpeg is absent on a fresh PC."""
    job, force_qsv, force = payload
    if is_image_path(job.src):
        return process_one_image_pil(job, force)
    if not force and job.dst.exists() and job.dst.stat().st_size > 100_000:
        return f"[SKIP] {job.dst.name}"

    import av
    import numpy as np
    from PIL import Image

    with av.open(str(job.src)) as container:
        src_frames = [fr.to_ndarray(format="rgb24") for fr in container.decode(video=0)]
    n_src = len(src_frames)
    if n_src == 0:
        raise RuntimeError(f"Empty video: {job.src}")

    src_fps = 24.0
    end_sec = max(job.trim_start + 1.0, (n_src / src_fps) - job.trim_end)
    times: list[float] = []
    t = job.trim_start
    dt = 1.0 / job.fps
    while t < end_sec:
        times.append(t)
        t += dt * job.speed

    min_frames = int(round(job.min_out_sec * job.fps))
    if len(times) < min_frames and len(times) > 10:
        needed = min_frames - len(times)
        times.extend(list(reversed(times[:-1]))[:needed])

    idx_seq = [min(n_src - 1, max(0, int(round(st * src_fps)))) for st in times]
    use_qsv = force_qsv == 1
    target_pix = "nv12" if use_qsv else "yuv420p"

    cache: dict[int, Any] = {}
    for idx in set(idx_seq):
        arr = src_frames[idx]
        if job.crop_mode == "veo" and arr.shape[0] == 1920 and arr.shape[1] == 1080:
            arr = arr[22 : 22 + 1806, 32 : 32 + 1016]
        if arr.shape[0] != H or arr.shape[1] != W:
            arr = np.asarray(Image.fromarray(arr, mode="RGB").resize((W, H), Image.Resampling.BILINEAR), dtype=np.uint8)
        cache[idx] = av.VideoFrame.from_ndarray(arr, format="rgb24").reformat(format=target_pix)

    tmp = job.dst.with_suffix(".tmp.mp4")
    tmp.unlink(missing_ok=True)
    with av.open(str(tmp), mode="w", options={"movflags": "faststart"}) as out_c:
        codec = "h264_qsv" if use_qsv else "libx264"
        stream = out_c.add_stream(codec, rate=Fraction(job.fps, 1))
        stream.width = W
        stream.height = H
        stream.pix_fmt = target_pix
        stream.time_base = Fraction(1, job.fps)
        stream.options = (
            {"preset": "faster", "global_quality": "24", "g": str(job.fps), "bf": "0"}
            if use_qsv
            else {"crf": "22", "preset": "veryfast", "threads": "2", "g": str(job.fps), "bf": "0"}
        )
        for pts, idx in enumerate(idx_seq):
            vf = cache[idx]
            vf.pts = pts
            for pkt in stream.encode(vf):
                out_c.mux(pkt)
        for pkt in stream.encode(None):
            out_c.mux(pkt)

    os.replace(tmp, job.dst)
    size_mb = job.dst.stat().st_size / (1024 * 1024)
    return f"[READY] {job.dst.name} ({size_mb:.1f} MB, PyAV-{codec})"


def main() -> None:
    parser = argparse.ArgumentParser(description="Universal multi-PC parallel clip preprocessor")
    parser.add_argument("slug", help="Episode slug under raw-assets/<slug>/")
    parser.add_argument("--fps", type=int, default=30, help="Target output FPS (default 30)")
    parser.add_argument("--speed", type=float, default=1.15, help="Default retention playback multiplier")
    parser.add_argument("--trim-start", type=float, default=0.45, help="Trim initial slow AI ramp-up sec")
    parser.add_argument("--trim-end", type=float, default=0.25, help="Trim trailing pad sec")
    parser.add_argument("--crop", default="veo", help="Video crop mode: veo | clean-star | none | W:H:X:Y")
    parser.add_argument("--still-crop", default="clean-star", help="Still image crop mode (default clean-star)")
    parser.add_argument("--timeline", default=None, help="Optional timeline JSON with per-clip overrides")
    parser.add_argument("--raw-dir", default=None, help="Override raw input directory")
    parser.add_argument("--out-dir", default=None, help="Override prepared clip output directory")
    parser.add_argument("--workers", default="auto", help="Parallel worker count or 'auto'")
    parser.add_argument("--force", action="store_true", help="Re-encode existing output clips")
    args = parser.parse_args()

    jobs = load_jobs(args)
    workers = min(len(jobs), safe_workers(args.workers))
    ffmpeg_bin, ffprobe_bin = find_full_ffmpeg()
    enc_name, enc_args, has_full_ffmpeg = detect_encoder(ffmpeg_bin)

    print(
        f"[CLIPS] Preparing {len(jobs)} clips -> {args.fps}fps | workers={workers} | "
        f"ffmpeg={'full' if has_full_ffmpeg else 'pyav-fallback'} | encoder={enc_name}",
        flush=True,
    )

    if has_full_ffmpeg and ffmpeg_bin:
        with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as pool:
            futs = [pool.submit(process_one_ffmpeg, j, ffmpeg_bin, ffprobe_bin, enc_args, args.force) for j in jobs]
            for fut in concurrent.futures.as_completed(futs):
                print(" ", fut.result(), flush=True)
    else:
        # Check PyAV QSV availability once before spawning process pool
        qsv_ok = 0
        try:
            import av
            import numpy as np

            tmp_test = ROOT / ".remotion-tmp" / "_pyav_qsv.mp4"
            tmp_test.parent.mkdir(parents=True, exist_ok=True)
            with av.open(str(tmp_test), "w") as tc:
                st = tc.add_stream("h264_qsv", rate=Fraction(30, 1))
                st.width = 256
                st.height = 256
                st.pix_fmt = "nv12"
                fr = av.VideoFrame.from_ndarray(np.zeros((256, 256, 3), dtype=np.uint8), "rgb24").reformat(format="nv12")
                for p in st.encode(fr):
                    tc.mux(p)
            tmp_test.unlink(missing_ok=True)
            qsv_ok = 1
        except Exception:
            qsv_ok = 0

        with concurrent.futures.ProcessPoolExecutor(max_workers=workers) as pool:
            for msg in pool.map(process_one_pyav_worker, [(j, qsv_ok, args.force) for j in jobs]):
                print(" ", msg, flush=True)


if __name__ == "__main__":
    main()
