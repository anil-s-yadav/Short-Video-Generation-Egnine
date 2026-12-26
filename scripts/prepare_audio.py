#!/usr/bin/env python3
"""
Universal Multi-PC Audio Tightener, Normalized Loop Cutter & Verified `script.txt` Aligner.

Reads raw voiceover + optional `script.txt` inside `raw-assets/<slug>/` or `public/<slug>/`:
  - Tightens all internal dead silences > max_pause (0.12s) down to ~0.08s
  - Cuts cleanly at 0ms leading edge and 0ms trailing word end (zero fade-out for instant replay loop)
  - Loudness-normalizes to -14 LUFS (TP -1.0 dB) into `public/<slug>/vo_master.wav`
  - Runs faster-whisper with hardware-matched compute (`cuda float16` or multi-threaded `cpu int8`),
    automatically using `base` when `script.txt` is supplied (~4x faster) and aligning exact
    timestamps cleanly against your verified Devanagari / Latin text via DP sequence alignment.
  - Outputs `src/data/<slug>_timeline.json` at 30fps (default) + updates `episode.config.json`.

Usage:
  python scripts/prepare_audio.py <slug> [--fps=30] [--max-pause=0.12] [--target-pause=0.08]
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import wave
from pathlib import Path
from typing import Any

from pathlib import Path
from typing import Any

import numpy as np

from prepare_clips import find_full_ffmpeg

ROOT = Path(__file__).resolve().parent.parent

DEFAULT_RED_WORDS = {"गलत", "नहीं", "नफ़रत", "दुश्मन", "फेल", "ट्रैप", "इग्नोर", "खोया", "दिक्कत", "बॉट", "ख़तरनाक", "FAIL", "STOP", "TRAP"}
DEFAULT_GOLD_WORDS = {"क़रीब", "मदद", "वफ़ादार", "दोस्त", "ख़ास", "दिमाग़", "सलाह", "राय", "मदद माँगो", "असली", "कंट्रोल", "ट्रिक", "साइकोलॉजी"}


# Cross-script phonetic skeleton map (Devanagari + Urdu/Arabic -> shared Latin consonants)
_PHONETIC_MAP = str.maketrans({
    # Devanagari single-codepoint consonants & base vowels
    "क": "k", "ख": "k", "ग": "g", "घ": "g", "ङ": "n",
    "च": "c", "छ": "c", "ज": "j", "झ": "j", "ञ": "n",
    "ट": "t", "ठ": "t", "ड": "d", "ढ": "d", "ण": "n",
    "त": "t", "थ": "t", "द": "d", "ध": "d", "न": "n",
    "प": "p", "फ": "f", "ब": "b", "भ": "b", "म": "m",
    "य": "y", "र": "r", "ल": "l", "व": "w", "श": "s", "ष": "s", "स": "s", "ह": "h",
    "अ": "a", "आ": "a", "इ": "i", "ई": "i", "उ": "u", "ऊ": "u", "ए": "e", "ऐ": "e", "ओ": "o", "औ": "o",
    # Urdu / Perso-Arabic consonants
    "ب": "b", "پ": "p", "ت": "t", "ٹ": "t", "ث": "s", "ج": "j", "چ": "c", "ح": "h", "خ": "k",
    "د": "d", "ڈ": "d", "ذ": "z", "ر": "r", "ڑ": "r", "ز": "z", "ژ": "z", "س": "s", "ش": "s",
    "ص": "s", "ض": "z", "ط": "t", "ظ": "z", "ع": "a", "غ": "g", "ف": "f", "ق": "k",
    "ک": "k", "گ": "g", "ل": "l", "م": "m", "ن": "n", "ں": "n", "و": "w", "ہ": "h", "ھ": "h",
    "ی": "y", "ے": "y", "ئ": "y", "ا": "a", "آ": "a", "أ": "a",
})

_STRIP_DIACRITICS_RE = re.compile(
    r"[\u0900-\u0903\u093a-\u094f\u0951-\u0957\u0962-\u0963\u064b-\u065f\u0670\u06d6-\u06ed।,\.\?!\"'—–\-:;()\[\]{}\s]+"
)


def normalize_phonetic(w: str) -> str:
    s = w.lower().strip()
    for a, b in (("क़", "क"), ("ख़", "ख"), ("ग़", "ग"), ("ज़", "ज"), ("फ़", "फ"), ("ड़", "ड"), ("ढ़", "ढ"), ("क्ष", "क"), ("ज्ञ", "ग")):
        s = s.replace(a, b)
    s = _STRIP_DIACRITICS_RE.sub("", s)
    s = s.translate(_PHONETIC_MAP)
    s = re.sub(r"[aeiou]", "", s)
    s = s.replace("v", "w").replace("ph", "f").replace("sh", "s").replace("ch", "c").replace("q", "k")
    return s or w.lower().strip()


def find_voiceover(slug: str) -> Path:
    for base in (ROOT / "raw-assets" / slug, ROOT / "public" / slug):
        if not base.exists():
            continue
        for pat in ("voiceover.mp3", "voiceover.wav", "vo.mp3", "vo.wav", "*.mp3", "*.wav"):
            for p in sorted(base.glob(pat)):
                if "vo_master" in p.name:
                    continue
                return p
    raise FileNotFoundError(f"No voiceover audio found inside raw-assets/{slug} or public/{slug}")


def find_script_file(slug: str) -> Path | None:
    for base in (ROOT / "raw-assets" / slug, ROOT / "public" / slug):
        for name in ("script.txt", "voiceover.txt", "captions.txt"):
            cand = base / name
            if cand.exists():
                return cand
    return None


def parse_script_sentences(script_path: Path) -> list[dict[str, Any]]:
    """
    Supports plain lines (1 sentence per scene/beat) plus optional inline color tags:
      [red:शब्द] or [gold:शब्द] or [green:शब्द]
    """
    lines = [ln.strip() for ln in script_path.read_text(encoding="utf-8-sig").splitlines()]
    lines = [ln for ln in lines if ln and not ln.startswith("#")]

    parsed: list[dict[str, Any]] = []
    tag_re = re.compile(r"\[(red|gold|green):([^\]]+)\]", flags=re.IGNORECASE)

    for line in lines:
        word_colors: list[tuple[str, str | None]] = []
        color_map = {"red": "#FF2A2A", "gold": "#FFD700", "green": "#22C55E"}

        pos = 0
        plain_parts: list[str] = []
        for m in tag_re.finditer(line):
            pre = line[pos : m.start()].strip()
            if pre:
                plain_parts.append(pre)
                for tok in re.split(r"\s+", pre):
                    if tok:
                        word_colors.append((tok, None))
            tag_color = color_map[m.group(1).lower()]
            inner = m.group(2).strip()
            if inner:
                plain_parts.append(inner)
                for tok in re.split(r"\s+", inner):
                    if tok:
                        word_colors.append((tok, tag_color))
            pos = m.end()

        tail = line[pos:].strip()
        if tail:
            plain_parts.append(tail)
            for tok in re.split(r"\s+", tail):
                if tok:
                    word_colors.append((tok, None))

        # Attach any stray standalone punctuation tokens to previous word, and strip empty tokens
        merged: list[tuple[str, str | None]] = []
        for raw_tok, explicit_color in word_colors:
            if re.fullmatch(r"[।,\.\?!\"'—–\-:;]+", raw_tok) and merged:
                prev_w, prev_c = merged[-1]
                merged[-1] = (prev_w + raw_tok, prev_c)
            else:
                merged.append((raw_tok, explicit_color))

        # Auto-highlight obvious Hindi power keywords if author left plain text untagged
        enriched: list[tuple[str, str | None]] = []
        for raw_tok, explicit_color in merged:
            c = explicit_color
            clean = re.sub(r"^[—–\-]+|[।,\.\?!\"'—–\-:;]+$", "", raw_tok)
            if c is None and clean:
                if clean in DEFAULT_RED_WORDS or normalize_phonetic(clean) in {normalize_phonetic(x) for x in DEFAULT_RED_WORDS}:
                    c = "#FF2A2A"
                elif clean in DEFAULT_GOLD_WORDS or normalize_phonetic(clean) in {normalize_phonetic(x) for x in DEFAULT_GOLD_WORDS}:
                    c = "#FFD700"
            enriched.append((raw_tok, c))

        parsed.append({"text": " ".join(plain_parts), "tokens": enriched})
    return parsed


def build_atempo_chain(speed: float) -> str:
    """Build FFmpeg atempo filter chain supporting any multiplier cleanly with preserved pitch."""
    filters: list[str] = []
    rem = float(speed)
    while rem > 2.0:
        filters.append("atempo=2.0")
        rem /= 2.0
    while rem < 0.5:
        filters.append("atempo=0.5")
        rem /= 0.5
    if abs(rem - 1.0) > 1e-4:
        filters.append(f"atempo={rem:.5f}")
    return ",".join(filters) if filters else "anull"


def detect_speech_spans_and_tighten(
    raw_vo: Path,
    out_wav: Path,
    ffmpeg_bin: str | None,
    max_pause: float,
    target_pause: float,
    noise_db: float,
    speed: float = 1.0,
    head_pad_ms: float = 15.0,
    tail_pad_ms: float = 15.0,
) -> float:
    """Apply optional pitch-safe speedup, trim >max_pause silences, cut head/tail gaps cleanly, and normalize to -14 LUFS."""
    import av

    src_to_decode = raw_vo
    tmp_tempo = out_wav.with_suffix(".tempo.wav")
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    if abs(speed - 1.0) > 1e-4:
        if not ffmpeg_bin:
            raise RuntimeError("FFmpeg is required for pitch-preserving --speed audio adjustment.")
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-v",
                "error",
                "-i",
                str(raw_vo),
                "-af",
                build_atempo_chain(speed),
                "-ar",
                "44100",
                "-ac",
                "1",
                str(tmp_tempo),
            ],
            check=True,
        )
        src_to_decode = tmp_tempo

    with av.open(str(src_to_decode)) as c:
        resampler = av.AudioResampler(format="flt", layout="mono", rate=44100)
        chunks = [resampler.resample(fr)[0].to_ndarray().reshape(-1) for fr in c.decode(audio=0)]
    tmp_tempo.unlink(missing_ok=True)
    pcm = np.concatenate(chunks).astype(np.float32)
    sr = 44100

    # 5ms RMS scan for accurate speech pauses and outer consonant edges
    win = int(sr * 0.005)
    n_win = len(pcm) // win
    rms = np.sqrt(np.mean(pcm[: n_win * win].reshape(n_win, win) ** 2, axis=1) + 1e-12)
    thresh = 10 ** (noise_db / 20.0)
    edge_thresh = 10 ** ((noise_db - 4.0) / 20.0)
    active = rms > thresh
    edge_active = rms > edge_thresh

    keep_segments: list[np.ndarray] = []
    first_edge = int(np.argmax(edge_active)) if np.any(edge_active) else 0
    last_edge = int(n_win - 1 - np.argmax(edge_active[::-1])) if np.any(edge_active) else n_win - 1
    first_speech = int(np.argmax(active)) if np.any(active) else first_edge
    last_speech = int(n_win - 1 - np.argmax(active[::-1])) if np.any(active) else last_edge

    head_samp = max(0, first_edge * win - int((head_pad_ms / 1000.0) * sr))
    tail_samp = min(len(pcm), (last_edge + 1) * win + int((tail_pad_ms / 1000.0) * sr))

    # Split internal silence gaps exceeding max_pause down to target_pause
    cur = head_samp
    i = first_speech
    min_gap_win = int(round(max_pause / 0.005))
    keep_gap_samp = int(round(target_pause * sr))
    fade_samp = int(0.003 * sr)

    while i <= last_speech:
        if not active[i]:
            j = i
            while j <= last_speech and not active[j]:
                j += 1
            if (j - i) > min_gap_win:
                gap_start = i * win + (keep_gap_samp // 2)
                gap_end = j * win - (keep_gap_samp - keep_gap_samp // 2)
                if gap_end > gap_start and gap_start > cur:
                    seg = pcm[cur:gap_start].copy()
                    if len(seg) > fade_samp * 2:
                        seg[-fade_samp:] *= np.linspace(1.0, 0.0, fade_samp, dtype=np.float32)
                    keep_segments.append(seg)
                    cur = gap_end
            i = j
        else:
            i += 1

    if tail_samp > cur:
        seg = pcm[cur:tail_samp].copy()
        if len(seg) > fade_samp * 2 and len(keep_segments) > 0:
            seg[:fade_samp] *= np.linspace(0.0, 1.0, fade_samp, dtype=np.float32)
        keep_segments.append(seg)

    tightened = np.concatenate(keep_segments) if keep_segments else pcm[head_samp:tail_samp]
    # Micro 2ms loop edge taper prevents click without introducing any silent gap
    edge_taper = min(int(0.002 * sr), max(1, len(tightened) // 20))
    if len(tightened) > edge_taper * 4:
        tightened[:edge_taper] *= np.linspace(0.0, 1.0, edge_taper, dtype=np.float32)
        tightened[-edge_taper:] *= np.linspace(1.0, 0.0, edge_taper, dtype=np.float32)

    tmp_wav = out_wav.with_suffix(".pre_norm.wav")
    pcm16 = np.clip(tightened * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(tmp_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm16.tobytes())

    if ffmpeg_bin:
        subprocess.run(
            [
                ffmpeg_bin,
                "-y",
                "-v",
                "error",
                "-i",
                str(tmp_wav),
                "-af",
                "loudnorm=I=-14:TP=-1.0:LRA=7",
                "-ar",
                "44100",
                "-ac",
                "1",
                str(out_wav),
            ],
            check=True,
        )
        tmp_wav.unlink(missing_ok=True)
    else:
        rms_all = float(np.sqrt(np.mean(tightened ** 2) + 1e-9))
        gain = min(0.89 / max(1e-4, float(np.max(np.abs(tightened)))), 0.16 / rms_all)
        normed = np.tanh(tightened * gain * 0.92) * 0.94
        with wave.open(str(out_wav), "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sr)
            wf.writeframes(np.clip(normed * 32767.0, -32768, 32767).astype(np.int16).tobytes())
        tmp_wav.unlink(missing_ok=True)

    with wave.open(str(out_wav), "rb") as wf:
        return wf.getnframes() / float(wf.getframerate())


def dp_align_words(
    script_tokens: list[tuple[str, int, str | None]],
    whisper_words: list[tuple[float, float, str]],
    total_dur: float,
) -> list[dict[str, Any]]:
    """Align clean script words cleanly against Whisper acoustic word timestamps."""
    n = len(script_tokens)
    m = len(whisper_words)
    if n == 0:
        return []
    if m == 0:
        step = total_dur / n
        return [
            {
                "word": w,
                "sceneId": sid,
                "startSec": round(i * step, 4),
                "endSec": round((i + 1) * step, 4),
                "highlightColor": col,
            }
            for i, (w, sid, col) in enumerate(script_tokens)
        ]

    def sim(a: str, b: str) -> float:
        na, nb = normalize_phonetic(a), normalize_phonetic(b)
        if not na or not nb:
            return 0.0
        if na == nb:
            return 2.0
        if na in nb or nb in na:
            return 1.2
        common = len(set(na) & set(nb))
        return (2.0 * common / max(1, len(set(na)) + len(set(nb)))) - 0.5

    # Monotonic DP mapping script index i -> whisper index j
    dp = np.full((n + 1, m + 1), -1e9, dtype=np.float64)
    back = np.zeros((n + 1, m + 1), dtype=np.int8)
    dp[0, 0] = 0.0
    for j in range(1, m + 1):
        dp[0, j] = -0.15 * j
        back[0, j] = 2

    for i in range(1, n + 1):
        dp[i, 0] = -0.35 * i
        back[i, 0] = 1
        sw = script_tokens[i - 1][0]
        for j in range(1, m + 1):
            sc_match = dp[i - 1, j - 1] + sim(sw, whisper_words[j - 1][2])
            sc_skip_w = dp[i, j - 1] - 0.15
            sc_skip_s = dp[i - 1, j] - 0.35
            if sc_match >= sc_skip_w and sc_match >= sc_skip_s:
                dp[i, j] = sc_match
                back[i, j] = 0
            elif sc_skip_w >= sc_skip_s:
                dp[i, j] = sc_skip_w
                back[i, j] = 2
            else:
                dp[i, j] = sc_skip_s
                back[i, j] = 1

    matched_j: list[int | None] = [None] * n
    i, j = n, m
    while i > 0 or j > 0:
        b = back[i, j]
        if b == 0:
            matched_j[i - 1] = j - 1
            i -= 1
            j -= 1
        elif b == 1:
            i -= 1
        else:
            j -= 1

    out: list[dict[str, Any]] = []
    # Interpolate timestamps cleanly across unmatched script tokens
    anchors = [(idx, whisper_words[mj][0], whisper_words[mj][1]) for idx, mj in enumerate(matched_j) if mj is not None]
    if not anchors:
        anchors = [(0, 0.0, total_dur / n)]

    for idx, (tok, sid, col) in enumerate(script_tokens):
        mj = matched_j[idx]
        if mj is not None:
            s_t, e_t = whisper_words[mj][0], whisper_words[mj][1]
        else:
            prev_a = [a for a in anchors if a[0] < idx]
            next_a = [a for a in anchors if a[0] > idx]
            t0 = prev_a[-1][2] if prev_a else 0.0
            i0 = prev_a[-1][0] if prev_a else -1
            t1 = next_a[0][1] if next_a else total_dur
            i1 = next_a[0][0] if next_a else n
            frac0 = (idx - i0) / max(1, i1 - i0)
            frac1 = (idx + 1 - i0) / max(1, i1 - i0)
            s_t = t0 + frac0 * max(0.05, t1 - t0)
            e_t = t0 + frac1 * max(0.05, t1 - t0)
        out.append(
            {
                "word": tok,
                "sceneId": sid,
                "startSec": round(max(0.0, min(total_dur - 0.02, s_t)), 4),
                "endSec": round(max(s_t + 0.03, min(total_dur, e_t)), 4),
                "highlightColor": col,
            }
        )
    return out


def chunk_captions(aligned: list[dict[str, Any]], fps: int, max_words: int = 3) -> list[dict[str, Any]]:
    chunks: list[dict[str, Any]] = []
    idx = 0
    cid = 1
    while idx < len(aligned):
        sid = aligned[idx]["sceneId"]
        group = [aligned[idx]]
        idx += 1
        while idx < len(aligned) and len(group) < max_words and aligned[idx]["sceneId"] == sid:
            # Break chunk neatly on punctuation boundaries
            if re.search(r"[।,\?!—]$", group[-1]["word"]):
                break
            group.append(aligned[idx])
            idx += 1

        s_f = int(round(group[0]["startSec"] * fps))
        e_f = max(s_f + 2, int(round(group[-1]["endSec"] * fps)))
        chunks.append(
            {
                "id": cid,
                "sceneId": sid,
                "text": " ".join(w["word"] for w in group),
                "startSec": group[0]["startSec"],
                "endSec": group[-1]["endSec"],
                "startFrame": s_f,
                "endFrame": e_f,
                "words": [
                    {
                        "word": w["word"],
                        "cleanWord": re.sub(r"[।,\.\?!\"'—–\-:;]", "", w["word"]),
                        "startSec": w["startSec"],
                        "endSec": w["endSec"],
                        "startFrame": int(round(w["startSec"] * fps)),
                        "endFrame": max(int(round(w["startSec"] * fps)) + 1, int(round(w["endSec"] * fps))),
                        "highlightColor": w["highlightColor"],
                    }
                    for w in group
                ],
            }
        )
        cid += 1
    return chunks


def resolve_cached_whisper_model(preferred: str) -> tuple[str, bool]:
    """Use any locally cached faster-whisper snapshot immediately before triggering network calls."""
    hub_dir = Path(os.environ.get("HF_HOME", Path.home() / ".cache" / "huggingface")) / "hub"
    order = [preferred] + [m for m in ("base", "small", "tiny", "medium") if m != preferred]
    for size in order:
        snap_root = hub_dir / f"models--Systran--faster-whisper-{size}" / "snapshots"
        if snap_root.exists() and any(snap_root.iterdir()):
            if size == preferred or preferred == "auto":
                return size, True
    # If preferred isn't cached yet, use already-cached 'small' / 'base' instantly on offline PCs
    for size in order:
        snap_root = hub_dir / f"models--Systran--faster-whisper-{size}" / "snapshots"
        if snap_root.exists() and any(snap_root.iterdir()):
            return size, True
    return ("base" if preferred == "auto" else preferred), False


def run_whisper(wav_path: Path, model_size: str) -> list[tuple[float, float, str]]:
    os.environ.setdefault("HF_HUB_DISABLE_XET", "1")
    import av
    from faster_whisper import WhisperModel

    resolved_size, is_local = resolve_cached_whisper_model(model_size)
    device, compute_type, threads = "cpu", "int8", max(2, min(8, (os.cpu_count() or 4) // 2))
    try:
        import torch
        if torch.cuda.is_available():
            device, compute_type = "cuda", "float16"
    except Exception:
        pass

    print(
        f"[WHISPER] Transcribing {wav_path.name} with model={resolved_size} "
        f"({device}/{compute_type}, threads={threads}, local={is_local})...",
        flush=True,
    )
    model = WhisperModel(
        resolved_size,
        device=device,
        compute_type=compute_type,
        cpu_threads=threads,
        local_files_only=is_local,
    )
    # Split into pause-bounded chunks (~5-10s) and pass PyAV 16kHz float32 arrays directly
    # (avoids faster-whisper/av>=17 metadata_errors crash and 30s Hindi window drift)
    with av.open(str(wav_path)) as c:
        resampler = av.AudioResampler(format="flt", layout="mono", rate=16000)
        chunks = [resampler.resample(fr)[0].to_ndarray().reshape(-1) for fr in c.decode(audio=0)]
    audio_16k = np.concatenate(chunks).astype(np.float32) if chunks else np.zeros(0, dtype=np.float32)
    total_sec = len(audio_16k) / 16000.0

    win16 = 160  # 10ms
    nw = len(audio_16k) // win16
    rms16 = np.sqrt(np.mean(audio_16k[: nw * win16].reshape(nw, win16) ** 2, axis=1) + 1e-12)
    act16 = rms16 > (10 ** (-34.0 / 20.0))
    splits = [0.0]
    i = 0
    while i < nw:
        if not act16[i]:
            j = i
            while j < nw and not act16[j]:
                j += 1
            if (j - i) >= 6:
                mid = ((i + j) * 0.5) * 0.01
                if mid - splits[-1] >= 4.0 and (total_sec - mid) >= 2.0:
                    splits.append(mid)
            i = j
        else:
            i += 1
    splits.append(total_sec)

    words: list[tuple[float, float, str]] = []
    for a, b in zip(splits[:-1], splits[1:]):
        seg_arr = audio_16k[int(a * 16000) : int(b * 16000)]
        segs_gen, _ = model.transcribe(
            seg_arr,
            language="hi",
            condition_on_previous_text=False,
            word_timestamps=True,
            beam_size=5,
            vad_filter=False,
        )
        for seg in list(segs_gen):
            if getattr(seg, "words", None):
                for w in seg.words:
                    txt = (w.word or "").strip()
                    if txt:
                        words.append((a + float(w.start), a + float(w.end), txt))
    return words


def main() -> None:
    parser = argparse.ArgumentParser(description="Universal Audio Tightener & script.txt Whisper Aligner")
    parser.add_argument("slug", help="Episode slug (kebab-case)")
    parser.add_argument("--fps", type=int, default=30, help="Target FPS (default 30)")
    parser.add_argument("--speed", type=float, default=1.0, help="Pitch-safe audio speed multiplier (e.g. 1.2)")
    parser.add_argument("--max-pause", type=float, default=0.12, help="Tighten pauses longer than this (sec)")
    parser.add_argument("--target-pause", type=float, default=0.08, help="Target shortened pause duration (sec)")
    parser.add_argument("--head-pad-ms", type=float, default=15.0, help="Leading silence pad in ms (0 for zero-gap loop)")
    parser.add_argument("--tail-pad-ms", type=float, default=15.0, help="Trailing silence pad in ms (0 for zero-gap loop)")
    parser.add_argument("--noise-db", type=float, default=-34.0, help="Silence RMS threshold in dBFS")
    parser.add_argument("--model", default="auto", help="Whisper model (auto -> 'base' with script.txt else 'small')")
    parser.add_argument("--script", default=None, help="Optional override path to script.txt")
    parser.add_argument("--out-wav", default=None, help="Optional override path for vo_master.wav")
    parser.add_argument("--out-json", default=None, help="Optional override path for timeline JSON")
    parser.add_argument("--clips-dir", default=None, help="Optional override clips directory")
    parser.add_argument("--no-cfg-update", action="store_true", help="Do not modify episode.config.json")
    args = parser.parse_args()

    slug = args.slug
    fps = args.fps
    raw_vo = find_voiceover(slug)
    script_path = Path(args.script) if args.script else find_script_file(slug)
    out_wav = Path(args.out_wav) if args.out_wav else (ROOT / "public" / slug / "vo_master.wav")
    ffmpeg_bin, _ = find_full_ffmpeg()

    total_dur = detect_speech_spans_and_tighten(
        raw_vo,
        out_wav,
        ffmpeg_bin,
        args.max_pause,
        args.target_pause,
        args.noise_db,
        speed=args.speed,
        head_pad_ms=args.head_pad_ms,
        tail_pad_ms=args.tail_pad_ms,
    )
    total_frames = max(1, int(round(total_dur * fps)))

    has_script = script_path is not None
    model_size = ("base" if has_script else "small") if args.model == "auto" else args.model
    whisper_words = run_whisper(out_wav, model_size=model_size)

    if script_path:
        sentences = parse_script_sentences(script_path)
    else:
        # Group auto Whisper words roughly per 10 words if no script.txt provided
        sentences = []
        raw_toks = [(w[2], None) for w in whisper_words]
        for k in range(0, len(raw_toks), 10):
            grp = raw_toks[k : k + 10]
            sentences.append({"text": " ".join(x[0] for x in grp), "tokens": grp})

    script_tokens = [
        (tok, idx + 1, col)
        for idx, sent in enumerate(sentences)
        for (tok, col) in sent["tokens"]
    ]
    aligned = dp_align_words(script_tokens, whisper_words, total_dur)
    captions = chunk_captions(aligned, fps=fps)

    # Derive contiguous frame windows for each sentence / clip+still 1..N
    clip_dir = Path(args.clips_dir) if args.clips_dir else (ROOT / "public" / slug / "clips")
    raw_clips = (
        sorted(
            p
            for p in clip_dir.iterdir()
            if p.is_file() and p.suffix.lower() in {".mp4", ".png", ".jpg", ".jpeg", ".webp"}
        )
        if clip_dir.exists()
        else []
    )
    scenes: list[dict[str, Any]] = []
    n_scenes = max(1, len(sentences))
    cur_start = 0

    for idx in range(n_scenes):
        sid = idx + 1
        s_words = [w for w in aligned if w["sceneId"] == sid]
        is_last = idx == n_scenes - 1
        if is_last:
            end_f = total_frames - 1
        else:
            next_words = [w for w in aligned if w["sceneId"] == sid + 1]
            if next_words:
                end_f = max(cur_start + 10, int(round(next_words[0]["startSec"] * fps)) - 1)
            elif s_words:
                end_f = max(cur_start + 10, int(round(s_words[-1]["endSec"] * fps)))
            else:
                end_f = min(total_frames - 2, cur_start + (total_frames // n_scenes) - 1)

        clip_name = f"{slug}/clips/{raw_clips[idx].name}" if idx < len(raw_clips) else ""
        dur_f = max(1, end_f - cur_start + 1)
        scene_dur_sec = dur_f / fps

        scene_obj: dict[str, Any] = {
            "id": sid,
            "name": f"Scene{sid:02d}",
            "clip": clip_name,
            "startFrame": cur_start,
            "endFrame": end_f,
            "durationFrames": dur_f,
            "startSec": round(cur_start / fps, 3),
            "endSec": round((end_f + 1) / fps, 3),
            "sfx": [{"file": "whoosh.wav", "from": 0, "durationInFrames": 10, "volume": 0.15}] if sid > 1 else [],
            "overlays": [],
        }
        if scene_dur_sec >= 4.2:
            step1 = max(12, int(round(dur_f * 0.32)))
            step2 = max(step1 + 15, int(round(dur_f * 0.68)))
            scene_obj["punchSteps"] = [
                {"atFrame": step1, "scale": 1.08},
                {"atFrame": step2, "scale": 1.15},
            ]
        elif scene_dur_sec > 2.5:
            punch_f = max(15, int(round(dur_f * 0.56)))
            scene_obj["punchSteps"] = [{"atFrame": punch_f, "scale": 1.10}]
        scenes.append(scene_obj)
        cur_start = end_f + 1

    # Switch BGM cleanly right around midpoint pivot (~40% mark)
    pivot_idx = min(len(scenes) - 1, max(1, len(scenes) // 2))
    pivot_frame = scenes[pivot_idx]["startFrame"] if scenes else 0

    timeline_path = Path(args.out_json) if args.out_json else (ROOT / "src" / "data" / f"{slug.replace('-', '_')}_timeline.json")
    timeline_path.parent.mkdir(parents=True, exist_ok=True)
    timeline_data = {
        "slug": slug,
        "fps": fps,
        "audioFile": f"{slug}/vo_master.wav",
        "totalDurationSec": round(total_dur, 4),
        "totalFrames": total_frames,
        "bgmSwitches": [
            {"fromFrame": 0, "durationFrames": max(1, pivot_frame), "bgmKey": "suspenseMystery", "volume": 0.25},
            {"fromFrame": pivot_frame, "durationFrames": max(1, total_frames - pivot_frame), "bgmKey": "darkControlBeat", "volume": 0.27},
        ],
        "scenes": scenes,
        "captions": captions,
    }
    timeline_path.write_text(json.dumps(timeline_data, indent=2, ensure_ascii=False), encoding="utf-8")

    # Sync episode.config.json frame boundaries cleanly if episode directory exists
    ep_cfg_path = ROOT / "src" / "scenes" / slug / "episode.config.json"
    if not args.no_cfg_update and ep_cfg_path.exists():
        cfg = json.loads(ep_cfg_path.read_text(encoding="utf-8"))
        cfg["fps"] = fps
        cfg["totalFrames"] = total_frames
        cfg["scenes"] = [
            {
                "id": s["id"],
                "name": s["name"],
                "clip": s["clip"],
                "start": s["startFrame"],
                "end": s["endFrame"],
            }
            for s in scenes
        ]
        ep_cfg_path.write_text(json.dumps(cfg, indent=2), encoding="utf-8")

    print(
        f"[AUDIO+SYNC] Ready: {out_wav} ({total_dur:.2f}s, {total_frames}f @ {fps}fps) -> {timeline_path}",
        flush=True,
    )


if __name__ == "__main__":
    main()
