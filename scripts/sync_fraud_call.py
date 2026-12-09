#!/usr/bin/env python3
"""
Audio Prep, Loudness Normalization (-14 LUFS, TP -1.5 dB), Pause Tightener,
and Exact Devanagari Word-Level Sync for FraudCallShort (`30fps`).

Outputs:
  1. `public/fraud-call/vo_master.wav` (loudness-normalized 44.1kHz PCM WAV)
  2. `src/data/fraud_call_timeline.json` (totalDurationSec, totalFrames, words, captions, scenes, cues)

Usage:
  python scripts/sync_fraud_call.py --tighten
  python scripts/sync_fraud_call.py --input public/fraud-call/vo.mp3 --model small
"""
from __future__ import annotations

import argparse
import json
import math
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
FFMPEG_BUNDLED = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
FFPROBE_BUNDLED = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"
FFMPEG = str(FFMPEG_BUNDLED if FFMPEG_BUNDLED.exists() else "ffmpeg")
FFPROBE = str(FFPROBE_BUNDLED if FFPROBE_BUNDLED.exists() else "ffprobe")

FPS = 30

# Exact verified Devanagari script (6 sentences, 8 scene beats)
SCRIPT_SENTENCES = [
    "अनजान नंबर से कॉल उठाते ही अगर सामने से तीन सेकंड तक कोई आवाज़ न आए, तो भूलकर भी 'हेलो' मत बोलना!",
    "ज़्यादातर लोग इसे नेटवर्क की दिक्कत समझकर बार-बार 'हेलो-हेलो' बोलते हैं—और यहीं एक स्मार्ट जाल में फँस जाते हैं।",
    "असल में दूसरी तरफ़ कोई इंसान नहीं, बल्कि एक ऑटोमेटेड बॉट होता है।",
    "जैसे ही वह आपकी आवाज़ सुनता है, सिस्टम आपके नंबर को 'एक्टिव' मार्क कर देता है—और आपका नंबर स्पैम और स्कैम कॉल्स की लिस्ट में चला जाता है।",
    "इसलिए अगली बार अनजान कॉल पर सन्नाटा मिले, तो तीन सेकंड चुप रहिए—बॉट होगा तो कॉल खुद कट जाएगी।",
    "क्या आपके पास भी ऐसे कॉल्स आते हैं?",
]

# Highlight color mapping for viral Devanagari captions
RED_HIGHLIGHT_PHRASES = [
    "'हेलो' मत बोलना",
    "हेलो मत बोलना",
    "स्मार्ट जाल",
    "ऑटोमेटेड बॉट",
    "एक्टिव",
    "स्पैम",
    "स्कैम कॉल्स",
]
GOLD_HIGHLIGHT_PHRASES = [
    "तीन सेकंड",
    "अनजान नंबर",
    "चुप रहिए",
]
GREEN_HIGHLIGHT_PHRASES = [
    "कॉल खुद कट जाएगी",
]


def resolve_input_audio(explicit_path: str | None) -> Path:
    if explicit_path:
        p = Path(explicit_path)
        return p if p.is_absolute() else ROOT / p
    candidates = [
        ROOT / "public" / "fraud-call" / "vo.mp3",
        ROOT / "public" / "fraud-call" / "voiceover.mp3",
        ROOT / "public" / "fraud-call" / "voiceoer.mp3",
        ROOT / "raw-assets" / "fraud-call" / "voiceover.mp3",
        ROOT / "raw-assets" / "fraud-call" / "voiceoer.mp3",
        ROOT / "public" / "assets" / "vo.mp3",
    ]
    for c in candidates:
        if c.exists():
            return c
    raise FileNotFoundError(f"Could not locate source voiceover in: {candidates}")


def ffprobe_info(audio_path: Path) -> dict:
    raw = subprocess.check_output(
        [
            FFPROBE,
            "-v",
            "quiet",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(audio_path),
        ],
        text=True,
        encoding="utf-8",
    )
    return json.loads(raw)


def apply_pcm_edge_fade(wav_path: Path, sample_rate: int = 44100, fade_ms: float = 5.0) -> None:
    with wave.open(str(wav_path), "rb") as w:
        params = w.getparams()
        frames = w.readframes(w.getnframes())
    samples = np.frombuffer(frames, dtype=np.int16).astype(np.float32)
    n = len(samples)
    fade_n = min(int(sample_rate * fade_ms / 1000.0), n // 3)
    if fade_n > 1:
        ramp = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)
        samples[:fade_n] *= ramp
        samples[-fade_n:] *= ramp[::-1]
    out_bytes = np.clip(np.round(samples), -32768, 32767).astype(np.int16).tobytes()
    with wave.open(str(wav_path), "wb") as w:
        w.setparams(params)
        w.writeframes(out_bytes)


def detect_silences(audio_path: Path, noise_db: float = -34.0, min_dur: float = 0.105) -> list[tuple[float, float]]:
    proc = subprocess.run(
        [
            FFMPEG,
            "-i",
            str(audio_path),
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
    total_dur = float(ffprobe_info(audio_path)["format"]["duration"])
    silences = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else total_dur
        if e - s >= min_dur - 0.005:
            silences.append((s, e))
    return silences


def prepare_master_wav(
    src_audio: Path,
    out_wav: Path,
    tighten: bool,
    atempo: float,
    max_pause: float = 0.10,
    target_pause: float = 0.075,
    tail_pad: float = 0.10,
) -> Path:
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    tmp_dir = ROOT / ".remotion-tmp" / "sync-fraud-call"
    shutil.rmtree(tmp_dir, ignore_errors=True)
    tmp_dir.mkdir(parents=True, exist_ok=True)

    probe = ffprobe_info(src_audio)
    raw_dur = float(probe["format"]["duration"])
    print(f"[FFPROBE] Source: {src_audio.relative_to(ROOT)} | duration={raw_dur:.3f}s")

    if not tighten:
        # Preserve original timing while normalizing loudness to -14 LUFS / TP -1.5 dB
        # Also trim trailing dead silence beyond 0.12s using silencedetect if present
        silences = detect_silences(src_audio, noise_db=-36.0, min_dur=0.12)
        trim_end = raw_dur
        if silences and silences[-1][1] >= raw_dur - 0.04:
            trim_end = min(raw_dur, silences[-1][0] + min(tail_pad, 0.12))
        af = f"atrim=0:{trim_end:.4f},asetpts=PTS-STARTPTS,loudnorm=I=-14:TP=-1.5:LRA=7"
        subprocess.run(
            [
                FFMPEG,
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(src_audio),
                "-af",
                af,
                "-ac",
                "1",
                "-ar",
                "44100",
                "-acodec",
                "pcm_s16le",
                str(out_wav),
            ],
            check=True,
        )
        shutil.rmtree(tmp_dir, ignore_errors=True)
        return out_wav

    # Tighten mode: cut all silent pauses > max_pause down to target_pause, remove leading & trailing dead air
    silences = detect_silences(src_audio, noise_db=-34.0, min_dur=max_pause + 0.005)
    print(f"[TIGHTEN] Found {len(silences)} silence region(s) > {max_pause:.2f}s")

    speech_pad = 0.015
    windows: list[tuple[float, float, float]] = []  # (raw_start, raw_end, pause_before)
    cursor = 0.0

    # If audio starts with silence, start cleanly just 0.015s before first speech
    if silences and silences[0][0] <= 0.04:
        cursor = max(0.0, silences[0][1] - 0.015)
        sil_iter = silences[1:]
    else:
        sil_iter = silences

    for s_start, s_end in sil_iter:
        # Check if this is trailing silence at EOF
        if s_end >= raw_dur - 0.04:
            burst_end = min(raw_dur, s_start + 0.025)
            if burst_end - cursor > 0.05:
                windows.append((max(0.0, cursor - (speech_pad if windows else 0.0)), burst_end, 0.0 if not windows else target_pause))
            cursor = raw_dur
            break

        burst_end = min(raw_dur, s_start + speech_pad)
        if burst_end - cursor > 0.04:
            raw_s = max(0.0, cursor - (speech_pad if windows else 0.0))
            pause_b = 0.015 if not windows else target_pause
            windows.append((raw_s, burst_end, pause_b))
        cursor = max(cursor, s_end)

    if raw_dur - cursor > 0.05:
        raw_s = max(0.0, cursor - (speech_pad if windows else 0.0))
        windows.append((raw_s, raw_dur, 0.015 if not windows else target_pause))

    gap_wav = tmp_dir / "gap.wav"
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=mono",
            "-t",
            f"{target_pause:.4f}",
            "-acodec",
            "pcm_s16le",
            str(gap_wav),
        ],
        check=True,
    )

    lead_wav = tmp_dir / "lead.wav"
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=mono",
            "-t",
            "0.0150",
            "-acodec",
            "pcm_s16le",
            str(lead_wav),
        ],
        check=True,
    )

    pad_wav = tmp_dir / "tail_pad.wav"
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "anullsrc=r=44100:cl=mono",
            "-t",
            f"{tail_pad:.4f}",
            "-acodec",
            "pcm_s16le",
            str(pad_wav),
        ],
        check=True,
    )

    concat_entries: list[str] = []
    for idx, (rs, re_t, pb) in enumerate(windows):
        if idx == 0 and pb > 0:
            concat_entries.append(f"file '{lead_wav.as_posix()}'")
        elif idx > 0:
            concat_entries.append(f"file '{gap_wav.as_posix()}'")

        seg_wav = tmp_dir / f"seg_{idx:02d}.wav"
        af_chain = (
            f"atrim=start={rs:.4f}:end={re_t:.4f},asetpts=PTS-STARTPTS"
            if abs(atempo - 1.0) < 0.001
            else f"atrim=start={rs:.4f}:end={re_t:.4f},asetpts=PTS-STARTPTS,atempo={atempo:.4f}"
        )
        subprocess.run(
            [
                FFMPEG,
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(src_audio),
                "-af",
                af_chain,
                "-ac",
                "1",
                "-ar",
                "44100",
                "-acodec",
                "pcm_s16le",
                str(seg_wav),
            ],
            check=True,
        )
        apply_pcm_edge_fade(seg_wav, 44100, fade_ms=5.0)
        concat_entries.append(f"file '{seg_wav.as_posix()}'")

    concat_entries.append(f"file '{pad_wav.as_posix()}'")
    concat_txt = tmp_dir / "concat.txt"
    concat_txt.write_text("\n".join(concat_entries), encoding="utf-8")

    joined_wav = tmp_dir / "joined.wav"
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
            "-acodec",
            "pcm_s16le",
            str(joined_wav),
        ],
        check=True,
    )

    # Loudness-normalize to -14 LUFS, TP -1.5 dB
    subprocess.run(
        [
            FFMPEG,
            "-y",
            "-loglevel",
            "error",
            "-i",
            str(joined_wav),
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=7",
            "-ac",
            "1",
            "-ar",
            "44100",
            "-acodec",
            "pcm_s16le",
            str(out_wav),
        ],
        check=True,
    )

    shutil.rmtree(tmp_dir, ignore_errors=True)
    return out_wav


# Rough Devanagari -> Latin phonetic transliterator for resilient Whisper<->Script matching
DEV_MAP = {
    "अ": "a", "आ": "aa", "इ": "i", "ई": "ee", "उ": "u", "ऊ": "oo", "ऋ": "ri",
    "ए": "e", "ऐ": "ai", "ओ": "o", "औ": "au",
    "ा": "a", "ि": "i", "ी": "ee", "ु": "u", "ू": "oo", "ृ": "ri",
    "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e",
    "ं": "n", "ँ": "n", "ः": "h", "्": "", "़": "",
    "क": "k", "ख": "kh", "ग": "g", "घ": "gh", "ङ": "n",
    "च": "ch", "छ": "chh", "ज": "j", "झ": "jh", "ञ": "n",
    "ट": "t", "ठ": "th", "ड": "d", "ढ": "dh", "ण": "n",
    "त": "t", "थ": "th", "द": "d", "ध": "dh", "न": "n",
    "प": "p", "फ": "ph", "ब": "b", "भ": "bh", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "v",
    "श": "sh", "ष": "sh", "स": "s", "ह": "h",
    "क़": "q", "ख़": "kh", "ग़": "gh", "ज़": "z", "ड़": "r", "ढ़": "rh", "फ़": "f",
}


def devanagari_skeleton(text: str) -> str:
    # Split hyphenated tokens cleanly or strip punctuation
    cleaned = re.sub(r"[\s'\"“”‘’—\-,.?!।]+", "", text.lower())
    out = []
    for ch in cleaned:
        if ch in DEV_MAP:
            out.append(DEV_MAP[ch])
        elif ch.isalnum():
            out.append(ch)
    s = "".join(out)
    # Collapse doubled letters and normalize common phonetic equivalents
    s = re.sub(r"ph", "f", s)
    s = re.sub(r"v", "w", s)
    s = re.sub(r"z", "j", s)
    s = re.sub(r"(.)\1+", r"\1", s)
    return s


def lev_sim(a: str, b: str) -> float:
    if not a and not b:
        return 1.0
    if not a or not b:
        return 0.0
    m, n = len(a), len(b)
    dp = list(range(n + 1))
    for i in range(1, m + 1):
        prev = dp[0]
        dp[0] = i
        for j in range(1, n + 1):
            cur = dp[j]
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[j] = min(dp[j] + 1, dp[j - 1] + 1, prev + cost)
            prev = cur
    return 1.0 - dp[n] / max(m, n)


def tokenize_script() -> list[dict]:
    """
    Tokenizes verified Devanagari script into spoken words while keeping exact
    punctuation attached cleanly for captions and splitting hyphenated compounds
    like 'हेलो-हेलो' or 'है—और' cleanly.
    """
    tokens = []
    idx = 0
    for s_idx, sent in enumerate(SCRIPT_SENTENCES):
        # Replace em-dash between words with space so "हैं—और", "रहिए—बॉट", "है—और" split cleanly
        normalized = sent.replace("—", " ")
        for raw_w in normalized.split():
            # Split 'हेलो-हेलो' into two spoken words for accurate word-level sync while keeping clean text
            if "-" in raw_w and not raw_w.startswith("-") and not raw_w.endswith("-"):
                parts = raw_w.split("-")
                for pi, part in enumerate(parts):
                    disp = part if pi < len(parts) - 1 else part
                    clean = re.sub(r"^['\"‘’]+|['\"‘’,.?!।]+$", "", disp)
                    tokens.append(
                        {
                            "index": idx,
                            "sentenceIndex": s_idx,
                            "display": disp,
                            "clean": clean,
                            "skeleton": devanagari_skeleton(clean),
                        }
                    )
                    idx += 1
            else:
                clean = re.sub(r"^['\"‘’]+|['\"‘’,.?!।]+$", "", raw_w)
                tokens.append(
                    {
                        "index": idx,
                        "sentenceIndex": s_idx,
                        "display": raw_w,
                        "clean": clean,
                        "skeleton": devanagari_skeleton(clean),
                    }
                )
                idx += 1
    return tokens


def transcribe_whisper_words(wav_path: Path, model_size: str = "small") -> list[dict]:
    print(f"[WHISPER] Loading faster-whisper model '{model_size}' on CPU...")
    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    prompt = " ".join(SCRIPT_SENTENCES)
    segments, info = model.transcribe(
        str(wav_path),
        language="hi",
        initial_prompt=prompt,
        word_timestamps=True,
        vad_filter=False,
    )
    raw_words = []
    for seg in segments:
        if seg.words:
            for w in seg.words:
                txt = w.word.strip()
                if not txt:
                    continue
                raw_words.append(
                    {
                        "word": txt,
                        "skeleton": devanagari_skeleton(txt),
                        "start": float(w.start),
                        "end": float(w.end),
                    }
                )
    print(f"[WHISPER] Extracted {len(raw_words)} word timestamp tokens (lang={info.language}, dur={info.duration:.3f}s)")
    return raw_words


def align_script_to_whisper(
    script_tokens: list[dict], whisper_words: list[dict], wav_path: Path
) -> list[dict]:
    """
    Monotonic DP alignment (Needleman-Wunsch style) mapping Whisper's timed word tokens
    onto the exact verified Devanagari script tokens, followed by interpolation for any
    unmatched/merged words and RMS valley snapping.
    """
    n = len(script_tokens)
    m = len(whisper_words)

    if m == 0:
        raise RuntimeError("Whisper returned zero word tokens!")

    # DP score matrix: align script[0..n-1] to whisper[0..m-1]
    neg_inf = -1e9
    dp = np.full((n + 1, m + 1), neg_inf, dtype=np.float64)
    bp = np.zeros((n + 1, m + 1), dtype=np.int8)  # 1: match, 2: skip script, 3: skip whisper
    dp[0, 0] = 0.0
    for i in range(1, n + 1):
        dp[i, 0] = dp[i - 1, 0] - 0.35
        bp[i, 0] = 2
    for j in range(1, m + 1):
        dp[0, j] = dp[0, j - 1] - 0.35
        bp[0, j] = 3

    for i in range(1, n + 1):
        sk_s = script_tokens[i - 1]["skeleton"]
        pos_s = i / n
        for j in range(1, m + 1):
            sk_w = whisper_words[j - 1]["skeleton"]
            pos_w = j / m
            sim = lev_sim(sk_s, sk_w)
            pos_pen = abs(pos_s - pos_w) * 0.45
            match_score = dp[i - 1, j - 1] + (sim * 1.4 - 0.25 - pos_pen)
            skip_s = dp[i - 1, j] - 0.35
            skip_w = dp[i, j - 1] - 0.35

            best = match_score
            act = 1
            if skip_s > best:
                best = skip_s
                act = 2
            if skip_w > best:
                best = skip_w
                act = 3
            dp[i, j] = best
            bp[i, j] = act

    # Backtrack
    matches: dict[int, list[int]] = {}
    i, j = n, m
    while i > 0 or j > 0:
        act = bp[i, j]
        if act == 1:
            if lev_sim(script_tokens[i - 1]["skeleton"], whisper_words[j - 1]["skeleton"]) >= 0.30:
                matches.setdefault(i - 1, []).append(j - 1)
            i -= 1
            j -= 1
        elif act == 2:
            i -= 1
        else:
            j -= 1

    # Load 10ms RMS grid for acoustic sanity & tail verification
    with wave.open(str(wav_path), "rb") as w:
        sr = w.getframerate()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    total_dur = len(pcm) / sr
    step = int(sr * 0.01)
    rms = np.array([math.sqrt(float(np.mean(pcm[k : k + step] ** 2))) for k in range(0, len(pcm) - step, step)])

    # Find actual first and last active acoustic energy (> 0.015 RMS)
    active_bins = np.where(rms > 0.015)[0]
    first_speech_sec = float(active_bins[0] * 0.01) if len(active_bins) else 0.0
    last_speech_sec = float((active_bins[-1] + 1) * 0.01) if len(active_bins) else total_dur

    # Assign raw matched times, then fill gaps proportionally by Devanagari character length
    raw_times: list[tuple[float, float] | None] = [None] * n
    for si, w_idxs in matches.items():
        w0 = whisper_words[min(w_idxs)]
        w1 = whisper_words[max(w_idxs)]
        raw_times[si] = (w0["start"], max(w0["start"] + 0.04, w1["end"]))

    # Anchor start & end safely
    if raw_times[0] is None:
        raw_times[0] = (first_speech_sec, first_speech_sec + 0.25)
    if raw_times[n - 1] is None:
        raw_times[n - 1] = (max(first_speech_sec, last_speech_sec - 0.28), last_speech_sec)

    # Interpolate any unmatched spans proportionally by word weight
    idx = 0
    while idx < n:
        if raw_times[idx] is not None:
            idx += 1
            continue
        gap_start = idx
        while idx < n and raw_times[idx] is None:
            idx += 1
        gap_end = idx  # first matched index after gap
        t0 = raw_times[gap_start - 1][1]
        t1 = raw_times[gap_end][0]
        if t1 <= t0 + 0.03:
            # Steal slightly from neighbors if collapsed
            t0 = raw_times[gap_start - 1][0] + 0.08
            t1 = max(t0 + 0.06 * (gap_end - gap_start), raw_times[gap_end][0])
        weights = [max(2, len(script_tokens[k]["clean"])) for k in range(gap_start, gap_end)]
        tot_w = sum(weights)
        cur = t0
        for k_rel, k in enumerate(range(gap_start, gap_end)):
            dur = (t1 - t0) * (weights[k_rel] / tot_w)
            raw_times[k] = (cur, cur + max(0.04, dur))
            cur += dur

    # Enforce strict monotonic non-overlapping times
    aligned = []
    prev_end = 0.0
    for k in range(n):
        ts, te = raw_times[k]
        ts = max(prev_end, min(ts, total_dur - 0.05))
        te = max(ts + 0.04, min(te, total_dur))
        if k == n - 1:
            te = max(te, min(total_dur - 0.02, last_speech_sec))
        prev_end = te
        tok = script_tokens[k]
        sf = int(round(ts * FPS))
        ef = max(sf + 1, int(round(te * FPS)))
        aligned.append(
            {
                "index": k,
                "word": tok["display"],
                "cleanWord": tok["clean"],
                "sentenceIndex": tok["sentenceIndex"],
                "startSec": round(ts, 3),
                "endSec": round(te, 3),
                "startFrame": sf,
                "endFrame": ef,
            }
        )
    return aligned


def find_word_idx(words: list[dict], substr: str, after: int = 0) -> int:
    for i in range(after, len(words)):
        if substr in words[i]["word"] or substr in words[i]["cleanWord"]:
            return i
    raise RuntimeError(f"Trigger word '{substr}' not found after index {after}")


def assign_highlight_color(words: list[dict]) -> None:
    """Marks high-impact trigger words with Red (#FF3B30), Gold (#FACC15), or Green (#22C55E)."""
    for w in words:
        w["highlightColor"] = None

    # Build normalized sliding checks over tokens
    phrase_rules = (
        [(p, "#FF3B30") for p in RED_HIGHLIGHT_PHRASES]
        + [(p, "#FACC15") for p in GOLD_HIGHLIGHT_PHRASES]
        + [(p, "#22C55E") for p in GREEN_HIGHLIGHT_PHRASES]
    )

    for phrase, color in phrase_rules:
        p_parts = [re.sub(r"['\"‘’,.?!।]+", "", x) for x in phrase.split()]
        m = len(p_parts)
        for i in range(len(words) - m + 1):
            window_cleans = [re.sub(r"['\"‘’,.?!।]+", "", words[i + k]["cleanWord"]) for k in range(m)]
            if all(p_parts[k] == window_cleans[k] for k in range(m)):
                for k in range(m):
                    words[i + k]["highlightColor"] = color


def build_caption_chunks(words: list[dict], scenes: list[dict]) -> list[dict]:
    """
    Groups words into punchy 2-3 word chunks strictly respecting scene boundaries
    and high-impact phrase integrity so captions never break awkwardly.
    """
    # Map each word to its scene index
    word_scene: list[int] = []
    for w in words:
        mid_f = (w["startFrame"] + w["endFrame"]) // 2
        sc_id = scenes[-1]["id"]
        for sc in scenes:
            if sc["startFrame"] <= mid_f <= sc["endFrame"]:
                sc_id = sc["id"]
                break
        word_scene.append(sc_id)

    chunks = []
    i = 0
    cid = 1
    n = len(words)
    while i < n:
        sc_id = word_scene[i]
        # Count remaining words in current scene so we never leave a 1-word orphan (split 4 -> 2+2)
        rem = 0
        while i + rem < n and word_scene[i + rem] == sc_id:
            rem += 1

        if rem <= 3:
            size = rem
        elif rem == 4:
            size = 2
        else:
            size = 3
            # Prefer ending chunk on comma/sentence punctuation if word 2 ends with punctuation
            if re.search(r"[,।?!]$", words[i + 1]["word"]) and rem - 2 >= 2:
                size = 2
            elif (
                len(words[i]["cleanWord"]) + len(words[i + 1]["cleanWord"]) + len(words[i + 2]["cleanWord"]) > 18
                and rem - 2 >= 2
            ):
                size = 2
            # Keep highlight pairs together if splitting mid-highlight
            elif words[i + size - 1]["highlightColor"] and words[i + size]["highlightColor"] == words[i + size - 1]["highlightColor"]:
                if words[i]["highlightColor"] != words[i + 2]["highlightColor"] and rem - 2 >= 2:
                    size = 2

        slice_w = words[i : i + size]
        start_f = slice_w[0]["startFrame"]
        # Hold caption until next chunk starts (up to 6 frames gap) or scene end
        next_start = words[i + size]["startFrame"] if i + size < n and word_scene[i + size] == sc_id else slice_w[-1]["endFrame"] + 3
        end_f = max(slice_w[-1]["endFrame"], min(next_start - 1, slice_w[-1]["endFrame"] + 6))

        chunks.append(
            {
                "id": cid,
                "sceneId": sc_id,
                "text": " ".join(w["word"] for w in slice_w),
                "startSec": slice_w[0]["startSec"],
                "endSec": round(end_f / FPS, 3),
                "startFrame": start_f,
                "endFrame": end_f,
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


def build_scenes_and_cues(words: list[dict], total_duration_sec: float, total_frames: int) -> tuple[list[dict], dict]:
    # Locate exact spoken trigger anchors in sequence
    i_s1_start = 0  # "अनजान"
    i_s1_three = find_word_idx(words, "तीन", 0)
    i_s1_hello_warn = find_word_idx(words, "भूलकर", i_s1_three)
    i_s1_end = find_word_idx(words, "बोलना", i_s1_hello_warn)

    i_s2_start = find_word_idx(words, "ज़्यादातर", i_s1_end)
    i_s2_end = find_word_idx(words, "हैं", i_s2_start + 5)

    i_s3_start = find_word_idx(words, "और", i_s2_end)
    i_s3_end = find_word_idx(words, "हैं", i_s3_start + 3)

    i_s4_start = find_word_idx(words, "असल", i_s3_end)
    i_s4_end = find_word_idx(words, "है", i_s4_start + 5)

    i_s5_start = find_word_idx(words, "जैसे", i_s4_end)
    i_s5_active = find_word_idx(words, "एक्टिव", i_s5_start)
    i_s5_end = find_word_idx(words, "है", i_s5_active + 1)

    i_s6_start = find_word_idx(words, "और", i_s5_end)
    i_s6_end = find_word_idx(words, "है", i_s6_start + 5)

    i_s7_start = find_word_idx(words, "इसलिए", i_s6_end)
    i_s7_three = find_word_idx(words, "तीन", i_s7_start)
    i_s7_call_end = find_word_idx(words, "कॉल", i_s7_three + 2)
    i_s7_end = find_word_idx(words, "जाएगी", i_s7_call_end)

    i_s8_start = find_word_idx(words, "क्या", i_s7_end)

    def mid_cut(w_prev_idx: int, w_next_idx: int) -> int:
        t_mid = 0.5 * (words[w_prev_idx]["endSec"] + words[w_next_idx]["startSec"])
        return max(words[w_prev_idx]["endFrame"], min(words[w_next_idx]["startFrame"], int(round(t_mid * FPS))))

    c1_2 = mid_cut(i_s1_end, i_s2_start)
    c2_3 = mid_cut(i_s2_end, i_s3_start)
    c3_4 = mid_cut(i_s3_end, i_s4_start)
    c4_5 = mid_cut(i_s4_end, i_s5_start)
    c5_6 = mid_cut(i_s5_end, i_s6_start)
    c6_7 = mid_cut(i_s6_end, i_s7_start)
    c7_8 = mid_cut(i_s7_end, i_s8_start)

    specs = [
        (1, "Scene01_TrapCall", "fraud-call/clips/01_frame0_trap_call.mp4", 0, c1_2 - 1),
        (2, "Scene02_HelloNetwork", "fraud-call/clips/02_hello_network.mp4", c1_2, c2_3 - 1),
        (3, "Scene03_SmartTrap", "fraud-call/clips/03_smart_trap.mp4", c2_3, c3_4 - 1),
        (4, "Scene04_AutomatedBot", "fraud-call/clips/04_automated_bot.mp4", c3_4, c4_5 - 1),
        (5, "Scene05_ActiveLock", "fraud-call/clips/05_active_lock.mp4", c4_5, c5_6 - 1),
        (6, "Scene06_SpamSwarm", "fraud-call/clips/06_spam_swarm.mp4", c5_6, c6_7 - 1),
        (7, "Scene07_CalmSilence", "fraud-call/clips/07_calm_silence.mp4", c6_7, c7_8 - 1),
        (8, "Scene08_OutroQuestion", "fraud-call/clips/08_outro_question.mp4", c7_8, total_frames - 1),
    ]

    scenes = []
    for sid, name, clip, sf, ef in specs:
        scenes.append(
            {
                "id": sid,
                "name": name,
                "clip": clip,
                "startFrame": sf,
                "endFrame": ef,
                "durationFrames": ef - sf + 1,
                "startSec": round(sf / FPS, 3),
                "endSec": round((ef + 1) / FPS, 3),
            }
        )

    cues = {
        "scene1HelloWarnGlobalFrame": words[i_s1_hello_warn]["startFrame"],
        "scene1HelloWarnLocalFrame": max(0, words[i_s1_hello_warn]["startFrame"] - scenes[0]["startFrame"]),
        "scene5ActiveGlobalFrame": words[i_s5_active]["startFrame"],
        "scene5ActiveLocalFrame": max(0, words[i_s5_active]["startFrame"] - scenes[4]["startFrame"]),
        "scene7CountdownGlobalFrame": words[i_s7_three]["startFrame"],
        "scene7CountdownLocalFrame": max(0, words[i_s7_three]["startFrame"] - scenes[6]["startFrame"]),
        "scene7CallEndGlobalFrame": words[i_s7_call_end]["startFrame"],
        "scene7CallEndLocalFrame": max(0, words[i_s7_call_end]["startFrame"] - scenes[6]["startFrame"]),
        "finalWordEndSec": words[-1]["endSec"],
        "finalWordEndFrame": words[-1]["endFrame"],
        "totalDurationSec": round(total_duration_sec, 4),
        "totalFrames": total_frames,
    }
    return scenes, cues


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", default=None, help="Source voiceover path")
    parser.add_argument("--out-wav", default="public/fraud-call/vo_master.wav", help="Output master WAV path")
    parser.add_argument("--out-json", default="src/data/fraud_call_timeline.json", help="Output timeline JSON path")
    parser.add_argument("--tighten", action="store_true", help="Remove pauses > 0.10s and speed up by --rate")
    parser.add_argument("--rate", type=float, default=1.06, help="atempo rate when --tighten is active (default 1.06)")
    parser.add_argument("--model", default="small", help="faster-whisper model size (default small)")
    args = parser.parse_args()

    src_audio = resolve_input_audio(args.input)
    out_wav = Path(args.out_wav) if Path(args.out_wav).is_absolute() else ROOT / args.out_wav
    out_json = Path(args.out_json) if Path(args.out_json).is_absolute() else ROOT / args.out_json

    prepare_master_wav(src_audio, out_wav, tighten=args.tighten, atempo=args.rate)

    master_probe = ffprobe_info(out_wav)
    total_dur = float(master_probe["format"]["duration"])
    total_frames = int(math.ceil(total_dur * FPS))
    print(f"[MASTER WAV] {out_wav.relative_to(ROOT)} | duration={total_dur:.4f}s | {total_frames} frames @ {FPS}fps")

    # Verify remaining silences in vo_master.wav
    rem_sil = detect_silences(out_wav, noise_db=-36.0, min_dur=0.10)
    print(f"[SILENCE CHECK] Remaining silences >= 0.10s: {rem_sil}")

    raw_whisper = transcribe_whisper_words(out_wav, model_size=args.model)
    print("\n--- RAW WHISPER WORDS ---")
    for idx, rw in enumerate(raw_whisper):
        print(f"  {idx:02d}: {rw['start']:6.3f} -> {rw['end']:6.3f} | {rw['word']}")

    script_tokens = tokenize_script()
    words = align_script_to_whisper(script_tokens, raw_whisper, out_wav)
    assign_highlight_color(words)
    scenes, cues = build_scenes_and_cues(words, total_dur, total_frames)
    captions = build_caption_chunks(words, scenes)

    # Ensure hard cut <= 0.15s after final word ("आते हैं?")
    trailing_gap = total_dur - words[-1]["endSec"]
    if trailing_gap > 0.15:
        print(f"[TRIM TAIL] Trimming trailing gap {trailing_gap:.3f}s -> 0.10s")
        target_end = words[-1]["endSec"] + 0.10
        trimmed_tmp = out_wav.with_suffix(".trim.wav")
        subprocess.run(
            [
                FFMPEG,
                "-y",
                "-loglevel",
                "error",
                "-i",
                str(out_wav),
                "-af",
                f"atrim=0:{target_end:.4f},asetpts=PTS-STARTPTS",
                "-acodec",
                "pcm_s16le",
                str(trimmed_tmp),
            ],
            check=True,
        )
        shutil.move(str(trimmed_tmp), str(out_wav))
        total_dur = float(ffprobe_info(out_wav)["format"]["duration"])
        total_frames = int(math.ceil(total_dur * FPS))
        scenes[-1]["endFrame"] = total_frames - 1
        scenes[-1]["durationFrames"] = scenes[-1]["endFrame"] - scenes[-1]["startFrame"] + 1
        scenes[-1]["endSec"] = round(total_frames / FPS, 3)
        cues["totalDurationSec"] = round(total_dur, 4)
        cues["totalFrames"] = total_frames

    payload = {
        "fps": FPS,
        "tightened": bool(args.tighten),
        "atempo": args.rate if args.tighten else 1.0,
        "audioFile": "fraud-call/vo_master.wav",
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
        "cues": cues,
        "scenes": scenes,
        "words": words,
        "captions": captions,
    }

    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")

    print("\n--- ALIGNED SCENES ---")
    for sc in scenes:
        print(f"  Scene {sc['id']:02d} ({sc['name']}): {sc['startFrame']}..{sc['endFrame']} ({sc['durationFrames']}f, {sc['startSec']:.2f}s..{sc['endSec']:.2f}s)")
    print(f"\n[DONE] Wrote {out_json.relative_to(ROOT)} ({len(words)} words, {len(captions)} captions, {total_frames}f @ {FPS}fps)")


if __name__ == "__main__":
    main()
