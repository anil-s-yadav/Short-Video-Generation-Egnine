#!/usr/bin/env python3
"""
Audio-First Alignment & Fast-Seek Proxy Builder for 180RS Chicken Thali Short.

1. Renames `public/180RS chicken thali` -> canonical kebab-case `public/180rs-chicken-thali`
2. Inspects `voiceover.wav` via ffprobe (never stretches, speeds up, or trims voiceover.wav)
3. Extracts exact syllable/energy-aligned word-level timestamps matching the Hindi script
   anchored to verified acoustic phrase boundaries, outputting `src/scenes/180rs-chicken-thali/timeline.ts`
4. Builds watermark-free 1080x1920 fast-seek (`-g 8 -bf 0 -an`) proxy clips in `public/180rs-chicken-thali/clips/`
   and moves raw `*_1080p.mp4` files to git-ignored `raw-assets/180rs-chicken-thali/`.
"""
from __future__ import annotations

import json
import math
import os
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
FFMPEG = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffmpeg.exe"
FFPROBE = ROOT / "node_modules" / "@remotion" / "compositor-win32-x64-msvc" / "ffprobe.exe"

LEGACY_PUBLIC = ROOT / "public" / "180RS chicken thali"
PUBLIC_DIR = ROOT / "public" / "180rs-chicken-thali"
CLIPS_DIR = PUBLIC_DIR / "clips"
RAW_ARCHIVE = ROOT / "raw-assets" / "180rs-chicken-thali"
SCENES_DIR = ROOT / "src" / "scenes" / "180rs-chicken-thali"

FPS = 30

# Verified acoustic phrase anchors (in seconds) matched directly against voiceover.wav
# Each entry: (start_sec, end_sec, words_in_phrase)
VERIFIED_PHRASE_ANCHORS = [
    # Scene 1: "बाहर 380 की चिकन थाली, यहाँ सिर्फ 180 में अनलिमिटेड, फिर भी मालिक लाखों कैसे कमाता है?"
    (0.02, 0.40, ["बाहर"]),
    (0.46, 1.00, ["380"]),
    (1.04, 1.54, ["की", "चिकन", "थाली,"]),
    (1.64, 2.08, ["यहाँ", "सिर्फ"]),
    (2.24, 2.88, ["180", "में"]),
    (2.94, 3.36, ["अनलिमिटेड,"]),
    (3.74, 5.49, ["फिर", "भी", "मालिक", "लाखों", "कैसे", "कमाता", "है?"]),

    # Scene 2: "ना इसमें मिलावट है, ना घाटा, इसके पीछे किचन के तीन ऐसे सीक्रेट हैं जिन्हें आप कभी पकड़ नहीं पाते।"
    (5.81, 6.87, ["ना", "इसमें", "मिलावट", "है,"]),
    (6.93, 7.49, ["ना", "घाटा,"]),
    (7.81, 8.25, ["इसके", "पीछे"]),
    (8.35, 8.67, ["किचन", "के"]),
    (8.84, 9.98, ["तीन", "ऐसे", "सीक्रेट", "हैं"]),
    (10.10, 10.94, ["जिन्हें", "आप", "कभी", "पकड़", "नहीं", "पाते।"]),

    # Scene 3: "पहला, चिकन के पीस हमेशा फिक्स होते हैं, अनलिमिटेड सिर्फ रस्सा और भाकरी है,"
    (11.46, 11.72, ["पहला,"]),
    (12.16, 12.56, ["चिकन", "के", "पीस"]),
    (12.60, 13.12, ["हमेशा"]),
    (13.22, 13.66, ["फिक्स", "होते", "हैं,"]),
    (13.96, 14.64, ["अनलिमिटेड", "सिर्फ"]),
    (14.68, 15.76, ["रस्सा", "और", "भाकरी", "है,"]),

    # Scene 4: "और एक लीटर गाढ़ा रस्सा मात्र 15 रुपये में बनता है।"
    (16.04, 16.16, ["और"]),
    (16.32, 17.72, ["एक", "लीटर", "गाढ़ा", "रस्सा", "मात्र"]),
    (17.80, 18.64, ["15", "रुपये", "में", "बनता", "है।"]),

    # Scene 5: "दूसरा, मोटी भाकरी रस्से के साथ पेट जल्दी भर देती है,"
    (19.10, 19.44, ["दूसरा,"]),
    (19.84, 21.06, ["मोटी", "भाकरी", "रस्से", "के", "साथ"]),
    (21.18, 22.10, ["पेट", "जल्दी", "भर", "देती", "है,"]),

    # Scene 6: "और उभरे तले वाली कटोरी भरी दिखती है, पर उसमें 25 परसेंट कम ग्रेवी आती है।"
    (22.41, 22.51, ["और"]),
    (22.61, 24.29, ["उभरे", "तले", "वाली", "कटोरी", "भरी", "दिखती", "है,"]),
    (24.47, 24.85, ["पर", "उसमें"]),
    (24.95, 25.61, ["25", "परसेंट"]),
    (25.71, 26.49, ["कम", "ग्रेवी", "आती", "है।"]),

    # Scene 7: "तीसरा, तीखे रस्से के बाद आप 25 रुपये की ठंडी छाछ या सोलकढ़ी लेते हो, जिसकी लागत सिर्फ 6 रुपये है, सीधा 19 रुपये शुद्ध मुनाफा।"
    (27.12, 27.38, ["तीसरा,"]),
    (27.80, 28.74, ["तीखे", "रस्से", "के", "बाद"]),
    (28.86, 28.94, ["आप"]),
    (28.98, 29.52, ["25", "रुपये"]),
    (29.58, 31.10, ["की", "ठंडी", "छाछ", "या", "सोलकढ़ी", "लेते", "हो,"]),
    (31.39, 32.23, ["जिसकी", "लागत", "सिर्फ"]),
    (32.38, 32.95, ["6", "रुपये", "है,"]),
    (33.21, 33.67, ["सीधा"]),
    (33.74, 34.25, ["19", "रुपये"]),
    (34.29, 35.07, ["शुद्ध", "मुनाफा।"]),

    # Scene 8: "सारे खर्चे काटकर भी हर ग्राहक से 80 रुपये तक बचते हैं, वरना खुद सोचिए"
    (35.54, 36.42, ["सारे", "खर्चे", "काटकर", "भी"]),
    (36.46, 37.34, ["हर", "ग्राहक", "से"]),
    (37.42, 37.76, ["80", "रुपये"]),
    (37.80, 38.28, ["तक", "बचते", "हैं,"]),
    (38.62, 39.26, ["वरना", "खुद", "सोचिए"]),
]

SPOKEN_MORA_OVERRIDES = {
    "380": 5.5,       # तीन सौ अस्सी
    "180": 5.5,       # एक सौ अस्सी
    "15": 3.0,        # पंद्रह
    "25": 3.0,        # पच्चीस
    "6": 1.8,         # छह
    "19": 3.0,        # उन्नीस
    "80": 2.5,        # अस्सी
    "अनलिमिटेड,": 4.8,
    "अनलिमिटेड": 4.8,
    "सोलकढ़ी": 4.2,
    "मिलावट": 3.6,
    "सीक्रेट": 3.2,
    "परसेंट": 3.2,
}

VOWEL_CHARS = set("अआइईउऊऋएऐओऔािीुूृेैोौ")
HALANT = "्"


def estimate_word_weight(word: str) -> float:
    clean = word.strip(".,?!।")
    if clean in SPOKEN_MORA_OVERRIDES or word in SPOKEN_MORA_OVERRIDES:
        return SPOKEN_MORA_OVERRIDES.get(word, SPOKEN_MORA_OVERRIDES.get(clean, 2.5))
    # Count Devanagari syllables roughly: consonants minus halants + standalone vowels + matra weight
    weight = 0.0
    for idx, ch in enumerate(clean):
        if ch in VOWEL_CHARS:
            weight += 1.0
        elif "\u0915" <= ch <= "\u0939":
            next_ch = clean[idx + 1] if idx + 1 < len(clean) else ""
            if next_ch != HALANT:
                weight += 0.9
        elif ch.isalnum():
            weight += 0.6
    return max(1.1, weight)


def snap_to_local_valley(rms: np.ndarray, target_sec: float, min_sec: float, max_sec: float) -> float:
    """Snap a boundary within +-70ms to the lowest local RMS dip without crossing bounds."""
    win_step = 0.01
    lo = max(min_sec, target_sec - 0.07)
    hi = min(max_sec, target_sec + 0.07)
    i0 = max(0, int(lo / win_step))
    i1 = min(len(rms) - 1, int(hi / win_step))
    if i1 <= i0:
        return target_sec
    best_idx = i0 + int(np.argmin(rms[i0 : i1 + 1]))
    return best_idx * win_step


def align_words(vo_path: Path):
    with wave.open(str(vo_path), "rb") as w:
        sr = w.getframerate()
        pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0

    step = int(sr * 0.01)  # 10ms RMS grid
    rms = np.array(
        [math.sqrt(float(np.mean(pcm[i : i + step] ** 2))) for i in range(0, len(pcm) - step, step)]
    )

    words_out = []
    for start_s, end_s, wlist in VERIFIED_PHRASE_ANCHORS:
        if len(wlist) == 1:
            s_ms = round(start_s * 1000)
            e_ms = round(end_s * 1000)
            words_out.append(
                {
                    "word": wlist[0],
                    "startSec": round(start_s, 3),
                    "endSec": round(end_s, 3),
                    "startMs": s_ms,
                    "endMs": e_ms,
                    "startFrame": round(start_s * FPS),
                    "endFrame": max(round(start_s * FPS) + 1, round(end_s * FPS)),
                }
            )
            continue

        weights = [estimate_word_weight(w) for w in wlist]
        total_w = sum(weights)
        dur = end_s - start_s
        cursor = start_s
        boundaries = [start_s]
        for idx, wt in enumerate(weights[:-1]):
            raw_b = cursor + dur * (wt / total_w)
            min_b = boundaries[-1] + 0.09
            max_b = end_s - 0.09 * (len(wlist) - 1 - idx)
            snapped = snap_to_local_valley(rms, raw_b, min_b, max_b) if max_b > min_b else raw_b
            boundaries.append(snapped)
            cursor = raw_b
        boundaries.append(end_s)

        for wi, word in enumerate(wlist):
            ws = boundaries[wi]
            we = boundaries[wi + 1]
            words_out.append(
                {
                    "word": word,
                    "startSec": round(ws, 3),
                    "endSec": round(we, 3),
                    "startMs": round(ws * 1000),
                    "endMs": round(we * 1000),
                    "startFrame": round(ws * FPS),
                    "endFrame": max(round(ws * FPS) + 1, round(we * FPS)),
                }
            )
    return words_out


def build_caption_phrases(words_out):
    """Group word timestamps into tight 2-4 word Devanagari caption phrases."""
    # Curated tight phrase groupings (2-4 words each) matching exact speech rhythm
    groups = [
        (0, 2, "बाहर ₹380"),
        (2, 5, "की चिकन थाली"),
        (5, 7, "यहाँ सिर्फ"),
        (7, 10, "₹180 में अनलिमिटेड!"),
        (10, 13, "फिर भी मालिक"),
        (13, 17, "लाखों कैसे कमाता है?"),
        (17, 21, "ना इसमें मिलावट है"),
        (21, 23, "ना घाटा,"),
        (23, 27, "इसके पीछे किचन के"),
        (27, 31, "3 ऐसे सीक्रेट हैं"),
        (31, 34, "जिन्हें आप कभी"),
        (34, 37, "पकड़ नहीं पाते!"),
        (37, 41, "पहला, चिकन के पीस"),
        (41, 45, "हमेशा फिक्स होते हैं"),
        (45, 47, "अनलिमिटेड सिर्फ"),
        (47, 51, "रस्सा और भाकरी है"),
        (51, 54, "और 1 लीटर"),
        (54, 57, "गाढ़ा रस्सा मात्र"),
        (57, 62, "₹15 में बनता है!"),
        (62, 65, "दूसरा, मोटी भाकरी"),
        (65, 68, "रस्से के साथ"),
        (68, 73, "पेट जल्दी भर देती है"),
        (73, 77, "और उभरे तले वाली"),
        (77, 81, "कटोरी भरी दिखती है"),
        (81, 85, "पर उसमें 25%"),
        (85, 89, "कम ग्रेवी आती है!"),
        (89, 92, "तीसरा, तीखे रस्से"),
        (92, 95, "के बाद आप"),
        (95, 99, "₹25 की ठंडी"),
        (99, 102, "छाछ या सोलकढ़ी"),
        (102, 104, "लेते हो,"),
        (104, 107, "जिसकी लागत सिर्फ"),
        (107, 110, "₹6 है,"),
        (110, 113, "सीधा ₹19"),
        (113, 115, "शुद्ध मुनाफा!"),
        (115, 119, "सारे खर्चे काटकर भी"),
        (119, 122, "हर ग्राहक से"),
        (122, 127, "₹80 तक बचते हैं,"),
        (127, 130, "वरना खुद सोचिए..."),
    ]

    # Verify index coverage
    assert groups[0][0] == 0 and groups[-1][1] == len(words_out), (
        f"Group span mismatch: last={groups[-1][1]} vs words={len(words_out)}"
    )
    phrases = []
    for idx, (s_i, e_i, display_text) in enumerate(groups):
        slice_words = words_out[s_i:e_i]
        sf = slice_words[0]["startFrame"]
        ef = slice_words[-1]["endFrame"]
        phrases.append(
            {
                "id": idx + 1,
                "text": display_text,
                "startSec": slice_words[0]["startSec"],
                "endSec": slice_words[-1]["endSec"],
                "startFrame": sf,
                "endFrame": ef,
                "words": [
                    {
                        "word": w["word"],
                        "startFrame": w["startFrame"],
                        "endFrame": w["endFrame"],
                    }
                    for w in slice_words
                ],
            }
        )
    return phrases


def prepare_folders_and_clips():
    if LEGACY_PUBLIC.exists() and not PUBLIC_DIR.exists():
        LEGACY_PUBLIC.rename(PUBLIC_DIR)
        print(f"Adopted public/{LEGACY_PUBLIC.name} -> public/{PUBLIC_DIR.name}")

    CLIPS_DIR.mkdir(parents=True, exist_ok=True)
    RAW_ARCHIVE.mkdir(parents=True, exist_ok=True)
    SCENES_DIR.mkdir(parents=True, exist_ok=True)

    clip_jobs = [
        ("01_hook_owner_thali_209d8eb8_1080p.mp4", "01_hook_owner_thali.mp4", "crop=990:1760:45:12,scale=1080:1920"),
        ("02_kitchen_3_secrets_06b210ec_1080p.mp4", "02_kitchen_3_secrets.mp4", "crop=990:1760:45:12,scale=1080:1920"),
        ("03_secret1_fixed_chicken_d1431dee_1080p.mp4", "03_secret1_fixed_chicken.mp4", "crop=990:1760:45:12,scale=1080:1920"),
        ("04_secret1_rassa_15rs_e415e07e_1080p.mp4", "04_secret1_rassa_15rs.mp4", "crop=1008:1792:36:24,scale=1080:1920"),
        ("05_secret2_bhakri_eating_d81f1d87_1080p.mp4", "05_secret2_bhakri_eating.mp4", "crop=972:1728:54:20,scale=1080:1920"),
        ("06_secret2_katori_xray_65e845c6_1080p.mp4", "06_secret2_katori_xray.mp4", "crop=990:1760:45:12,scale=1080:1920"),
        ("07_secret3_solkadhi_chaas_a78b1501_1080p.mp4", "07_secret3_solkadhi_chaas.mp4", "crop=990:1760:45:12,scale=1080:1920"),
        ("08_outro_owner_profit_d5cb9b76_1080p.mp4", "08_outro_owner_profit.mp4", "crop=990:1760:45:12,scale=1080:1920"),
    ]

    for raw_name, out_name, vf in clip_jobs:
        raw_in_pub = PUBLIC_DIR / raw_name
        raw_in_arc = RAW_ARCHIVE / raw_name
        src_path = raw_in_pub if raw_in_pub.exists() else raw_in_arc
        if not src_path.exists():
            raise FileNotFoundError(f"Missing clip source: {raw_name}")

        out_path = CLIPS_DIR / out_name
        if not out_path.exists():
            subprocess.run(
                [
                    str(FFMPEG),
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(src_path),
                    "-an",
                    "-vf",
                    vf,
                    "-c:v",
                    "libx264",
                    "-preset",
                    "fast",
                    "-crf",
                    "16",
                    "-g",
                    "8",
                    "-bf",
                    "0",
                    "-pix_fmt",
                    "yuv420p",
                    "-movflags",
                    "+faststart",
                    str(out_path),
                ],
                check=True,
            )
            print(f"Built clean proxy clip: public/{PUBLIC_DIR.name}/clips/{out_name}")

        if raw_in_pub.exists():
            shutil.move(str(raw_in_pub), str(raw_in_arc))
            print(f"Archived raw original -> raw-assets/{PUBLIC_DIR.name}/{raw_name}")


def main():
    prepare_folders_and_clips()

    vo_path = PUBLIC_DIR / "voiceover.wav"
    probe_raw = subprocess.check_output(
        [str(FFPROBE), "-v", "quiet", "-print_format", "json", "-show_format", str(vo_path)],
        text=True,
    )
    vo_duration_sec = float(json.loads(probe_raw)["format"]["duration"])
    total_frames = math.ceil(vo_duration_sec * FPS)

    words_out = align_words(vo_path)
    phrases = build_caption_phrases(words_out)

    # Verify exact spoken cue indices so timeline constants match words_out directly
    def find_word(substr: str, after_idx: int = 0):
        for i in range(after_idx, len(words_out)):
            if substr in words_out[i]["word"]:
                return i, words_out[i]
        raise RuntimeError(f"Word not found: {substr}")

    i_380, w_380 = find_word("380")
    i_180, w_180 = find_word("180", i_380)
    i_milawat, w_milawat = find_word("मिलावट", i_180)
    i_ghata, w_ghata = find_word("घाटा", i_milawat)
    i_3sec, w_3sec = find_word("तीन", i_ghata)
    i_pahla, w_pahla = find_word("पहला", i_3sec)
    i_fix, w_fix = find_word("फिक्स", i_pahla)
    i_15rs, w_15rs = find_word("15", i_fix)
    i_dusra, w_dusra = find_word("दूसरा", i_15rs)
    i_pet, w_pet = find_word("पेट", i_dusra)
    i_25pct, w_25pct = find_word("25", i_pet)
    i_tisra, w_tisra = find_word("तीसरा", i_25pct)
    i_25rs, w_25rs = find_word("25", i_tisra)
    i_6rs, w_6rs = find_word("6", i_25rs)
    i_19rs, w_19rs = find_word("19", i_6rs)
    i_80rs, w_80rs = find_word("80", i_19rs)
    i_varna, w_varna = find_word("वरना", i_80rs)

    # Scene cut points placed squarely inside natural inter-sentence silence gaps
    # (never trimming voiceover.wav)
    s1_end = 170   # 5.667s (gap 5.49..5.81)
    s2_end = 336   # 11.200s (gap 10.94..11.46)
    s3_end = 477   # 15.900s (gap 15.76..16.04)
    s4_end = 566   # 18.867s (gap 18.64..19.10)
    s5_end = 668   # 22.267s (gap 22.10..22.41)
    s6_end = 804   # 26.800s (gap 26.49..27.12)
    s7_end = 1059  # 35.300s (gap 35.07..35.54)
    s8_end = total_frames  # 1189 frames = 39.633s

    scenes = [
        {"id": 1, "name": "Scene1_Hook", "clip": "180rs-chicken-thali/clips/01_hook_owner_thali.mp4", "start": 0, "end": s1_end - 1, "duration": s1_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 2, "name": "Scene2_ThreeSecrets", "clip": "180rs-chicken-thali/clips/02_kitchen_3_secrets.mp4", "start": s1_end, "end": s2_end - 1, "duration": s2_end - s1_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 3, "name": "Scene3_FixedChicken", "clip": "180rs-chicken-thali/clips/03_secret1_fixed_chicken.mp4", "start": s2_end, "end": s3_end - 1, "duration": s3_end - s2_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 4, "name": "Scene4_Rassa15Rs", "clip": "180rs-chicken-thali/clips/04_secret1_rassa_15rs.mp4", "start": s3_end, "end": s4_end - 1, "duration": s4_end - s3_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 5, "name": "Scene5_BhakriEating", "clip": "180rs-chicken-thali/clips/05_secret2_bhakri_eating.mp4", "start": s4_end, "end": s5_end - 1, "duration": s5_end - s4_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 6, "name": "Scene6_KatoriXray", "clip": "180rs-chicken-thali/clips/06_secret2_katori_xray.mp4", "start": s5_end, "end": s6_end - 1, "duration": s6_end - s5_end, "playbackRate": 1.0, "trimBefore": 0},
        {"id": 7, "name": "Scene7_SolkadhiChaas", "clip": "180rs-chicken-thali/clips/07_secret3_solkadhi_chaas.mp4", "start": s6_end, "end": s7_end - 1, "duration": s7_end - s6_end, "playbackRate": 0.90, "trimBefore": 0},
        {"id": 8, "name": "Scene8_OutroProfit", "clip": "180rs-chicken-thali/clips/08_outro_owner_profit.mp4", "start": s7_end, "end": s8_end - 1, "duration": s8_end - s7_end, "playbackRate": 1.0, "trimBefore": 45},
    ]

    cues = {
        "price380Frame": w_380["startFrame"],
        "price180Frame": w_180["startFrame"],
        "milawatFrame": w_milawat["startFrame"],
        "ghataFrame": w_ghata["startFrame"],
        "threeSecretsFrame": w_3sec["startFrame"],
        "secret1UnlockFrame": w_pahla["startFrame"],
        "fixedStampFrame": w_fix["startFrame"],
        "rassa15Frame": w_15rs["startFrame"],
        "secret2UnlockFrame": w_dusra["startFrame"],
        "fullnessSurgeFrame": w_pet["startFrame"],
        "caliper25Frame": w_25pct["startFrame"],
        "secret3UnlockFrame": w_tisra["startFrame"],
        "receipt25Frame": w_25rs["startFrame"],
        "receipt6Frame": w_6rs["startFrame"],
        "receipt19Frame": w_19rs["startFrame"],
        "profit80Frame": w_80rs["startFrame"],
        "loopExitFrame": total_frames - 6,
        "varnaFrame": w_varna["startFrame"],
    }

    ts_content = f'''/**
 * Audio-First Timeline & Exact Word-Level Synchronization
 * Extracted from public/180rs-chicken-thali/voiceover.wav (never stretched or trimmed).
 * Total Duration: {vo_duration_sec:.6f}s -> {total_frames} frames @ {FPS}fps
 */

export const CHICKEN_THALI_FPS = {FPS};
export const AUDIO_DURATION_SEC = {vo_duration_sec:.6f};
export const CHICKEN_THALI_TOTAL_FRAMES = {total_frames};

export interface WordTimestamp {{
  word: string;
  startSec: number;
  endSec: number;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
}}

export interface CaptionWord {{
  word: string;
  startFrame: number;
  endFrame: number;
}}

export interface CaptionPhrase {{
  id: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}}

export interface SceneBeat {{
  id: number;
  name: string;
  clip: string;
  start: number;
  end: number;
  duration: number;
  playbackRate: number;
  trimBefore: number;
}}

export const SCENE_BEATS: SceneBeat[] = {json.dumps(scenes, indent=2, ensure_ascii=False)};

export const CUE_FRAMES = {json.dumps(cues, indent=2)} as const;

export const WORD_TIMESTAMPS: WordTimestamp[] = {json.dumps(words_out, indent=2, ensure_ascii=False)};

export const CAPTION_PHRASES: CaptionPhrase[] = {json.dumps(phrases, indent=2, ensure_ascii=False)};
'''

    timeline_path = SCENES_DIR / "timeline.ts"
    timeline_path.write_text(ts_content, encoding="utf-8")

    # Write episode.config.json for repo smart-render compatibility
    ep_cfg = {
        "slug": "180rs-chicken-thali",
        "fps": FPS,
        "compositionId": "ChickenThaliShort",
        "thumbId": "ChickenThaliThumb",
        "outFile": "chicken_thali_short.mp4",
        "scenes": [{"id": s["id"], "name": s["name"], "start": s["start"], "end": s["end"]} for s in scenes],
    }
    (SCENES_DIR / "episode.config.json").write_text(json.dumps(ep_cfg, indent=2), encoding="utf-8")

    print(f"Wrote {timeline_path} ({len(words_out)} words, {len(phrases)} caption phrases, {total_frames} frames @ {FPS}fps)")
    print("Cues:", json.dumps(cues, indent=2))


if __name__ == "__main__":
    main()
