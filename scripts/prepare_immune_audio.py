#!/usr/bin/env python3
"""
Voiceover mastering, retention pause tightening, Whisper word-level SRT & 16-scene timeline
builder for `immune-privilege-eyes`.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np
import imageio_ffmpeg
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
EP_DIR = ROOT / "public" / "immune-privilege-eyes"
DATA_OUT = ROOT / "src" / "data" / "immune_privilege_eyes_timeline.json"
CFG_OUT = ROOT / "src" / "scenes" / "immune-privilege-eyes" / "episode.config.json"

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
SR = 48000

SCENES_SCRIPT = [
    ("clip_01_hook_two_eyes", "video", "चोट सिर्फ एक आंख में लगती है पर इंसान दोनों आंखों से अंधा हो सकता है।"),
    ("clip_02_unscratched_eye", "image", "दूसरी आंख पर खरोंच तक नहीं, ना कोई इन्फेक्शन—तो उसे अंधा किया किसने?"),
    ("clip_03_bodyguard_reveal", "image", "आपके अपने ही बॉडीगार्ड ने।"),
    ("clip_04_blind_immune_system", "image", "क्योंकि आपके इम्यून सिस्टम को पता ही नहीं कि आपकी आंखें मौजूद हैं।"),
    ("clip_05_why_hide_eyes", "image", "पर शरीर खुद से अपनी आंखें क्यों छिपाएगा?"),
    ("clip_06_heat_swelling_attack", "video", "क्योंकि आपका इम्यून सिस्टम दुश्मन को सूजन और गर्मी से मारता है।"),
    ("clip_07_hand_cut_fire", "image", "हाथ में चोट लगे तो यह सूजन बचा लेती है, जैसे आग पर पानी।"),
    ("clip_08_laptop_water", "video", "पर वही पानी चलते लैपटॉप पर डाल दो, तो मशीन हमेशा के लिए खत्म।"),
    ("clip_09_retina_damage", "video", "आंख का नाजुक पर्दा भी वैसा ही है। सूजन आई, तो रोशनी गई।"),
    ("clip_10_thin_wall_privilege", "image", "इसीलिए शरीर ने आंखों के चारों तरफ एक पतली दीवार बना दी, जहां इम्यून सेल्स की एंट्री ही बंद है। साइंस में इसे इम्यून प्रिविलेज कहते हैं।"),
    ("clip_11_wall_shatters", "video", "पर एक आंख में गहरी चोट लगते ही यह दीवार टूट जाती है।"),
    ("clip_12_proteins_leak", "video", "आंख के अंदर के प्रोटीन खून में मिल जाते हैं। इम्यून सेल्स ने इन्हें पहले कभी नहीं देखा, तो वह इन्हें खतरनाक दुश्मन समझ लेते हैं।"),
    ("clip_13_second_eye_attack", "image", "अब वही सेम प्रोटीन आपकी दूसरी स्वस्थ आंख में भी हैं, तो यह सेल्स उसे भी खत्म करने निकल पड़ते हैं।"),
    ("clip_14_scariest_twist", "image", "पर सबसे खौफनाक बात? सिम्पैथेटिक ऑप्थैल्मिया का यह दुर्लभ हमला हमेशा तुरंत नहीं होता।"),
    ("clip_15_30_years_sleeper", "image", "यह दो हफ्ते बाद या तीस साल बाद भी अचानक शुरू हो सकता है।"),
    ("clip_16_medicines_ending", "video", "आज दवाइयां इसे रोक सकती हैं। पर जरा सोचिए, आप यह दुनिया सिर्फ इसलिए देख रहे हैं, क्योंकि आपके इम्यून सिस्टम को आज तक आपकी आंखों का पता नहीं चला।"),
]

# Phrases after which we deliberately preserve a 0.34-0.36s thriller suspense pause
SUSPENSE_HOLD_AFTER = [
    ("clip_02_unscratched_eye", "किसने"),
    ("clip_05_why_hide_eyes", "छिपाएगा"),
    ("clip_14_scariest_twist", "बात"),
]


def norm_tok(s: str) -> str:
    s = s.lower().strip()
    s = re.sub(r"[।,\.\?!\"'—–\-:;()\[\]{}]", "", s)
    s = s.replace("क़", "क").replace("ख़", "ख").replace("ग़", "ग").replace("ज़", "ज").replace("फ़", "फ")
    s = s.replace("आँ", "आं").replace("ँ", "ं")
    return s


def load_wav_mono(path: Path) -> np.ndarray:
    with wave.open(str(path), "rb") as w:
        assert w.getnchannels() == 1 and w.getsampwidth() == 2
        sr = w.getframerate()
        assert sr == SR
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    return data


def save_wav_mono(path: Path, samples: np.ndarray) -> None:
    pcm = np.clip(samples * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def detect_silences_rms(samples: np.ndarray, win_ms: float = 10.0, thresh_db: float = -37.0, min_sil_s: float = 0.22):
    win = int(SR * win_ms / 1000.0)
    n_wins = len(samples) // win
    trimmed = samples[: n_wins * win].reshape(n_wins, win)
    rms = np.sqrt(np.mean(trimmed * trimmed, axis=1) + 1e-12)
    db = 20.0 * np.log10(rms)
    silent = db < thresh_db

    spans = []
    start = None
    for i, is_sil in enumerate(silent):
        if is_sil and start is None:
            start = i
        elif not is_sil and start is not None:
            dur = (i - start) * win_ms / 1000.0
            if dur >= min_sil_s:
                spans.append((start * win_ms / 1000.0, i * win_ms / 1000.0))
            start = None
    if start is not None:
        dur = (n_wins - start) * win_ms / 1000.0
        if dur >= min_sil_s:
            spans.append((start * win_ms / 1000.0, n_wins * win_ms / 1000.0))
    return spans


def fmt_srt_time(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def dp_align_words(script_tokens: list[str], whisper_words: list[dict[str, Any]], total_dur: float):
    """Align exact Devanagari script tokens onto faster-whisper word timestamps monotonically."""
    n = len(script_tokens)
    m = len(whisper_words)
    if m == 0:
        step = total_dur / max(1, n)
        return [{"word": t, "start": i * step, "end": (i + 1) * step} for i, t in enumerate(script_tokens)]

    # Use character-similarity scoring on normalized tokens (fallback proportional anchor)
    def sim(a: str, b: str) -> float:
        na, nb = norm_tok(a), norm_tok(b)
        if not na or not nb:
            return 0.0
        if na == nb:
            return 3.0
        if na in nb or nb in na:
            return 1.8
        # simple char overlap ratio
        sa, sb = set(na), set(nb)
        ov = len(sa & sb) / max(1, len(sa | sb))
        return ov * 1.6 if ov >= 0.35 else -0.4

    # Simple DP alignment (Needleman-Wunsch)
    gap = -0.55
    dp = np.full((n + 1, m + 1), -1e9, dtype=np.float64)
    bt = np.zeros((n + 1, m + 1), dtype=np.int8)
    dp[0, 0] = 0.0
    for i in range(1, n + 1):
        dp[i, 0] = dp[i - 1, 0] + gap
        bt[i, 0] = 1
    for j in range(1, m + 1):
        dp[0, j] = dp[0, j - 1] + gap
        bt[0, j] = 2
    for i in range(1, n + 1):
        st = script_tokens[i - 1]
        for j in range(1, m + 1):
            wt = whisper_words[j - 1]["word"]
            # prefer roughly diagonal mapping gently
            diag = dp[i - 1, j - 1] + sim(st, wt) - 0.002 * abs(i / max(1, n) - j / max(1, m)) * 10
            up = dp[i - 1, j] + gap
            left = dp[i, j - 1] + gap
            if diag >= up and diag >= left:
                dp[i, j] = diag
                bt[i, j] = 0
            elif up >= left:
                dp[i, j] = up
                bt[i, j] = 1
            else:
                dp[i, j] = left
                bt[i, j] = 2

    mapping: list[list[int]] = [[] for _ in range(n)]
    i, j = n, m
    while i > 0 or j > 0:
        move = bt[i, j]
        if move == 0:
            mapping[i - 1].append(j - 1)
            i -= 1
            j -= 1
        elif move == 1:
            i -= 1
        else:
            j -= 1

    out: list[dict[str, Any]] = []
    for k, tok in enumerate(script_tokens):
        if mapping[k]:
            idxs = sorted(mapping[k])
            s = whisper_words[idxs[0]]["start"]
            e = whisper_words[idxs[-1]]["end"]
            out.append({"word": tok, "start": float(s), "end": float(max(s + 0.05, e)), "matched": True})
        else:
            out.append({"word": tok, "start": None, "end": None, "matched": False})

    # Interpolate any unmatched tokens smoothly between neighbors
    idx = 0
    while idx < n:
        if out[idx]["matched"]:
            idx += 1
            continue
        end_idx = idx
        while end_idx < n and not out[end_idx]["matched"]:
            end_idx += 1
        t0 = out[idx - 1]["end"] if idx > 0 else 0.0
        t1 = out[end_idx]["start"] if end_idx < n else total_dur
        if t1 <= t0:
            t1 = t0 + 0.12 * (end_idx - idx)
        step = (t1 - t0) / (end_idx - idx)
        for p in range(idx, end_idx):
            out[p]["start"] = t0 + (p - idx) * step
            out[p]["end"] = t0 + (p - idx + 1) * step
        idx = end_idx

    # Enforce monotonic non-negative strictly ordered bounds
    for k in range(n):
        out[k]["start"] = max(0.0, min(total_dur - 0.03, out[k]["start"]))
        out[k]["end"] = max(out[k]["start"] + 0.04, min(total_dur, out[k]["end"]))
        if k > 0 and out[k]["start"] < out[k - 1]["start"] + 0.02:
            out[k]["start"] = out[k - 1]["start"] + 0.02
            out[k]["end"] = max(out[k]["start"] + 0.04, out[k]["end"])
    return out


def main():
    raw_mp3 = EP_DIR / "voiceover.mp3"
    if not raw_mp3.exists():
        cands = list(EP_DIR.glob("voice_raw.*"))
        assert cands, "No voiceover.mp3 or voice_raw.* found"
        raw_mp3 = cands[0]

    tmp_raw_wav = EP_DIR / "_tmp_raw.wav"
    subprocess.run([FFMPEG, "-y", "-v", "error", "-i", str(raw_mp3), "-ac", "1", "-ar", str(SR), "-sample_fmt", "s16", str(tmp_raw_wav)], check=True)
    raw_audio = load_wav_mono(tmp_raw_wav)
    raw_dur = len(raw_audio) / SR
    print(f"RAW_DUR={raw_dur:.3f}s")

    # Detect silences cleanly
    raw_sils = detect_silences_rms(raw_audio, win_ms=10.0, thresh_db=-37.0, min_sil_s=0.22)

    # First quick Whisper pass on raw audio to locate the 3 suspense question timestamps
    print("Loading faster-whisper (small, int8, local_files_only=True)...", flush=True)
    model = WhisperModel("small", device="cpu", compute_type="int8", cpu_threads=6, local_files_only=True)
    segs, _ = model.transcribe(str(tmp_raw_wav), language="hi", word_timestamps=True, vad_filter=False, beam_size=1)
    raw_words = []
    for seg in segs:
        if seg.words:
            for w in seg.words:
                raw_words.append({"word": w.word.strip(), "start": w.start, "end": w.end})
    print(f"RAW_WHISPER_WORDS={len(raw_words)}", flush=True)

    # Flatten script tokens with scene labels
    script_tokens: list[str] = []
    token_scene: list[int] = []
    for si, (slug, mtype, text) in enumerate(SCENES_SCRIPT):
        # split em-dash cleanly so words stay attached naturally
        clean_text = text.replace("—", "— ")
        toks = [t for t in re.split(r"\s+", clean_text.strip()) if t]
        for t in toks:
            script_tokens.append(t)
            token_scene.append(si)

    raw_aligned = dp_align_words(script_tokens, raw_words, raw_dur)

    # Locate the exact end times of the 3 suspense questions in raw_audio
    suspense_targets = []
    for slug, key_word in SUSPENSE_HOLD_AFTER:
        for k, tok in enumerate(script_tokens):
            if SCENES_SCRIPT[token_scene[k]][0] == slug and norm_tok(key_word) in norm_tok(tok):
                suspense_targets.append((slug, key_word, raw_aligned[k]["end"]))
                break
    print("SUSPENSE_ANCHORS:", suspense_targets)

    # Trim leading silence to 0.02s and trailing silence to 0.08s
    lead_end = raw_sils[0][1] if (raw_sils and raw_sils[0][0] < 0.05) else 0.0
    start_s = max(0.0, lead_end - 0.02)
    trail_start = raw_sils[-1][0] if (raw_sils and raw_sils[-1][1] > raw_dur - 0.15) else raw_dur
    end_s = min(raw_dur, trail_start + 0.08)

    # Build piecewise audio keeping 0.16s for >0.42s dead gaps (and 0.17s for 0.25-0.42s? Only tighten >0.42s, or trim gently to stay snappy!)
    # Wait: let's inspect how long tightening >0.42s -> 0.17s gets us vs tightening >0.25s -> 0.15s
    chunks = []
    cursor = start_s
    kept_sil_info = []
    for s0, s1 in raw_sils:
        if s1 <= start_s or s0 >= end_s:
            continue
        s0c = max(start_s, s0)
        s1c = min(end_s, s1)
        dur = s1c - s0c
        if dur <= 0.18:
            continue
        is_suspense = any(abs(s0c - t) < 0.55 or (s0c <= t <= s1c) for _, _, t in suspense_targets)
        if is_suspense:
            target = 0.35
        elif dur > 0.36:
            target = 0.16
        elif dur > 0.25:
            target = 0.18
        else:
            continue

        # Append speech before silence
        if s0c > cursor:
            chunks.append(raw_audio[int(cursor * SR) : int(s0c * SR)])
        # Append trimmed silence centered with tiny 15ms crossfade edge protection
        keep_n = int(target * SR)
        pad_head = min(int(0.03 * SR), keep_n // 2)
        pad_tail = keep_n - pad_head
        sil_head = raw_audio[int(s0c * SR) : int(s0c * SR) + pad_head]
        sil_tail = raw_audio[int(s1c * SR) - pad_tail : int(s1c * SR)]
        chunks.append(np.concatenate([sil_head, sil_tail]))
        kept_sil_info.append((round(s0c, 2), round(dur, 2), "->", round(target, 2), "SUSPENSE" if is_suspense else "tight"))
        cursor = s1c

    if end_s > cursor:
        chunks.append(raw_audio[int(cursor * SR) : int(end_s * SR)])

    tight = np.concatenate(chunks)
    tight_dur_raw = len(tight) / SR
    print(f"TIGHTENED_UNSPED={tight_dur_raw:.3f}s (trimmed {len(kept_sil_info)} pauses)")
    for row in kept_sil_info:
        print(" ", row)

    tmp_tight_wav = EP_DIR / "_tmp_tight.wav"
    save_wav_mono(tmp_tight_wav, tight)

    # Calculate gentle atempo ONLY if tightened duration > 59.5s (aim for ~57.8s inside 55-59s)
    atempo_val = 1.0
    if tight_dur_raw > 59.5:
        atempo_val = min(1.22, tight_dur_raw / 57.8)
    print(f"ATEMPO={atempo_val:.4f}")

    # Build FFmpeg mastering filter (atempo split safely if ever needed; here <=1.22 is single stage)
    af_base = []
    if atempo_val > 1.001:
        af_base.append(f"atempo={atempo_val:.5f}")
    af_base.extend([
        "highpass=f=80",
        "equalizer=f=3400:width_type=q:w=1.2:g=2.5",
        "acompressor=threshold=-18dB:ratio=2.5:attack=10:release=120",
    ])
    pre_chain = ",".join(af_base)

    # Pass 1 loudnorm measure
    p1 = subprocess.run(
        [FFMPEG, "-y", "-i", str(tmp_tight_wav), "-af", f"{pre_chain},loudnorm=I=-14:TP=-1.0:LRA=7:print_format=json", "-f", "null", "-"],
        capture_output=True, text=True
    )
    m_json = re.search(r"\{\s*\"input_i\".*?\}", p1.stderr, flags=re.S)
    assert m_json, f"loudnorm measure failed: {p1.stderr[-500:]}"
    stats = json.loads(m_json.group(0))
    ln_filter = (
        f"loudnorm=I=-14:TP=-1.0:LRA=7:measured_I={stats['input_i']}"
        f":measured_TP={stats['input_tp']}:measured_LRA={stats['input_lra']}"
        f":measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
    )
    vo_out = EP_DIR / "voice_tight.wav"
    subprocess.run(
        [FFMPEG, "-y", "-v", "error", "-i", str(tmp_tight_wav), "-af", f"{pre_chain},{ln_filter},aresample={SR}", "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", str(vo_out)],
        check=True
    )

    final_audio = load_wav_mono(vo_out)
    final_dur = len(final_audio) / SR
    print(f"FINAL_VOICE_TIGHT={final_dur:.3f}s")

    # Re-transcribe final voice_tight.wav for razor-sharp word-level alignment
    segs2, _ = model.transcribe(str(vo_out), language="hi", word_timestamps=True, vad_filter=False, beam_size=1)
    tight_words = []
    for seg in segs2:
        if seg.words:
            for w in seg.words:
                tight_words.append({"word": w.word.strip(), "start": w.start, "end": w.end})
    print(f"TIGHT_WHISPER_WORDS={len(tight_words)}", flush=True)

    aligned = dp_align_words(script_tokens, tight_words, final_dur)

    # Write words.srt (1 entry per spoken word with exact Devanagari spelling)
    srt_lines = []
    for idx, w in enumerate(aligned, 1):
        srt_lines.append(f"{idx}\n{fmt_srt_time(w['start'])} --> {fmt_srt_time(w['end'])}\n{w['word']}\n")
    (EP_DIR / "words.srt").write_text("\n".join(srt_lines), encoding="utf-8")

    # Build scenes.json (ZERO gap frames)
    total_frames = int(np.ceil(final_dur * FPS))
    scene_tok_ranges = []
    pos = 0
    for si, (slug, mtype, text) in enumerate(SCENES_SCRIPT):
        count = sum(1 for ts in token_scene if ts == si)
        scene_tok_ranges.append((pos, pos + count))
        pos += count

    scenes_json = []
    timeline_scenes = []
    prev_end_frame = 0
    for si, (slug, mtype, text) in enumerate(SCENES_SCRIPT):
        a, b = scene_tok_ranges[si]
        if si == 0:
            sf = 0
        else:
            sf = prev_end_frame
        if si == len(SCENES_SCRIPT) - 1:
            ef = total_frames - 1
        else:
            next_start_sec = aligned[b]["start"]
            # place cut halfway cleanly between prev word end and next word start
            prev_end_sec = aligned[b - 1]["end"]
            cut_sec = (prev_end_sec + next_start_sec) / 2.0 if next_start_sec >= prev_end_sec else next_start_sec
            ef = max(sf + 12, min(total_frames - 2, int(round(cut_sec * FPS)) - 1))
        prev_end_frame = ef + 1

        dur_f = ef - sf + 1
        s_sec = round(sf / FPS, 4)
        e_sec = round((ef + 1) / FPS, 4)
        media_path = f"immune-privilege-eyes/processed/{slug}.mp4" if mtype == "video" else f"immune-privilege-eyes/{slug}.png"
        scenes_json.append({
            "index": si + 1,
            "slug": slug,
            "mediaType": mtype,
            "mediaPath": media_path,
            "startSec": s_sec,
            "endSec": e_sec,
            "durationSec": round(dur_f / FPS, 4),
            "startFrame": sf,
            "endFrame": ef,
            "durationFrames": dur_f,
            "text": text,
        })
        timeline_scenes.append(scenes_json[-1])

    (EP_DIR / "scenes.json").write_text(json.dumps(scenes_json, ensure_ascii=False, indent=2), encoding="utf-8")

    # Group words into punchy 2-4 word caption chunks (never crossing scene boundaries!)
    captions = []
    cid = 1
    for si in range(len(SCENES_SCRIPT)):
        a, b = scene_tok_ranges[si]
        chunk_words = aligned[a:b]
        sc_sf = scenes_json[si]["startFrame"]
        sc_ef = scenes_json[si]["endFrame"]
        p = 0
        while p < len(chunk_words):
            rem = len(chunk_words) - p
            take = 3
            if rem == 4:
                take = 4
            elif rem <= 2:
                take = rem
            elif rem == 5:
                take = 3
            # prefer breaking after punctuation if in range 2..4
            for k in range(1, min(4, rem)):
                if re.search(r"[।,\?!—]$", chunk_words[p + k - 1]["word"]):
                    if k >= 2 or rem <= 3:
                        take = k
                        break
            grp = chunk_words[p : p + take]
            cs = max(sc_sf, int(round(grp[0]["start"] * FPS)))
            ce = min(sc_ef, max(cs + 4, int(round(grp[-1]["end"] * FPS))))
            w_list = []
            for idx_w, gw in enumerate(grp):
                ws = max(cs, int(round(gw["start"] * FPS)))
                we = min(ce, max(ws + 1, int(round(gw["end"] * FPS))))
                if idx_w == len(grp) - 1:
                    we = ce
                w_list.append({
                    "word": gw["word"],
                    "startFrame": ws,
                    "endFrame": we,
                })
            # Ensure chunk displays seamlessly until next chunk within same scene
            captions.append({
                "id": cid,
                "sceneIndex": si + 1,
                "slug": SCENES_SCRIPT[si][0],
                "text": " ".join(x["word"] for x in grp),
                "startFrame": cs,
                "endFrame": ce,
                "words": w_list,
            })
            cid += 1
            p += take

    # Close tiny 1-2 frame flicker gaps between consecutive chunks in the same scene
    for i in range(len(captions) - 1):
        if captions[i]["sceneIndex"] == captions[i + 1]["sceneIndex"]:
            if 0 < captions[i + 1]["startFrame"] - captions[i]["endFrame"] <= 6:
                captions[i]["endFrame"] = captions[i + 1]["startFrame"] - 1

    DATA_OUT.parent.mkdir(parents=True, exist_ok=True)
    DATA_OUT.write_text(
        json.dumps(
            {
                "slug": "immune-privilege-eyes",
                "fps": FPS,
                "audioFile": "immune-privilege-eyes/voice_tight.wav",
                "rawDurationSec": round(raw_dur, 4),
                "tightenedUnspedSec": round(tight_dur_raw, 4),
                "atempo": round(atempo_val, 5),
                "totalDurationSec": round(final_dur, 4),
                "totalFrames": total_frames,
                "scenes": timeline_scenes,
                "captions": captions,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    CFG_OUT.parent.mkdir(parents=True, exist_ok=True)
    CFG_OUT.write_text(
        json.dumps(
            {
                "compositionId": "ImmunePrivilegeEyes",
                "outFile": "immune-privilege-eyes-final.mp4",
                "totalFrames": total_frames,
                "fps": FPS,
                "scenes": [
                    {
                        "name": f"Scene{str(s['index']).zfill(2)}",
                        "file": "ImmunePrivilegeEyes.tsx",
                        "start": s["startFrame"],
                        "end": s["endFrame"],
                    }
                    for s in scenes_json
                ],
                "assets": {
                    "audio": ["immune-privilege-eyes/voice_tight.wav"]
                },
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    # Cleanup temps
    tmp_raw_wav.unlink(missing_ok=True)
    tmp_tight_wav.unlink(missing_ok=True)
    print("ALL_AUDIO_AND_SYNC_DONE")
    for s in scenes_json:
        print(f"  {s['index']:02d} | {s['slug']:<28} | {s['mediaType']:<5} | {s['startSec']:5.2f}s–{s['endSec']:5.2f}s ({s['durationFrames']:3d}f)")


if __name__ == "__main__":
    main()
