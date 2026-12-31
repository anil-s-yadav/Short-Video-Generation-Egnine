#!/usr/bin/env python3
"""
Non-destructive Hindi Voiceover Tightener & Mastering Script for 2.5D Living Diorama Shorts.

Reads `public/<video-name>/voice.wav` (keeps original untouched), detects internal
silences via FFmpeg `silencedetect`, slices & re-stitches speech segments compressing
gaps > `--min-silence` down to `--max-gap` with 15ms micro-crossfades (preserving Hindi
opening consonants), optionally splits into two halves (`--split-sec`) for per-half
`atempo` + conditional Part 2 high-shelf brightness matching, applies gentle high-pass
filtering and 2-pass `loudnorm` (or `-1.0 dB` peak normalize), and exports
`public/<video-name>/voice_tight.wav` at 48kHz (default).

Usage:
  python scripts/tighten_voice.py <video-name> [--atempo 1.03] [--silence-db -38] [--max-gap 0.14]
  python scripts/tighten_voice.py cooker-safety-plug --split-sec 51.785 --atempo 1.02 --atempo-part2 1.07 --allow-fast --min-silence 0.22 --max-gap 0.13 --split-gap 0.22 --highpass-hz 80 --part2-highshelf-db 1.5 --loudnorm-lufs -15
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def find_ffmpeg_and_ffprobe() -> tuple[str, str]:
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
        candidates.extend(
            [
                str(local_app / "Microsoft" / "WinGet" / "Links" / "ffmpeg.exe"),
                "C:/ProgramData/chocolatey/bin/ffmpeg.exe",
                "C:/ffmpeg/bin/ffmpeg.exe",
                str(Path.home() / "scoop" / "apps" / "ffmpeg" / "current" / "bin" / "ffmpeg.exe"),
            ]
        )
        winget_dir = local_app / "Microsoft" / "WinGet" / "Packages"
        if winget_dir.exists():
            for p in winget_dir.rglob("ffmpeg.exe"):
                candidates.append(str(p))
    else:
        candidates.extend(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", "/usr/bin/ffmpeg"])

    seen: set[str] = set()
    for bin_path in candidates:
        if not bin_path or bin_path in seen or not Path(bin_path).exists():
            continue
        seen.add(bin_path)
        try:
            res = subprocess.run([bin_path, "-hide_banner", "-filters"], capture_output=True, text=True, timeout=5)
            txt = (res.stdout or "") + (res.stderr or "")
            if "silencedetect" in txt and "atempo" in txt:
                sib_probe = Path(bin_path).with_name(f"ffprobe{ext}")
                ffprobe = str(sib_probe) if sib_probe.exists() else (shutil.which("ffprobe") or f"ffprobe{ext}")
                return bin_path, ffprobe
        except Exception:
            continue

    raise RuntimeError(
        "Full system FFmpeg with silencedetect/atempo not found. Install FFmpeg (e.g. `winget install Gyan.FFmpeg`)."
    )


def ffprobe_duration(ffprobe_bin: str, media_path: Path) -> float:
    out = subprocess.check_output(
        [
            ffprobe_bin,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(media_path),
        ],
        text=True,
    ).strip()
    return float(out)


def detect_silences(
    ffmpeg_bin: str, src: Path, silence_db: float, min_silence: float
) -> list[tuple[float, float]]:
    res = subprocess.run(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i",
            str(src),
            "-af",
            f"silencedetect=noise={silence_db}dB:d={min_silence:.3f}",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    log = (res.stderr or "") + "\n" + (res.stdout or "")
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start:\s*([0-9.]+)", log)]
    ends = [float(m.group(1)) for m in re.finditer(r"silence_end:\s*([0-9.]+)", log)]
    pairs: list[tuple[float, float]] = []
    for idx, s in enumerate(starts):
        if idx < len(ends) and ends[idx] > s:
            pairs.append((s, ends[idx]))
    return pairs


def measure_max_volume_db(ffmpeg_bin: str, src: Path) -> float:
    res = subprocess.run(
        [ffmpeg_bin, "-hide_banner", "-i", str(src), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=False,
    )
    log = (res.stderr or "") + "\n" + (res.stdout or "")
    m = re.search(r"max_volume:\s*(-?[0-9.]+)\s*dB", log)
    return float(m.group(1)) if m else -1.0


def build_keep_ranges_in_span(
    span_start: float,
    span_end: float,
    silences: list[tuple[float, float]],
    min_silence: float,
    max_gap: float,
    trim_lead: bool = True,
    trim_tail: bool = True,
) -> tuple[list[tuple[float, float]], int]:
    """Build speech keep segments within [span_start, span_end] compressing >min_silence gaps to max_gap."""
    keep_pad = max(0.02, max_gap * 0.5)
    cursor = span_start
    ranges: list[tuple[float, float]] = []
    clamped = 0

    for s, e in silences:
        if e <= span_start or s >= span_end:
            continue
        cs = max(span_start, s)
        ce = min(span_end, e)
        if ce - cs <= min_silence:
            continue
        if cs <= span_start + 0.02:
            if trim_lead:
                cursor = max(span_start, ce - min(0.04, keep_pad))
                clamped += 1
            continue
        if ce >= span_end - 0.02:
            if trim_tail:
                end_pt = min(span_end, cs + min(0.06, keep_pad))
                if end_pt > cursor:
                    ranges.append((cursor, end_pt))
                cursor = span_end
                clamped += 1
            continue
        seg_end = min(span_end, cs + keep_pad)
        next_start = max(seg_end, ce - keep_pad)
        if seg_end > cursor:
            ranges.append((cursor, seg_end))
        cursor = next_start
        clamped += 1

    if cursor < span_end:
        ranges.append((cursor, span_end))

    return (ranges if ranges else [(span_start, span_end)]), clamped


def decode_pcm_f32(ffmpeg_bin: str, src_wav: Path, sample_rate: int):
    import numpy as np

    raw = subprocess.check_output(
        [
            ffmpeg_bin,
            "-v",
            "error",
            "-i",
            str(src_wav),
            "-f",
            "f32le",
            "-ac",
            "1",
            "-ar",
            str(sample_rate),
            "-",
        ]
    )
    return np.frombuffer(raw, dtype=np.float32).copy()


def write_wav_s16(path: Path, pcm, sample_rate: int) -> None:
    import numpy as np

    pcm16 = np.clip(pcm * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm16.tobytes())


def stitch_ranges_to_pcm(pcm, sample_rate: int, ranges: list[tuple[float, float]], crossfade_ms: float):
    import numpy as np

    n_samples = len(pcm)
    xf = max(1, int(round((crossfade_ms / 1000.0) * sample_rate)))
    chunks: list[np.ndarray] = []

    for s_sec, e_sec in ranges:
        i0 = max(0, min(n_samples, int(round(s_sec * sample_rate))))
        i1 = max(i0, min(n_samples, int(round(e_sec * sample_rate))))
        if i1 <= i0:
            continue
        seg = pcm[i0:i1].copy()
        if not chunks:
            chunks.append(seg)
            continue

        prev = chunks[-1]
        ov = min(xf, len(prev) // 4, len(seg) // 4)
        if ov >= 2:
            fade_out = np.linspace(1.0, 0.0, ov, dtype=np.float32)
            fade_in = np.linspace(0.0, 1.0, ov, dtype=np.float32)
            blended = prev[-ov:] * fade_out + seg[:ov] * fade_in
            chunks[-1] = prev[:-ov]
            chunks.append(blended)
            chunks.append(seg[ov:])
        else:
            chunks.append(seg)

    return np.concatenate(chunks) if chunks else pcm


def apply_segment_filters(
    ffmpeg_bin: str,
    in_wav: Path,
    out_wav: Path,
    sample_rate: int,
    atempo: float,
    highpass_hz: float,
    highshelf_db: float,
) -> None:
    filters: list[str] = []
    if highpass_hz > 0:
        filters.append(f"highpass=f={highpass_hz:.1f}")
    if abs(highshelf_db) > 0.05:
        filters.append(f"treble=g={highshelf_db:.2f}:f=3500:width_type=q:width=0.7")
    if abs(atempo - 1.0) > 1e-4:
        filters.append(f"atempo={atempo:.4f}")
    af = ",".join(filters) if filters else "anull"
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-v",
            "error",
            "-i",
            str(in_wav),
            "-af",
            af,
            "-ar",
            str(sample_rate),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )


def loudnorm_two_pass(
    ffmpeg_bin: str,
    in_wav: Path,
    out_wav: Path,
    sample_rate: int,
    target_i: float,
    target_tp: float = -1.05,
    target_lra: float = 7.0,
) -> dict[str, str]:
    p1 = subprocess.run(
        [
            ffmpeg_bin,
            "-hide_banner",
            "-i",
            str(in_wav),
            "-af",
            f"loudnorm=I={target_i:.2f}:TP={target_tp:.2f}:LRA={target_lra:.2f}:print_format=json",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    txt = (p1.stderr or "") + "\n" + (p1.stdout or "")
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", txt, flags=re.DOTALL)
    if not m:
        raise RuntimeError("Failed to parse FFmpeg loudnorm JSON output.")
    stats = json.loads(m.group(0))

    af = (
        f"loudnorm=I={target_i:.2f}:TP={target_tp:.2f}:LRA={target_lra:.2f}"
        f":measured_I={stats['input_i']}"
        f":measured_TP={stats['input_tp']}"
        f":measured_LRA={stats['input_lra']}"
        f":measured_thresh={stats['input_thresh']}"
        f":offset={stats['target_offset']}"
        f":linear=true"
    )
    subprocess.run(
        [
            ffmpeg_bin,
            "-y",
            "-v",
            "error",
            "-i",
            str(in_wav),
            "-af",
            af,
            "-ar",
            str(sample_rate),
            "-ac",
            "1",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )
    return stats


def main() -> None:
    parser = argparse.ArgumentParser(description="Tighten & master Hindi voiceover safely with micro-crossfades.")
    parser.add_argument("video_name", help="Folder name under public/<video-name>/")
    parser.add_argument("--atempo", type=float, default=1.03, help="Part 1 (or full) tempo multiplier (default 1.03)")
    parser.add_argument("--atempo-part2", type=float, default=None, help="Optional Part 2 tempo multiplier when --split-sec is used")
    parser.add_argument("--split-sec", type=float, default=None, help="Optional timestamp inside silence separating Part 1 and Part 2")
    parser.add_argument("--split-gap", type=float, default=0.22, help="Target silence beat across --split-sec (default 0.22s)")
    parser.add_argument("--silence-db", type=float, default=-38.0, help="Silencedetect threshold in dB (default -38)")
    parser.add_argument("--min-silence", type=float, default=0.25, help="Only clamp gaps longer than this (sec, default 0.25)")
    parser.add_argument("--max-gap", type=float, default=0.14, help="Target compressed gap duration (sec, default 0.14)")
    parser.add_argument("--crossfade-ms", type=float, default=15.0, help="Micro-crossfade ms at cuts (default 15)")
    parser.add_argument("--highpass-hz", type=float, default=0.0, help="Optional gentle high-pass cutoff Hz (e.g. 80)")
    parser.add_argument("--part2-highshelf-db", type=float, default=0.0, help="Optional +dB high-shelf at 3500Hz on Part 2 only")
    parser.add_argument("--loudnorm-lufs", type=float, default=None, help="Enable 2-pass loudnorm to target LUFS (e.g. -15, TP=-1.0)")
    parser.add_argument("--target-tp", type=float, default=-1.05, help="True peak ceiling for loudnorm (default -1.05 dBTP)")
    parser.add_argument("--sample-rate", type=int, default=48000, help="Output WAV sample rate (default 48000)")
    parser.add_argument("--fps", type=int, default=30, help="FPS used to report frame count (default 30)")
    parser.add_argument("--allow-fast", action="store_true", help="Allow explicit tempo override above 1.06x")
    args = parser.parse_args()

    t1 = args.atempo
    t2 = args.atempo_part2 if args.atempo_part2 is not None else t1
    if not args.allow_fast and (t1 > 1.06 or t2 > 1.06):
        print(
            f"[ERROR] Requested tempo ({t1}/{t2}) exceeds Ban 8 default ceiling (1.06x). Pass --allow-fast only on explicit user override.",
            file=sys.stderr,
        )
        sys.exit(1)

    try:
        import numpy as np
    except ImportError as exc:
        raise RuntimeError("NumPy is required. Run: pip install numpy") from exc

    ep_dir = ROOT / "public" / args.video_name
    raw_wav = ep_dir / "voice.wav"
    out_wav = ep_dir / "voice_tight.wav"
    if not raw_wav.exists():
        print(f"[ERROR] Missing input voiceover: {raw_wav}", file=sys.stderr)
        sys.exit(1)

    ffmpeg_bin, ffprobe_bin = find_ffmpeg_and_ffprobe()
    raw_dur = ffprobe_duration(ffprobe_bin, raw_wav)
    silences = detect_silences(ffmpeg_bin, raw_wav, args.silence_db, args.min_silence)
    pcm = decode_pcm_f32(ffmpeg_bin, raw_wav, args.sample_rate)

    with tempfile.TemporaryDirectory(prefix="tighten_vo_") as tmp_dir:
        tmp_path = Path(tmp_dir)
        clamped_total = 0

        if args.split_sec is not None:
            split_t = args.split_sec
            split_sil = next((se for se in silences if se[0] <= split_t <= se[1]), None)
            if not split_sil:
                print(
                    f"[ERROR] --split-sec {split_t:.3f}s is NOT inside a detected silence gap (threshold {args.silence_db}dB).",
                    file=sys.stderr,
                )
                sys.exit(1)
            sil_s, sil_e = split_sil
            # Preserve exact post-atempo split gap using real room tone from the split silence
            half_gap_p1 = min(max(0.02, args.split_gap * 0.5 * t1), max(0.0, sil_e - sil_s) * 0.5)
            half_gap_p2 = min(max(0.02, args.split_gap * 0.5 * t2), max(0.0, sil_e - sil_s) * 0.5)
            p1_end = min(raw_dur, sil_s + half_gap_p1)
            p2_start = max(p1_end, sil_e - half_gap_p2)

            p1_ranges, c1 = build_keep_ranges_in_span(
                0.0, p1_end, silences, args.min_silence, args.max_gap, trim_lead=True, trim_tail=False
            )
            p2_ranges, c2 = build_keep_ranges_in_span(
                p2_start, raw_dur, silences, args.min_silence, args.max_gap, trim_lead=False, trim_tail=True
            )
            clamped_total = c1 + c2 + 1  # +1 for the split pause clamp

            p1_raw = tmp_path / "p1_raw.wav"
            p2_raw = tmp_path / "p2_raw.wav"
            p1_fx = tmp_path / "p1_fx.wav"
            p2_fx = tmp_path / "p2_fx.wav"

            write_wav_s16(p1_raw, stitch_ranges_to_pcm(pcm, args.sample_rate, p1_ranges, args.crossfade_ms), args.sample_rate)
            write_wav_s16(p2_raw, stitch_ranges_to_pcm(pcm, args.sample_rate, p2_ranges, args.crossfade_ms), args.sample_rate)

            apply_segment_filters(ffmpeg_bin, p1_raw, p1_fx, args.sample_rate, t1, args.highpass_hz, 0.0)
            apply_segment_filters(ffmpeg_bin, p2_raw, p2_fx, args.sample_rate, t2, args.highpass_hz, args.part2_highshelf_db)

            p1_pcm = decode_pcm_f32(ffmpeg_bin, p1_fx, args.sample_rate)
            p2_pcm = decode_pcm_f32(ffmpeg_bin, p2_fx, args.sample_rate)
            xf = max(1, int(round((args.crossfade_ms / 1000.0) * args.sample_rate)))
            ov = min(xf, len(p1_pcm) // 4, len(p2_pcm) // 4)
            fade_out = np.linspace(1.0, 0.0, ov, dtype=np.float32)
            fade_in = np.linspace(0.0, 1.0, ov, dtype=np.float32)
            combined = np.concatenate([p1_pcm[:-ov], p1_pcm[-ov:] * fade_out + p2_pcm[:ov] * fade_in, p2_pcm[ov:]])
            split_out_sec = (len(p1_pcm) - ov // 2) / args.sample_rate
        else:
            ranges, clamped_total = build_keep_ranges_in_span(
                0.0, raw_dur, silences, args.min_silence, args.max_gap, trim_lead=True, trim_tail=True
            )
            stitched_raw = tmp_path / "stitched.wav"
            stitched_fx = tmp_path / "stitched_fx.wav"
            write_wav_s16(stitched_raw, stitch_ranges_to_pcm(pcm, args.sample_rate, ranges, args.crossfade_ms), args.sample_rate)
            apply_segment_filters(ffmpeg_bin, stitched_raw, stitched_fx, args.sample_rate, t1, args.highpass_hz, 0.0)
            combined = decode_pcm_f32(ffmpeg_bin, stitched_fx, args.sample_rate)
            split_out_sec = None

        # Gentle 4ms outer edge ramp prevents clicks
        edge = min(int(0.004 * args.sample_rate), max(1, len(combined) // 20))
        if len(combined) > edge * 4:
            combined[:edge] *= np.linspace(0.0, 1.0, edge, dtype=np.float32)
            combined[-edge:] *= np.linspace(1.0, 0.0, edge, dtype=np.float32)

        pre_master = tmp_path / "pre_master.wav"
        write_wav_s16(pre_master, combined, args.sample_rate)

        tmp_out = out_wav.with_suffix(".tmp.wav")
        if args.loudnorm_lufs is not None:
            loudnorm_two_pass(ffmpeg_bin, pre_master, tmp_out, args.sample_rate, args.loudnorm_lufs, args.target_tp, 7.0)
            norm_label = f"2-pass loudnorm I={args.loudnorm_lufs:.1f} LUFS, TP<={args.target_tp:.2f} dBTP"
        else:
            max_db = measure_max_volume_db(ffmpeg_bin, pre_master)
            gain_db = -1.0 - max_db
            subprocess.run(
                [
                    ffmpeg_bin,
                    "-y",
                    "-v",
                    "error",
                    "-i",
                    str(pre_master),
                    "-af",
                    f"volume={gain_db:.3f}dB",
                    "-ar",
                    str(args.sample_rate),
                    "-ac",
                    "1",
                    "-c:a",
                    "pcm_s16le",
                    str(tmp_out),
                ],
                check=True,
            )
            norm_label = f"peak gain {gain_db:+.2f} dB -> -1.0 dB"

        os.replace(tmp_out, out_wav)

    final_dur = ffprobe_duration(ffprobe_bin, out_wav)
    final_frames = int(round(final_dur * args.fps))
    print(f"[OK] {raw_wav.relative_to(ROOT)} -> {out_wav.relative_to(ROOT)}")
    print(f"  Raw duration    : {raw_dur:.3f}s")
    print(f"  Silences clamped: {clamped_total} (>{args.min_silence:.2f}s -> ~{args.max_gap:.2f}s, xf={args.crossfade_ms:.0f}ms)")
    if args.split_sec is not None:
        print(f"  Split (raw->out): {args.split_sec:.3f}s -> ~{split_out_sec:.3f}s (beat={args.split_gap:.2f}s)")
        print(f"  Tempo / EQ      : P1={t1:.3f}x | P2={t2:.3f}x (highshelf={args.part2_highshelf_db:+.1f}dB@3.5kHz) | HP={args.highpass_hz:.0f}Hz")
    else:
        print(f"  Tempo / EQ      : {t1:.3f}x | HP={args.highpass_hz:.0f}Hz")
    print(f"  Mastering       : {norm_label} | {args.sample_rate}Hz mono PCM16")
    print(f"  Tight duration  : {final_dur:.3f}s ({final_frames} frames @ {args.fps}fps)")


if __name__ == "__main__":
    main()
