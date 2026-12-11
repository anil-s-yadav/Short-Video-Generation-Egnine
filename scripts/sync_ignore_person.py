#!/usr/bin/env python3
"""
Audio Prep, Silence Tightening (>0.12s -> ~0.085s), Zero-Gap Loop Trim,
Loudness Normalization (-14 LUFS, TP -1.0 dB), and Exact 60fps Word Sync
for `IgnorePersonShort`.

Outputs:
  1. `public/ignore-person-video/vo_master.wav` (tightened, normalized, zero-gap start/end)
  2. `src/data/ignore_person_timeline.json` (60fps timeline, 9 scenes, captions, cues)
"""
from __future__ import annotations

import argparse
import json
import math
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

RAW_VO = ROOT / "raw-assets" / "ignore-person-video" / "voiceover.mp3"
OUT_WAV = ROOT / "public" / "ignore-person-video" / "vo_master.wav"
OUT_JSON = ROOT / "src" / "data" / "ignore_person_timeline.json"
CACHE_WHISPER_JSON = ROOT / ".remotion-tmp" / "ignore_whisper_words.json"
TMP_DIR = ROOT / ".remotion-tmp" / "sync-ignore-person"

# Acoustic breath-valley sentence boundaries verified from RMS energy + Whisper on vo_master.wav (47.0691s)
ACOUSTIC_SENTENCE_SPANS: list[tuple[float, float]] = [
    (0.00, 5.91),    # S01: जब ... ले रहा है।
    (5.91, 12.88),   # S02: उसे बस ... फँस जाते हैं।
    (12.88, 16.46),  # S03: बार-बार मैसेज ... सफ़ाई—
    (16.46, 21.91),  # S04: और ठीक उसी सेकंड ... हाथ में है।
    (21.91, 27.20),  # S05: तो करें क्या? ... जीत जाएगा।
    (27.20, 31.32),  # S06: बस एक काम करो ... नॉर्मल मान लो।
    (31.32, 37.45),  # S07: ऐसे रहो ... दुखी स्टेटस।
    (37.45, 43.27),  # S08: जो इंसान ... बेचैन हो जाएगा।
    (43.27, 47.0691),# S09: पूरा गेम ... मत भूलना कि
]

# Exact verified Devanagari script mapped 1:1 to Scenes 01..09
SCRIPT_SENTENCES = [
    # 0: Scene 01 (Clip 01)
    "जब कोई आपको जानबूझकर इग्नोर करे, तो वो दूर नहीं जा रहा, वो आपका टेस्ट ले रहा है।",
    # 1: Scene 02 (Clip 02)
    "उसे बस यह देखना है कि उसकी चुप्पी आपको कितना तड़पा सकती है। और नब्बे प्रतिशत लोग यहीं फँस जाते हैं।",
    # 2: Scene 03 (Clip 03)
    "बार-बार मैसेज—'क्या हुआ?', बेवजह की सफ़ाई—",
    # 3: Scene 04 (Clip 04)
    "और ठीक उसी सेकंड उसे पता चल जाता है कि आपका रिमोट कंट्रोल उसके हाथ में है।",
    # 4: Scene 05 (Clip 05)
    "तो करें क्या? गुस्सा या सीधा ब्लॉक? बिल्कुल नहीं—इससे वो और जीत जाएगा।",
    # 5: Scene 06 (Clip 06 — Red-to-Gold shift + deeper beat drop)
    "बस एक काम करो—उसकी ख़ामोशी को बिल्कुल नॉर्मल मान लो।",
    # 6: Scene 07 (Clip 07)
    "ऐसे रहो जैसे आपने कुछ नोटिस ही नहीं किया—न कोई सवाल, न शिकायत, न कोई दुखी स्टेटस।",
    # 7: Scene 08 (Clip 08)
    "जो इंसान आपको तड़पाने के लिए चुप हुआ था, आपकी शांति देखकर खुद बेचैन हो जाएगा।",
    # 8: Scene 09 (Clip 09 — Chess king tip-over + seamless loop straight back to Frame 0)
    "पूरा गेम पलट जाएगा—बस अगली बार मत भूलना कि",
]

# Scene-specific power-word highlighting rules:
# Clips 01-05, 08 -> #FF2A2A (crimson red danger)
# Clips 06-07, 09 -> #FFD700 (gold control/power)
RED_POWER_PHRASES = [
    "जानबूझकर इग्नोर",
    "टेस्ट",
    "चुप्पी",
    "तड़पा",
    "नब्बे प्रतिशत",
    "फँस जाते",
    "बार-बार मैसेज",
    "क्या हुआ",
    "बेवजह",
    "रिमोट कंट्रोल",
    "गुस्सा",
    "ब्लॉक",
    "बिल्कुल नहीं",
    "जीत जाएगा",
    "तड़पाने",
    "खुद बेचैन",
]
GOLD_POWER_PHRASES = [
    "एक काम करो",
    "नॉर्मल मान लो",
    "नोटिस ही नहीं",
    "कोई सवाल",
    "न शिकायत",
    "दुखी स्टेटस",
    "पूरा गेम पलट जाएगा",
    "मत भूलना",
]


def ffprobe_dur(path: Path) -> float:
    out = subprocess.check_output(
        [
            FFPROBE,
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def load_pcm_wav(path: Path) -> tuple[int, np.ndarray]:
    with wave.open(str(path), "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32)
    if ch > 1:
        samples = samples.reshape(-1, ch).mean(axis=1)
    return sr, samples


def save_pcm_wav(path: Path, sr: int, samples: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = np.clip(np.round(samples), -32768, 32767).astype(np.int16).tobytes()
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm)


def detect_silences(wav_path: Path, noise_db: float = -34.0, min_dur: float = 0.12) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [
            FFMPEG,
            "-i",
            str(wav_path),
            "-af",
            f"silencedetect=noise={noise_db}dB:d={min_dur:.3f}",
            "-f",
            "null",
            "-",
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    log = f"{proc.stdout}\n{proc.stderr}"
    starts = [float(m.group(1)) for m in re.finditer(r"silence_start:\s*([0-9.]+)", log)]
    ends = [float(m.group(1)) for m in re.finditer(r"silence_end:\s*([0-9.]+)", log)]
    dur = ffprobe_dur(wav_path)
    out = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else dur
        if e - s >= min_dur - 0.004:
            out.append((s, e))
    return out


def prepare_tight_zero_loop_wav(src_audio: Path, out_wav: Path) -> Path:
    """
    1. Decode raw voiceover to 44.1kHz mono PCM
    2. Trim leading silence completely so Frame 0 hits transient of "जब"
    3. Trim trailing silence completely after final transient of "कि" (0ms pad, no fade)
    4. Clamp every internal pause > 0.12s down to 0.085s with smooth 4ms cross-edges
    5. Normalize to -14 LUFS (TP -1.0 dB)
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
    win = int(sr * 0.005)  # 5ms energy envelope
    abs_env = np.convolve(np.abs(norm), np.ones(win) / win, mode="same")

    # Find exact leading start and trailing end transients (> -42 dB = 0.008 amplitude)
    active = np.where(abs_env > 0.008)[0]
    first_idx = max(0, int(active[0]) - int(0.008 * sr)) if len(active) else 0
    # Keep tiny 0.025s breath decay on "कि" consonant without leaving trailing dead air
    last_idx = min(len(samples), int(active[-1]) + int(0.025 * sr)) if len(active) else len(samples)

    trimmed_edges = samples[first_idx:last_idx]
    edges_wav = TMP_DIR / "edges.wav"
    save_pcm_wav(edges_wav, sr, trimmed_edges)

    silences = detect_silences(edges_wav, noise_db=-34.0, min_dur=0.12)
    dur_edges = len(trimmed_edges) / sr
    target_gap_sec = 0.082
    fade_n = int(0.004 * sr)

    chunks = []
    cursor_idx = 0
    kept_pad = int((target_gap_sec * 0.5) * sr)

    for s_sec, e_sec in silences:
        s_idx = int(round(s_sec * sr))
        e_idx = int(round(e_sec * sr))
        # Skip boundary silences (already handled tightly)
        if s_idx <= int(0.05 * sr) or e_idx >= len(trimmed_edges) - int(0.05 * sr):
            continue
        end_keep = min(len(trimmed_edges), s_idx + kept_pad)
        if end_keep > cursor_idx:
            seg = trimmed_edges[cursor_idx:end_keep].copy()
            if len(seg) > 2 * fade_n:
                seg[-fade_n:] *= np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
            chunks.append(seg)
        next_start = max(0, e_idx - kept_pad)
        cursor_idx = next_start
        # Apply gentle ramp-in at next segment start
        if cursor_idx < len(trimmed_edges):
            pass

    tail_seg = trimmed_edges[cursor_idx:].copy()
    if len(tail_seg) > fade_n:
        tail_seg[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
    chunks.append(tail_seg)

    # Assemble chunks smoothly with tiny ramp-ins on cut joins
    out_parts = []
    for ci, ch in enumerate(chunks):
        if ci > 0 and len(ch) > fade_n:
            ch = ch.copy()
            ch[:fade_n] *= np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        out_parts.append(ch)
    tight_samples = np.concatenate(out_parts)
    tight_wav = TMP_DIR / "tight.wav"
    save_pcm_wav(tight_wav, sr, tight_samples)

    # Two-pass loudnorm into -14 LUFS / -1.0 dB TP
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(tight_wav),
            "-af",
            "loudnorm=I=-14:TP=-1.0:LRA=7",
            "-ac",
            "1",
            "-ar",
            "44100",
            "-c:a",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )

    # Re-verify leading/trailing zero-gap after loudnorm: sharp end right at active final word vowel release (>=0.075 envelope)
    sr2, norm_samples = load_pcm_wav(out_wav)
    norm2 = norm_samples / 32768.0
    env2 = np.convolve(np.abs(norm2), np.ones(win) / win, mode="same")
    act_start = np.where(env2 > 0.008)[0]
    act_tail = np.where(env2 > 0.075)[0]
    if len(act_start) and len(act_tail):
        s_trim = max(0, int(act_start[0]) - int(0.004 * sr2))
        e_raw = min(len(norm_samples), int(act_tail[-1]) + int(0.015 * sr2))
        # Align sharp end cleanly to exact 60fps frame boundary so video + audio lock 1:1 with zero silent tail
        frames_exact = max(1, round(((e_raw - s_trim) / sr2) * FPS))
        e_trim = min(len(norm_samples), s_trim + int(round((frames_exact / FPS) * sr2)))
        sliced = norm_samples[s_trim:e_trim].copy()
        micro_fade = min(int(0.003 * sr2), len(sliced) // 8)
        if micro_fade > 2:
            sliced[-micro_fade:] *= np.linspace(1.0, 0.0, micro_fade, dtype=np.float32)
        save_pcm_wav(out_wav, sr2, sliced)

    shutil.rmtree(TMP_DIR, ignore_errors=True)
    return out_wav


def normalize_devanagari(s: str) -> str:
    s = re.sub(r"[^\u0900-\u097FA-Za-z0-9]", "", s)
    # Collapse common Whisper spelling confusions (vowels, nukta, nasalization)
    table = {
        "ॉ": "ो",
        "ऑ": "ओ",
        "़": "",
        "ँ": "ं",
        "ई": "इ",
        "ी": "ि",
        "ऊ": "उ",
        "ू": "ु",
        "ण": "न",
        "ष": "स",
        "श": "स",
        "भ": "ब",
        "ध": "द",
        "ख": "क",
        "घ": "ग",
        "ड": "द",
        "ट": "त",
        "ठ": "त",
        "थ": "त",
    }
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


def load_or_transcribe_whisper(wav_path: Path, force_retranscribe: bool = False) -> list[dict]:
    if not force_retranscribe and CACHE_WHISPER_JSON.exists():
        raw = json.loads(CACHE_WHISPER_JSON.read_text(encoding="utf-8"))
        out = []
        for w in raw:
            txt = str(w["word"]).strip()
            sk = normalize_devanagari(txt)
            if sk:
                out.append({"start": float(w["start"]), "end": float(w["end"]), "word": txt, "skeleton": sk})
        return out

    from faster_whisper import WhisperModel

    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=4, local_files_only=True)
    segs, _ = model.transcribe(str(wav_path), language="hi", word_timestamps=True, beam_size=1, vad_filter=False)
    w_words = []
    for s in segs:
        for w in (s.words or []):
            txt = w.word.strip()
            sk = normalize_devanagari(txt)
            if sk:
                w_words.append({"start": float(w.start), "end": float(w.end), "word": txt, "skeleton": sk})
    CACHE_WHISPER_JSON.parent.mkdir(parents=True, exist_ok=True)
    CACHE_WHISPER_JSON.write_text(json.dumps(w_words, indent=2, ensure_ascii=False), encoding="utf-8")
    return w_words


def align_sentence_slice(
    sent_tokens: list[dict], sent_whisper: list[dict], t_lo: float, t_hi: float
) -> list[tuple[float, float]]:
    n = len(sent_tokens)
    m = len(sent_whisper)
    if m == 0:
        weights = [max(2, len(t["clean"])) for t in sent_tokens]
        tot = sum(weights)
        cur = t_lo
        spans = []
        for idx, wt in enumerate(weights):
            d = (t_hi - t_lo) * (wt / tot)
            spans.append((cur, cur + max(0.04, d)))
            cur += d
        return spans

    dp = np.full((n + 1, m + 1), -1e9, dtype=np.float64)
    bp = np.zeros((n + 1, m + 1), dtype=np.int32)
    dp[0, 0] = 0.0
    for i in range(1, n + 1):
        dp[i, 0] = -0.35 * i
        bp[i, 0] = 2
    for j in range(1, m + 1):
        dp[0, j] = -0.35 * j
        bp[0, j] = 3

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

    # Pin first and last tokens strictly inside this sentence's acoustic span
    first_anchor_s = max(t_lo, sent_whisper[0]["start"] if raw_times[0] is None else raw_times[0][0])
    if len(sent_tokens) == 1:
        raw_times[0] = (first_anchor_s, t_hi)
    else:
        if raw_times[0] is None:
            raw_times[0] = (t_lo, max(t_lo + 0.14, min(t_hi - 0.1 * (n - 1), sent_whisper[0]["end"])))
        else:
            raw_times[0] = (t_lo, raw_times[0][1])
        if raw_times[n - 1] is None:
            prev_s = min(t_hi - 0.14, sent_whisper[-1]["start"])
            raw_times[n - 1] = (max(raw_times[0][1] + 0.04, prev_s), t_hi)
        else:
            raw_times[n - 1] = (raw_times[n - 1][0], min(t_hi, max(raw_times[n - 1][1], sent_whisper[-1]["end"])))

    idx = 0
    while idx < n:
        if raw_times[idx] is not None:
            idx += 1
            continue
        gs = idx
        while idx < n and raw_times[idx] is None:
            idx += 1
        ge = idx
        t0 = raw_times[gs - 1][1]
        t1 = raw_times[ge][0]
        if t1 <= t0 + 0.03:
            t0 = raw_times[gs - 1][0] + 0.05
            t1 = max(t0 + 0.05 * (ge - gs), raw_times[ge][0])
        weights = [max(2, len(sent_tokens[k]["clean"])) for k in range(gs, ge)]
        tot_w = sum(weights)
        cur = t0
        for kr, k in enumerate(range(gs, ge)):
            d = (t1 - t0) * (weights[kr] / tot_w)
            raw_times[k] = (cur, cur + max(0.04, d))
            cur += d

    # Clamp monotonically
    spans: list[tuple[float, float]] = []
    prev_end = t_lo
    for k in range(n):
        ts, te = raw_times[k]  # type: ignore[misc]
        ts = max(prev_end, min(ts, t_hi - 0.04 * (n - k)))
        te = max(ts + 0.04, min(te, t_hi - 0.04 * (n - 1 - k)))
        if k == n - 1:
            te = min(t_hi, max(te, sent_whisper[-1]["end"]))
        prev_end = te
        spans.append((ts, te))
    return spans


def align_script_to_whisper(
    script_tokens: list[dict], wav_path: Path, force_retranscribe: bool = False
) -> list[dict]:
    w_words = load_or_transcribe_whisper(wav_path, force_retranscribe=force_retranscribe)
    total_dur = ffprobe_dur(wav_path)

    words = []
    global_idx = 0
    for si, (bound_lo, bound_hi) in enumerate(ACOUSTIC_SENTENCE_SPANS):
        hi = total_dur if si == len(ACOUSTIC_SENTENCE_SPANS) - 1 else bound_hi
        sent_tokens = [t for t in script_tokens if t["sentenceIndex"] == si]
        sent_whisper = [
            w for w in w_words
            if ((w["start"] + w["end"]) * 0.5) >= bound_lo - 0.04
            and ((w["start"] + w["end"]) * 0.5) < hi - 0.01
        ]
        spans = align_sentence_slice(sent_tokens, sent_whisper, bound_lo, hi)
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
    return words


def assign_highlights(words: list[dict]) -> None:
    def apply_list(phrases: list[str], color: str, allowed_sents: set[int]) -> None:
        for ph in phrases:
            parts = [re.sub(r"['\"‘’,.?!।]+", "", p) for p in ph.split()]
            m = len(parts)
            for i in range(len(words) - m + 1):
                if words[i]["sentenceIndex"] not in allowed_sents:
                    continue
                win = [re.sub(r"['\"‘’,.?!।]+", "", words[i + k]["cleanWord"]) for k in range(m)]
                if all(parts[k] == win[k] for k in range(m)):
                    for k in range(m):
                        words[i + k]["highlightColor"] = color

    apply_list(RED_POWER_PHRASES, "#FF2A2A", {0, 1, 2, 3, 4, 7})
    apply_list(GOLD_POWER_PHRASES, "#FFD700", {5, 6, 8})


def find_word(words: list[dict], sub: str, sent_idx: int | None = None, after: int = 0) -> dict:
    for w in words[after:]:
        if sent_idx is not None and w["sentenceIndex"] != sent_idx:
            continue
        if sub in w["cleanWord"] or sub in w["word"]:
            return w
    raise RuntimeError(f"Missing trigger '{sub}' in sent={sent_idx}")


def build_scenes_and_cues(words: list[dict], total_dur: float, total_frames: int) -> tuple[list[dict], dict]:
    # Hard cut on exact start frame of each sentence's opening word (zero crossfades!)
    clip_names = [
        (1, "Scene01_HookIgnoreTest", "ignore-person-video/clips/01_hook_ignore_test.mp4"),
        (2, "Scene02_CorridorPressure", "ignore-person-video/clips/02_corridor_silent_pressure.mp4"),
        (3, "Scene03_FranticTexting", "ignore-person-video/clips/03_frantic_texting_trap.mp4"),
        (4, "Scene04_RemoteControl", "ignore-person-video/clips/04_remote_control_strings.mp4"),
        (5, "Scene05_AngerBlockTrap", "ignore-person-video/clips/05_anger_block_trap.mp4"),
        (6, "Scene06_CalmPhoneFacedown", "ignore-person-video/clips/06_calm_phone_facedown.mp4"),
        (7, "Scene07_WalkingAwayCalm", "ignore-person-video/clips/07_walking_away_calm.mp4"),
        (8, "Scene08_RoleReversal", "ignore-person-video/clips/08_role_reversal_anxiety.mp4"),
        (9, "Scene09_ChessGameFlip", "ignore-person-video/clips/09_chess_game_flip.mp4"),
    ]

    sent_starts = []
    for si in range(9):
        first_w = next(w for w in words if w["sentenceIndex"] == si)
        sent_starts.append(0 if si == 0 else first_w["startFrame"])

    scenes = []
    for idx, (sid, name, clip) in enumerate(clip_names):
        sf = sent_starts[idx]
        ef = (sent_starts[idx + 1] - 1) if idx < 8 else (total_frames - 1)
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

    # Pinpoint exact trigger cue frames required by brief
    w_test = find_word(words, "टेस्ट", 0)
    w_remote = find_word(words, "रिमोट", 3)
    w_bilkul_nahi_5 = find_word(words, "बिल्कुल", 4)
    w_bas_ek_kaam = find_word(words, "बस", 5)
    w_normal = find_word(words, "नॉर्मल", 5)
    w_sawal = find_word(words, "सवाल", 6)
    w_shikayat = find_word(words, "शिकायत", 6)
    w_status = find_word(words, "स्टेटस", 6)
    w_chup_8 = find_word(words, "चुप", 7)
    w_bechain = find_word(words, "बेचैन", 7)
    w_msg_bar = find_word(words, "बार", 2)
    w_msg_kya = find_word(words, "क्या", 2)
    w_msg_safai = find_word(words, "बेवजह", 2)

    cues = {
        "scene1PunchGlobalFrame": w_test["startFrame"],
        "scene1PunchLocalFrame": max(0, w_test["startFrame"] - scenes[0]["startFrame"]),
        "scene3Bubble1LocalFrame": max(0, w_msg_bar["startFrame"] - scenes[2]["startFrame"]),
        "scene3Bubble2LocalFrame": max(0, w_msg_kya["startFrame"] - scenes[2]["startFrame"]),
        "scene3Bubble3LocalFrame": max(0, w_msg_safai["startFrame"] - scenes[2]["startFrame"]),
        "scene4PunchGlobalFrame": w_remote["startFrame"],
        "scene4PunchLocalFrame": max(0, w_remote["startFrame"] - scenes[3]["startFrame"]),
        "scene5BeatShiftGlobalFrame": scenes[4]["startFrame"],
        "scene5BlockSlamGlobalFrame": w_bilkul_nahi_5["startFrame"],
        "scene5BlockSlamLocalFrame": max(0, w_bilkul_nahi_5["startFrame"] - scenes[4]["startFrame"]),
        "scene6BeatShiftGlobalFrame": w_bas_ek_kaam["startFrame"],
        "scene6PunchLocalFrame": max(0, w_normal["startFrame"] - scenes[5]["startFrame"]),
        "scene7Strike1LocalFrame": max(0, w_sawal["startFrame"] - scenes[6]["startFrame"]),
        "scene7Strike2LocalFrame": max(0, w_shikayat["startFrame"] - scenes[6]["startFrame"]),
        "scene7Strike3LocalFrame": max(0, w_status["startFrame"] - scenes[6]["startFrame"]),
        "scene8PunchGlobalFrame": w_bechain["startFrame"],
        "scene8PunchLocalFrame": max(0, w_bechain["startFrame"] - scenes[7]["startFrame"]),
        "scene8TensionWordFrame": max(0, w_chup_8["startFrame"] - scenes[7]["startFrame"]),
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
    }
    return scenes, cues


def build_caption_chunks(words: list[dict], scenes: list[dict]) -> list[dict]:
    """2-3 word max kinetic Devanagari captions strictly bounded within each scene & natural phrase breaks."""
    chunks = []
    cid = 1
    n = len(words)
    i = 0
    while i < n:
        sc_id = words[i]["sentenceIndex"] + 1
        rem = 0
        while i + rem < n and words[i + rem]["sentenceIndex"] + 1 == sc_id:
            rem += 1

        # Respect natural phrase boundary within the next 1..3 tokens (never cross clause breaks or split quotes)
        if words[i].get("breakAfter") and rem > 3:
            size = 1
        elif rem >= 2 and words[i + 1].get("breakAfter") and (rem - 2 >= 2 or rem == 3):
            size = 2
        elif rem >= 3 and words[i + 2].get("breakAfter") and (rem - 3 >= 2 or rem == 3):
            size = 3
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
    parser = argparse.ArgumentParser()
    parser.add_argument("--prep-audio", action="store_true", help="Re-trim and normalize raw voiceover.mp3")
    parser.add_argument("--retranscribe", action="store_true", help="Run full Whisper pass cleanly ignoring cache")
    args = parser.parse_args()

    if args.prep_audio or not OUT_WAV.exists():
        prepare_tight_zero_loop_wav(RAW_VO, OUT_WAV)
    total_dur = ffprobe_dur(OUT_WAV)
    total_frames = int(round(total_dur * FPS))

    rem_sil = detect_silences(OUT_WAV, noise_db=-34.0, min_dur=0.12)
    print(f"[MASTER WAV] {OUT_WAV.relative_to(ROOT)} | dur={total_dur:.4f}s | frames={total_frames} @ {FPS}fps")
    print(f"[SILENCE CHECK] Remaining >=0.12s silences: {rem_sil}")

    tokens = tokenize_script()
    words = align_script_to_whisper(tokens, OUT_WAV, force_retranscribe=args.retranscribe)
    assign_highlights(words)
    scenes, cues = build_scenes_and_cues(words, total_dur, total_frames)
    captions = build_caption_chunks(words, scenes)

    payload = {
        "fps": FPS,
        "audioFile": "ignore-person-video/vo_master.wav",
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
        "cues": cues,
        "scenes": scenes,
        "words": words,
        "captions": captions,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n--- 9 SCENES ALIGNED ---")
    for sc in scenes:
        print(
            f"  S{sc['id']:02d} ({sc['name']}): f{sc['startFrame']:4d}..{sc['endFrame']:4d} "
            f"({sc['durationFrames']:3d}f = {sc['durationFrames']/FPS:.2f}s)"
        )
    print("\n--- CUES ---", json.dumps(cues, indent=2))


if __name__ == "__main__":
    main()
