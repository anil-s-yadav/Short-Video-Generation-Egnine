#!/usr/bin/env python3
"""
Audio Prep, Silence Tightening (>0.12s -> ~0.082s), Razor-Sharp Zero-Gap Loop Trim,
Loudness Normalization (-14 LUFS, TP -1.0 dB), and Exact 60fps Word Sync
for `RealValuePsychologyShort` ("Benjamin Franklin Effect").

Outputs:
  1. `public/real-value-psychology/vo_master.wav`
  2. `src/data/real_value_timeline.json`
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import wave
from pathlib import Path

os.environ["HF_HUB_OFFLINE"] = "1"

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe")
FFPROBE = str(ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe")
FPS = 60

RAW_VO = ROOT / "raw-assets" / "real-value-psychology" / "voiceover.mp3"
OUT_WAV = ROOT / "public" / "real-value-psychology" / "vo_master.wav"
OUT_JSON = ROOT / "src" / "data" / "real_value_timeline.json"
TMP_DIR = ROOT / ".remotion-tmp" / "sync-real-value"

# Verified 11-sentence Devanagari script mapped 1:1 to Clips 01..11
SCRIPT_SENTENCES = [
    # 0: Clip 01 (Hook Reverse Pull)
    "किसी को अपने क़रीब लाने का रास्ता उसकी मदद करना नहीं, उससे मदद माँगना है—सुनने में उल्टा लगा ना?",
    # 1: Clip 02 (Franklin Rival Hate)
    "बेंजामिन फ्रैंकलिन का एक कट्टर दुश्मन था जो उनसे नफ़रत करता था।",
    # 2: Clip 03 (Franklin Rare Book)
    "फ्रैंकलिन ने उसकी चापलूसी नहीं की, बल्कि उससे उसकी एक ख़ास किताब उधार माँगी।",
    # 3: Clip 04 (Enemy to Loyal Friend — BENJAMIN FRANKLIN EFFECT badge)
    "नतीजा? वो दुश्मन उनका सबसे वफ़ादार दोस्त बन गया—साइकोलॉजी में इसे 'बेंजामिन फ्रैंकलिन इफ़ेक्ट' कहते हैं।",
    # 4: Clip 05 (Cognitive Dissonance Clash — नफरत ❌ vs मदद की ✅)
    "पर ऐसा हुआ क्यों? हमारा दिमाग़ 'कॉग्निटिव डिसोनेंस' यानी दो उल्टी बातें—एक साथ नहीं झेल पाता।",
    # 5: Clip 06 (Mind Asking Why)
    "जब कोई आपकी मदद करता है, तो उसका दिमाग़ सवाल पूछता है—मैं इसके लिए ये क्यों कर रहा हूँ?",
    # 6: Clip 07 (Brain Rewires Special)
    "जवाब में दिमाग़ ख़ुद को यक़ीन दिला देता है कि ज़रूर ये इंसान मेरे लिए ख़ास है।",
    # 7: Clip 08 (Ignored Helper Friend — pulsing Share arrow on "ये उसे ज़रूर भेजना")
    "अभी उस दोस्त का चेहरा याद आया जो सबकी मदद करके भी हमेशा इग्नोर होता है? ये उसे ज़रूर भेजना।",
    # 8: Clip 09 (Big Favor Fail Trap — crimson FAIL ❌ + 3f shake on "फेल हो जाएगी")
    "पर रुको—ये ट्रिक फेल हो जाएगी अगर आपने बड़ा एहसान माँग लिया।",
    # 9: Clip 10 (Small Advice Key)
    "हमेशा छोटी मदद माँगो—जैसे कोई सलाह या उनकी राय।",
    # 10: Clip 11 (Gave Too Much Loop — 0ms cut right after "कि" back to "किसी को")
    "अब सोचो, आपने किसे ज़्यादा देकर खोया है? और मत भूलना कि",
]

# Raw Whisper sentence boundaries in voiceover.mp3 (verified via Whisper SEG 00..22)
RAW_SENTENCE_SPANS = [
    (0.00, 6.72),    # S01
    (6.72, 11.22),   # S02
    (11.22, 16.38),  # S03
    (16.38, 23.36),  # S04
    (23.36, 29.88),  # S05
    (29.88, 35.20),  # S06
    (35.20, 40.04),  # S07
    (40.04, 46.02),  # S08
    (46.02, 50.16),  # S09
    (50.16, 53.84),  # S10
    (53.84, 58.36),  # S11
]

# Raw Whisper word tokens from task-1662 (cleaned timestamps mapped cleanly onto tightened WAV)
RAW_WHISPER_WORDS = [
    (0.00, 0.30, "किसी"), (0.30, 0.46, "को"), (0.46, 0.70, "अपने"), (0.70, 1.10, "करीब"), (1.10, 1.38, "लाने"),
    (1.38, 1.52, "का"), (1.52, 1.94, "रास्ता"), (1.94, 2.40, "उसकी"), (2.40, 2.80, "मदद"), (2.80, 3.16, "करना"),
    (3.16, 3.50, "नहीं"), (3.50, 4.00, "उससे"), (4.00, 4.40, "मदद"), (4.40, 5.06, "माँगना"), (5.06, 5.18, "है"),
    (5.18, 5.92, "सुनने"), (5.92, 6.04, "में"), (6.04, 6.34, "उल्टा"), (6.34, 6.72, "लगाना"),

    (6.72, 7.70, "बेंजामिन"), (7.70, 8.18, "फ्रैंकलिन"), (8.18, 8.36, "का"), (8.36, 8.56, "एक"), (8.56, 9.02, "कट्टर"),
    (9.02, 9.42, "दुश्मन"), (9.42, 9.64, "था"), (9.64, 9.92, "जो"), (9.92, 10.22, "उनसे"), (10.22, 10.72, "नफरत"),
    (10.72, 11.06, "करता"), (11.06, 11.22, "था"),

    (11.22, 12.02, "फ्रैंकलिन"), (12.02, 12.12, "ने"), (12.12, 12.38, "उसकी"), (12.38, 12.96, "चापलूसी"),
    (12.96, 13.16, "नहीं"), (13.16, 13.32, "की"), (13.32, 13.74, "बल्कि"), (13.74, 13.90, "की"),
    (13.90, 14.22, "उससे"), (14.22, 14.52, "उसकी"), (14.52, 14.72, "एक"), (14.72, 15.06, "खास"),
    (15.06, 15.52, "किताब"), (15.52, 15.94, "उधार"), (15.94, 16.38, "माँगी"),

    (16.38, 17.12, "नतीजा"), (17.12, 17.50, "वो"), (17.50, 17.96, "दुश्मन"), (17.96, 18.30, "उनका"),
    (18.30, 18.68, "सब"), (18.68, 18.92, "से"), (18.92, 19.46, "वफादार"), (19.46, 19.80, "दोस्त"),
    (19.80, 19.98, "बन"), (19.98, 20.30, "गया"), (20.30, 21.10, "साइकोलॉजी"), (21.10, 21.28, "में"),
    (21.28, 21.50, "इसे"), (21.50, 22.16, "बेंजामिन"), (22.16, 22.70, "फ्रैंकलिन"), (22.70, 22.82, "इफ़ेक्ट"),
    (22.82, 23.36, "कहते"),

    (23.36, 23.72, "पर"), (23.72, 23.96, "ऐसा"), (23.96, 24.32, "हुआ"), (24.32, 24.86, "क्यों"),
    (24.90, 25.24, "हमारा"), (25.24, 25.60, "दिमाग"), (25.60, 26.26, "कॉग्निटिव"), (26.26, 26.94, "डिसोनेंस"),
    (26.94, 27.58, "यानी"), (27.58, 27.74, "दो"), (27.74, 28.08, "उल्टी"), (28.08, 28.42, "बातें"),
    (28.42, 28.70, "एक"), (28.70, 28.98, "साथ"), (28.98, 29.30, "नहीं"), (29.30, 29.52, "झेल"),
    (29.52, 29.88, "पाता"),

    (29.88, 30.32, "जब"), (30.32, 30.52, "कोई"), (30.52, 30.76, "आपकी"), (30.76, 31.18, "मदद"),
    (31.18, 31.50, "करता"), (31.50, 31.60, "है"), (31.78, 31.86, "तो"), (31.86, 32.10, "उसका"),
    (32.10, 32.42, "दिमाग"), (32.42, 32.82, "सवाल"), (32.82, 33.24, "पूछता"), (33.24, 33.32, "है"),
    (33.32, 33.76, "मैं"), (33.76, 33.90, "इसके"), (33.90, 34.28, "लिए"), (34.28, 34.36, "ये"),
    (34.36, 34.68, "क्यों"), (34.68, 34.80, "कर"), (34.80, 35.06, "रहा"),

    (35.32, 35.72, "जवाब"), (35.72, 35.88, "में"), (35.88, 36.22, "दिमाग"), (36.22, 36.48, "खुद"),
    (36.48, 36.62, "को"), (36.62, 37.06, "यकीन"), (37.06, 37.28, "दिला"), (37.28, 37.58, "देता"),
    (37.58, 37.66, "है"), (37.66, 37.90, "कि"), (37.90, 38.42, "ज़रूर"), (38.42, 38.56, "ये"),
    (38.56, 38.98, "इंसान"), (38.98, 39.22, "मेरे"), (39.22, 39.46, "लिए"), (39.46, 39.84, "खास"),
    (39.84, 40.04, "है"),

    (40.04, 40.40, "अभी"), (40.40, 40.46, "उस"), (40.46, 40.94, "दोस्त"), (40.94, 41.08, "का"),
    (41.08, 41.40, "चेहरा"), (41.40, 41.64, "याद"), (41.64, 41.84, "आया"), (41.84, 42.04, "जो"),
    (42.04, 42.42, "सबकी"), (42.42, 42.90, "मदद"), (42.90, 43.20, "करके"), (43.20, 43.40, "भी"),
    (43.40, 43.88, "हमेशा"), (43.88, 44.22, "इग्नोर"), (44.22, 44.46, "होता"), (44.46, 44.54, "है"),
    (44.54, 44.96, "ये"), (44.96, 45.20, "उसे"), (45.20, 45.64, "ज़रूर"), (45.64, 46.02, "भेजना"),

    (46.02, 46.40, "पर"), (46.40, 46.88, "रुको"), (46.92, 47.06, "ये"), (47.06, 47.30, "ट्रिक"),
    (47.30, 47.78, "फेल"), (47.78, 47.90, "हो"), (47.90, 48.18, "जाएगी"), (48.18, 48.50, "अगर"),
    (48.50, 48.78, "आपने"), (48.78, 49.18, "बड़ा"), (49.18, 49.56, "एहसान"), (49.56, 49.84, "माँग"),
    (49.84, 50.16, "लिया"),

    (50.16, 50.70, "हमेशा"), (50.70, 51.22, "छोटी"), (51.22, 51.56, "मदद"), (51.56, 51.84, "माँगो"),
    (51.84, 52.28, "जैसे"), (52.28, 52.44, "कोई"), (52.44, 52.88, "सलाह"), (52.88, 53.20, "या"),
    (53.20, 53.50, "उनकी"), (53.50, 53.84, "राय"),

    (53.84, 54.22, "अब"), (54.22, 54.62, "सोचो"), (54.82, 55.02, "आपने"), (55.02, 55.56, "किसे"),
    (55.56, 55.90, "ज़्यादा"), (55.90, 56.22, "देकर"), (56.22, 56.58, "खोया"), (56.58, 56.78, "है"),
    (56.78, 57.02, "और"), (57.02, 57.22, "मत"), (57.22, 57.72, "भूलना"), (57.72, 58.18, "कि"),
]

# Dynamic retention caption color scheme:
# Gold (#FFD700) on secrets, psychological insights, positive flips, key action
# Crimson (#FF2A2A) on tension, hate/rejection, trap warnings, pain points
GOLD_POWER_PHRASES = [
    "क़रीब लाने",
    "मदद माँगना है",
    "ख़ास किताब",
    "वफ़ादार दोस्त",
    "बेंजामिन फ्रैंकलिन इफ़ेक्ट",
    "कॉग्निटिव डिसोनेंस",
    "यक़ीन",
    "ख़ास है",
    "ज़रूर भेजना",
    "छोटी मदद माँगो",
    "सलाह",
    "राय",
    "मत भूलना",
]
RED_POWER_PHRASES = [
    "मदद करना नहीं",
    "उल्टा लगा ना",
    "कट्टर दुश्मन",
    "नफ़रत",
    "चापलूसी नहीं",
    "दो उल्टी बातें",
    "सवाल पूछता है",
    "इग्नोर होता है",
    "पर रुको",
    "फेल हो जाएगी",
    "बड़ा एहसान",
    "ज़्यादा देकर खोया है",
]


def ffprobe_dur(path: Path) -> float:
    out = subprocess.check_output(
        [FFPROBE, "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def load_pcm_wav(path: Path) -> tuple[int, np.ndarray]:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32)
    return sr, pcm


def save_pcm_wav(path: Path, sr: int, samples: np.ndarray) -> None:
    arr = np.clip(np.round(samples), -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(arr.tobytes())


def detect_silences(path: Path, noise_db: float = -34.0, min_dur: float = 0.12) -> list[tuple[float, float]]:
    res = subprocess.run(
        [FFMPEG, "-i", str(path), "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}", "-f", "null", "-"],
        capture_output=True,
        text=True,
        check=True,
    )
    starts, ends = [], []
    for line in res.stderr.splitlines():
        m1 = re.search(r"silence_start:\s*([0-9.]+)", line)
        m2 = re.search(r"silence_end:\s*([0-9.]+)", line)
        if m1:
            starts.append(float(m1.group(1)))
        if m2:
            ends.append(float(m2.group(1)))
    dur = ffprobe_dur(path)
    out = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else dur
        if e - s >= min_dur - 0.004:
            out.append((s, e))
    return out


def prepare_tight_zero_loop_wav(src_audio: Path, out_wav: Path) -> tuple[Path, list[tuple[float, float, float, float]]]:
    """
    1. Decode voiceover.mp3 -> 44.1kHz mono PCM
    2. Strip leading silence right to onset of "किसी"
    3. Strip trailing silence right after vowel release of "कि"
    4. Shrink every internal pause > 0.12s down to ~0.082s, returning exact piecewise
       mapping [(edge_s, edge_e, tight_s, tight_e), ...] for 1ms-accurate word remapping!
    5. Normalize to -14 LUFS (TP -1.0 dB) and lock final duration to exact 60fps frames.
    """
    shutil.rmtree(TMP_DIR, ignore_errors=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    raw_wav = TMP_DIR / "raw_44k.wav"
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(src_audio), "-ac", "1", "-ar", "44100", str(raw_wav)],
        check=True,
    )

    sr, samples = load_pcm_wav(raw_wav)
    norm = samples / 32768.0
    win = int(sr * 0.005)
    abs_env = np.convolve(np.abs(norm), np.ones(win) / win, mode="same")

    active_head = np.where(abs_env > 0.008)[0]
    active_tail = np.where(abs_env > 0.055)[0]
    first_idx = max(0, int(active_head[0]) - int(0.006 * sr)) if len(active_head) else 0
    last_idx = min(len(samples), int(active_tail[-1]) + int(0.015 * sr)) if len(active_tail) else len(samples)

    edge_offset_sec = first_idx / sr
    trimmed_edges = samples[first_idx:last_idx]
    edges_wav = TMP_DIR / "edges.wav"
    save_pcm_wav(edges_wav, sr, trimmed_edges)

    silences = detect_silences(edges_wav, noise_db=-34.0, min_dur=0.12)
    target_gap_sec = 0.082
    fade_n = int(0.004 * sr)
    kept_pad = int((target_gap_sec * 0.5) * sr)

    chunks = []
    seg_spans_edges: list[tuple[int, int]] = []
    cursor_idx = 0
    for s_sec, e_sec in silences:
        s_idx = int(round(s_sec * sr))
        e_idx = int(round(e_sec * sr))
        if s_idx <= int(0.04 * sr) or e_idx >= len(trimmed_edges) - int(0.04 * sr):
            continue
        end_keep = min(len(trimmed_edges), s_idx + kept_pad)
        if end_keep > cursor_idx:
            seg = trimmed_edges[cursor_idx:end_keep].copy()
            if len(seg) > 2 * fade_n:
                seg[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
            chunks.append(seg)
            seg_spans_edges.append((cursor_idx, end_keep))
        cursor_idx = max(0, e_idx - kept_pad)

    tail_seg = trimmed_edges[cursor_idx:].copy()
    if len(tail_seg) > fade_n:
        tail_seg[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
    chunks.append(tail_seg)
    seg_spans_edges.append((cursor_idx, len(trimmed_edges)))

    out_parts = []
    time_map: list[tuple[float, float, float, float]] = []
    cur_sample = 0
    for ci, (ch, (ei0, ei1)) in enumerate(zip(chunks, seg_spans_edges)):
        if ci > 0 and len(ch) > fade_n:
            ch = ch.copy()
            ch[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        out_parts.append(ch)
        raw_s = edge_offset_sec + ei0 / sr
        raw_e = edge_offset_sec + ei1 / sr
        tight_s = cur_sample / sr
        tight_e = (cur_sample + len(ch)) / sr
        time_map.append((raw_s, raw_e, tight_s, tight_e))
        cur_sample += len(ch)

    tight_samples = np.concatenate(out_parts)
    tight_wav = TMP_DIR / "tight.wav"
    save_pcm_wav(tight_wav, sr, tight_samples)

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [FFMPEG, "-y", "-loglevel", "error", "-i", str(tight_wav), "-af", "loudnorm=I=-14:TP=-1.0:LRA=7", "-ac", "1", "-ar", "44100", "-c:a", "pcm_s16le", str(out_wav)],
        check=True,
    )

    # Lock end strictly to clean 60fps frame multiple with 3ms micro-declick (zero trailing breath/silence!)
    sr2, norm_samples = load_pcm_wav(out_wav)
    norm2 = norm_samples / 32768.0
    env2 = np.convolve(np.abs(norm2), np.ones(win) / win, mode="same")
    act2 = np.where(env2 > 0.060)[0]
    if len(act2):
        e_raw = min(len(norm_samples), int(act2[-1]) + int(0.014 * sr2))
        frames_exact = max(1, round((e_raw / sr2) * FPS))
        e_trim = min(len(norm_samples), int(round((frames_exact / FPS) * sr2)))
        sliced = norm_samples[:e_trim].copy()
        micro_fade = min(int(0.003 * sr2), len(sliced) // 8)
        if micro_fade > 2:
            sliced[-micro_fade:] *= np.linspace(1.0, 0.0, micro_fade, dtype=np.float32)
        save_pcm_wav(out_wav, sr2, sliced)

    shutil.rmtree(TMP_DIR, ignore_errors=True)
    return out_wav, time_map


def map_raw_time(t_raw: float, time_map: list[tuple[float, float, float, float]], total_dur: float) -> float:
    for rs, re_t, ts, te in time_map:
        if t_raw <= re_t:
            if t_raw <= rs:
                return min(total_dur, ts)
            frac = (t_raw - rs) / max(1e-6, re_t - rs)
            return min(total_dur, ts + frac * (te - ts))
    return total_dur


def snap_boundary_to_rms_valley(pcm_norm: np.ndarray, sr: int, approx_sec: float, radius_sec: float = 0.16) -> float:
    step = int(sr * 0.01)
    lo = max(0, int((approx_sec - radius_sec) * sr))
    hi = min(len(pcm_norm) - step, int((approx_sec + radius_sec) * sr))
    if hi <= lo:
        return approx_sec
    best_t, best_r = approx_sec, 1e9
    for k in range(lo, hi, step):
        r = float(np.sqrt(np.mean(pcm_norm[k : k + step] ** 2)))
        if r < best_r:
            best_r = r
            best_t = k / sr
    return best_t


def normalize_devanagari(s: str) -> str:
    s = re.sub(r"[^\u0900-\u097FA-Za-z0-9]", "", s)
    table = {"ॉ": "ो", "ऑ": "ओ", "़": "", "ँ": "ं", "ई": "इ", "ी": "ि", "ऊ": "उ", "ू": "ु", "ण": "न", "ष": "स", "श": "स"}
    return "".join(table.get(ch, ch) for ch in s)


def lev_sim(a: str, b: str) -> float:
    if a == b:
        return 1.0
    if not a or not b:
        return 0.0
    la, lb = len(a), len(b)
    dp = list(range(lb + 1))
    for i, ca in enumerate(a, 1):
        prev = dp[0]
        dp[0] = i
        for j, cb in enumerate(b, 1):
            cur = dp[j]
            dp[j] = min(dp[j] + 1, dp[j - 1] + 1, prev + (0 if ca == cb else 1))
            prev = cur
    return 1.0 - dp[lb] / max(la, lb)


def tokenize_script() -> list[dict]:
    tokens = []
    for si, sent in enumerate(SCRIPT_SENTENCES):
        raw_parts = [p for p in re.split(r"\s+", sent.replace("—", "— ").strip()) if p]
        for raw in raw_parts:
            has_dash = raw.endswith("—")
            display = raw.rstrip("—")
            if not display:
                continue
            clean = re.sub(r"['\"‘’,.?!।—]+", "", display)
            break_after = has_dash or bool(re.search(r"[,।?!'\"]$", display))
            tokens.append(
                {
                    "display": display,
                    "clean": clean,
                    "skeleton": normalize_devanagari(clean),
                    "sentenceIndex": si,
                    "breakAfter": break_after,
                }
            )
    return tokens


def align_sentence_slice(sent_tokens: list[dict], sent_whisper: list[dict], t_lo: float, t_hi: float) -> list[tuple[float, float]]:
    n, m = len(sent_tokens), len(sent_whisper)
    if m == 0:
        weights = [max(2, len(t["clean"])) for t in sent_tokens]
        tot = sum(weights)
        cur = t_lo
        out = []
        for w in weights:
            d = (t_hi - t_lo) * (w / tot)
            out.append((cur, cur + max(0.04, d)))
            cur += d
        return out

    dp = np.full((n + 1, m + 1), -1e9, dtype=np.float64)
    bp = np.zeros((n + 1, m + 1), dtype=np.int32)
    dp[0, 0] = 0.0
    for i in range(1, n + 1):
        dp[i, 0], bp[i, 0] = -0.35 * i, 2
    for j in range(1, m + 1):
        dp[0, j], bp[0, j] = -0.35 * j, 3

    for i in range(1, n + 1):
        si_norm = i / max(1, n)
        sk_s = sent_tokens[i - 1]["skeleton"]
        for j in range(1, m + 1):
            wj_norm = j / max(1, m)
            sim = lev_sim(sk_s, sent_whisper[j - 1]["skeleton"])
            pos_pen = abs(si_norm - wj_norm) * 0.65
            match_sc = dp[i - 1, j - 1] + (sim * 1.6 - 0.25 - pos_pen)
            skip_s = dp[i - 1, j] - 0.35
            skip_w = dp[i, j - 1] - 0.35
            best, act = match_sc, 1
            if skip_s > best:
                best, act = skip_s, 2
            if skip_w > best:
                best, act = skip_w, 3
            dp[i, j], bp[i, j] = best, act

    matches: dict[int, list[int]] = {}
    i, j = n, m
    while i > 0 or j > 0:
        act = bp[i, j]
        if act == 1:
            if lev_sim(sent_tokens[i - 1]["skeleton"], sent_whisper[j - 1]["skeleton"]) >= 0.30:
                matches.setdefault(i - 1, []).append(j - 1)
            i -= 1
            j -= 1
        elif act == 2:
            i -= 1
        else:
            j -= 1

    raw_times: list[tuple[float, float] | None] = [None] * n
    for si, idxs in matches.items():
        s_t = max(t_lo, sent_whisper[min(idxs)]["start"])
        e_t = min(t_hi, max(s_t + 0.04, sent_whisper[max(idxs)]["end"]))
        raw_times[si] = (s_t, e_t)

    if len(sent_tokens) == 1:
        raw_times[0] = (t_lo, t_hi)
    else:
        raw_times[0] = (t_lo, raw_times[0][1] if raw_times[0] else max(t_lo + 0.14, min(t_hi - 0.1 * (n - 1), sent_whisper[0]["end"])))
        raw_times[n - 1] = (
            raw_times[n - 1][0] if raw_times[n - 1] else max(raw_times[0][1] + 0.04, min(t_hi - 0.14, sent_whisper[-1]["start"])),
            t_hi,
        )

    idx = 0
    while idx < n:
        if raw_times[idx] is not None:
            idx += 1
            continue
        gs = idx
        while idx < n and raw_times[idx] is None:
            idx += 1
        ge = idx
        t0 = raw_times[gs - 1][1]  # type: ignore[index]
        t1 = raw_times[ge][0]      # type: ignore[index]
        if t1 <= t0 + 0.03:
            t0 = raw_times[gs - 1][0] + 0.05  # type: ignore[index]
            t1 = max(t0 + 0.05 * (ge - gs), raw_times[ge][0])  # type: ignore[index]
        weights = [max(2, len(sent_tokens[k]["clean"])) for k in range(gs, ge)]
        tot_w = sum(weights)
        cur = t0
        for kr, k in enumerate(range(gs, ge)):
            d = (t1 - t0) * (weights[kr] / tot_w)
            raw_times[k] = (cur, cur + max(0.04, d))
            cur += d

    spans: list[tuple[float, float]] = []
    prev_end = t_lo
    for k in range(n):
        ts, te = raw_times[k]  # type: ignore[misc]
        ts = max(prev_end, min(ts, t_hi - 0.04 * (n - k)))
        te = max(ts + 0.04, min(te, t_hi - 0.04 * (n - 1 - k)))
        if k == n - 1:
            te = t_hi
        prev_end = te
        spans.append((ts, te))
    return spans


def assign_highlights(words: list[dict]) -> None:
    def apply_list(phrases: list[str], color: str) -> None:
        for ph in phrases:
            parts = [re.sub(r"['\"‘’,.?!।]+", "", p) for p in ph.split()]
            m = len(parts)
            for i in range(len(words) - m + 1):
                win = [re.sub(r"['\"‘’,.?!।]+", "", words[i + k]["cleanWord"]) for k in range(m)]
                if all(parts[k] == win[k] for k in range(m)):
                    for k in range(m):
                        words[i + k]["highlightColor"] = color

    apply_list(GOLD_POWER_PHRASES, "#FFD700")
    apply_list(RED_POWER_PHRASES, "#FF2A2A")


def find_word(words: list[dict], sub: str, sent_idx: int) -> dict:
    for w in words:
        if w["sentenceIndex"] == sent_idx and (sub in w["cleanWord"] or sub in w["word"]):
            return w
    raise RuntimeError(f"Missing trigger '{sub}' in sent={sent_idx}")


def build_scenes_and_cues(words: list[dict], total_dur: float, total_frames: int) -> tuple[list[dict], dict]:
    clip_specs = [
        (1, "Scene01_HookReversePull", "real-value-psychology/clips/01_hook_reverse_pull.mp4"),
        (2, "Scene02_FranklinRivalHate", "real-value-psychology/clips/02_franklin_rival_hate.mp4"),
        (3, "Scene03_FranklinRareBook", "real-value-psychology/clips/03_franklin_rare_book.mp4"),
        (4, "Scene04_EnemyToLoyalFriend", "real-value-psychology/clips/04_enemy_to_loyal_friend.mp4"),
        (5, "Scene05_CognitiveDissonanceClash", "real-value-psychology/clips/05_cognitive_dissonance_clash.mp4"),
        (6, "Scene06_MindAskingWhy", "real-value-psychology/clips/06_mind_asking_why.mp4"),
        (7, "Scene07_BrainRewiresSpecial", "real-value-psychology/clips/07_brain_rewires_special.mp4"),
        (8, "Scene08_IgnoredHelperFriend", "real-value-psychology/clips/08_ignored_helper_friend.mp4"),
        (9, "Scene09_BigFavorFailTrap", "real-value-psychology/clips/09_big_favor_fail_trap.mp4"),
        (10, "Scene10_SmallAdviceKey", "real-value-psychology/clips/10_small_advice_key.mp4"),
        (11, "Scene11_GaveTooMuchLoop", "real-value-psychology/clips/11_gave_too_much_loop.mp4"),
    ]

    sent_starts = []
    for si in range(11):
        fw = next(w for w in words if w["sentenceIndex"] == si)
        sent_starts.append(0 if si == 0 else fw["startFrame"])

    scenes = []
    for idx, (sid, name, clip) in enumerate(clip_specs):
        sf = sent_starts[idx]
        ef = (sent_starts[idx + 1] - 1) if idx < 10 else (total_frames - 1)
        scenes.append(
            {
                "id": sid,
                "name": name,
                "clip": clip,
                "startFrame": sf,
                "endFrame": ef,
                "durationFrames": ef - sf + 1,
                "startSec": round(sf / FPS, 4),
                "endSec": round((ef + 1) / FPS, 4),
            }
        )

    w_ulta_1 = find_word(words, "उल्टा", 0)
    w_nafrat_2 = find_word(words, "नफ़रत", 1)
    w_udhar_3 = find_word(words, "उधार", 2)
    w_effect_4 = find_word(words, "बेंजामिन", 3)
    w_clash_5 = find_word(words, "कॉग्निटिव", 4)
    w_ulti_5 = find_word(words, "उल्टी", 4)
    w_sawal_6 = find_word(words, "सवाल", 5)
    w_khas_7 = find_word(words, "ख़ास", 6)
    w_share_8 = find_word(words, "ये", 7)
    w_fail_9 = find_word(words, "फेल", 8)
    w_chhoti_10 = find_word(words, "सलाह", 9)
    w_mat_11 = find_word(words, "मत", 10)

    cues = {
        "scene1PunchLocalFrame": max(0, w_ulta_1["startFrame"] - scenes[0]["startFrame"]),
        "scene2PunchLocalFrame": max(0, w_nafrat_2["startFrame"] - scenes[1]["startFrame"]),
        "scene3PunchLocalFrame": max(0, w_udhar_3["startFrame"] - scenes[2]["startFrame"]),
        "scene4BadgeLocalFrame": max(0, w_effect_4["startFrame"] - scenes[3]["startFrame"]),
        "scene4BadgeGlobalFrame": w_effect_4["startFrame"],
        "scene5BeatShiftGlobalFrame": scenes[4]["startFrame"],
        "scene5ClashLocalFrame": max(0, w_clash_5["startFrame"] - scenes[4]["startFrame"]),
        "scene5RightLabelLocalFrame": max(0, w_ulti_5["startFrame"] - scenes[4]["startFrame"]),
        "scene6PunchLocalFrame": max(0, w_sawal_6["startFrame"] - scenes[5]["startFrame"]),
        "scene7PunchLocalFrame": max(0, w_khas_7["startFrame"] - scenes[6]["startFrame"]),
        "scene8ShareLocalFrame": max(0, w_share_8["startFrame"] - scenes[7]["startFrame"]),
        "scene9BeatShiftGlobalFrame": scenes[8]["startFrame"],
        "scene9FailLocalFrame": max(0, w_fail_9["startFrame"] - scenes[8]["startFrame"]),
        "scene9FailGlobalFrame": w_fail_9["startFrame"],
        "scene10PunchLocalFrame": max(0, w_chhoti_10["startFrame"] - scenes[9]["startFrame"]),
        "scene11LoopHookLocalFrame": max(0, w_mat_11["startFrame"] - scenes[10]["startFrame"]),
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
    }
    return scenes, cues


def build_caption_chunks(words: list[dict], scenes: list[dict]) -> list[dict]:
    chunks = []
    cid = 1
    n = len(words)
    i = 0
    while i < n:
        sc_id = words[i]["sentenceIndex"] + 1
        rem = 0
        while i + rem < n and words[i + rem]["sentenceIndex"] + 1 == sc_id:
            rem += 1

        if words[i].get("breakAfter") and rem > 3:
            size = 1
        elif rem >= 2 and words[i + 1].get("breakAfter") and (rem - 2 >= 2 or rem == 2):
            size = 2
        elif rem >= 3 and words[i + 2].get("breakAfter") and (rem - 3 >= 2 or rem == 3):
            size = 3
        elif rem >= 4 and words[i + 3].get("breakAfter") and not words[i + 2].get("breakAfter"):
            size = 2
        elif rem <= 3:
            size = rem
        elif rem == 4:
            size = 2
        else:
            size = 3
            if re.match(r"^['\"‘]", words[i + 2]["word"]):
                size = 2
            elif (
                len(words[i]["cleanWord"]) + len(words[i + 1]["cleanWord"]) + len(words[i + 2]["cleanWord"]) > 17
                and rem - 2 >= 2
            ):
                size = 2

        slice_w = words[i : i + size]
        sc = scenes[sc_id - 1]
        sf = max(sc["startFrame"], slice_w[0]["startFrame"])
        if i + size < n and words[i + size]["sentenceIndex"] + 1 == sc_id:
            ef = max(sf + 1, words[i + size]["startFrame"] - 1)
        else:
            ef = sc["endFrame"]

        chunks.append(
            {
                "id": cid,
                "sceneId": sc_id,
                "text": " ".join(w["word"] for w in slice_w),
                "startSec": round(sf / FPS, 4),
                "endSec": round(ef / FPS, 4),
                "startFrame": sf,
                "endFrame": ef,
                "words": [
                    {
                        "word": w["word"],
                        "cleanWord": w["cleanWord"],
                        "startSec": w["startSec"],
                        "endSec": w["endSec"],
                        "startFrame": w["startFrame"],
                        "endFrame": w["endFrame"],
                        "highlightColor": w["highlightColor"],
                    }
                    for w in slice_w
                ],
            }
        )
        cid += 1
        i += size
    return chunks


def main() -> None:
    _, time_map = prepare_tight_zero_loop_wav(RAW_VO, OUT_WAV)
    total_dur = ffprobe_dur(OUT_WAV)
    total_frames = int(round(total_dur * FPS))

    rem_sil = detect_silences(OUT_WAV, noise_db=-34.0, min_dur=0.12)
    print(f"[MASTER WAV] {OUT_WAV.relative_to(ROOT)} | dur={total_dur:.4f}s | frames={total_frames} @ {FPS}fps")
    print(f"[SILENCE CHECK] Remaining >=0.12s silences: {rem_sil}")

    sr, pcm = load_pcm_wav(OUT_WAV)
    pcm_norm = pcm / 32768.0

    # Map every raw Whisper word to tightened wav time & snap sentence boundaries to acoustic valleys
    tight_whisper = [
        {
            "start": map_raw_time(rs, time_map, total_dur),
            "end": max(map_raw_time(rs, time_map, total_dur) + 0.04, map_raw_time(re_t, time_map, total_dur)),
            "word": txt,
            "skeleton": normalize_devanagari(txt),
        }
        for rs, re_t, txt in RAW_WHISPER_WORDS
    ]

    tight_bounds: list[tuple[float, float]] = []
    snapped_edges = [0.0]
    for raw_b in [s[1] for s in RAW_SENTENCE_SPANS[:-1]]:
        approx = map_raw_time(raw_b, time_map, total_dur)
        snapped_edges.append(snap_boundary_to_rms_valley(pcm_norm, sr, approx, radius_sec=0.14))
    snapped_edges.append(total_dur)

    tokens = tokenize_script()
    words = []
    global_idx = 0
    for si in range(11):
        b_lo, b_hi = snapped_edges[si], snapped_edges[si + 1]
        tight_bounds.append((b_lo, b_hi))
        sent_tokens = [t for t in tokens if t["sentenceIndex"] == si]
        sent_w = [
            w for w in tight_whisper
            if ((w["start"] + w["end"]) * 0.5) >= b_lo - 0.04
            and ((w["start"] + w["end"]) * 0.5) < b_hi - 0.01
        ]
        spans = align_sentence_slice(sent_tokens, sent_w, b_lo, b_hi)
        for tok, (ts, te) in zip(sent_tokens, spans):
            sf = int(round(ts * FPS))
            ef = max(sf + 1, int(round(te * FPS)))
            words.append(
                {
                    "index": global_idx,
                    "word": tok["display"],
                    "cleanWord": tok["clean"],
                    "sentenceIndex": tok["sentenceIndex"],
                    "breakAfter": tok["breakAfter"],
                    "startSec": round(ts, 4),
                    "endSec": round(te, 4),
                    "startFrame": sf,
                    "endFrame": ef,
                    "highlightColor": None,
                }
            )
            global_idx += 1

    assign_highlights(words)
    scenes, cues = build_scenes_and_cues(words, total_dur, total_frames)
    captions = build_caption_chunks(words, scenes)

    payload = {
        "fps": FPS,
        "audioFile": "real-value-psychology/vo_master.wav",
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
        "cues": cues,
        "scenes": scenes,
        "words": words,
        "captions": captions,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n--- 11 SCENES ALIGNED ---")
    for sc in scenes:
        print(
            f"  S{sc['id']:02d} ({sc['name']}): f{sc['startFrame']:4d}..{sc['endFrame']:4d} "
            f"({sc['durationFrames']:3d}f = {sc['durationFrames']/FPS:.2f}s)"
        )
    print("\n--- CUES ---", json.dumps(cues, indent=2))


if __name__ == "__main__":
    main()
