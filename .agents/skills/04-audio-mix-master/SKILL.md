---
name: 04-audio-mix-master
description: Tightens raw voice.wav into voice_tight.wav via scripts/tighten_voice.py, validates words.srt sync, mixes 3-act real MP3 BGM crossfades plus frame-accurate diegetic foley SFX from timeline.json, verifies all .mp4 clips are muted, typechecks, and renders the final 1080x1920 30fps H.264 CRF 18 master to out/<video-name>-final.mp4.
---

# 04 — Audio Mix & Master (`voice_tight.wav` -> `out/<video-name>-final.mp4`)

Read `AGENTS.md` before executing this skill. **Voice is hero (`1.0`). Zero synthesized/procedural BGM loops.**

---

## Phase A — Voice Tightening & SRT Sync Lock (Run BEFORE Animating!)

1. Keep `public/<video-name>/voice.wav` untouched as the raw backup.
2. Run FFmpeg `silencedetect` segment slicing & stitching:

```powershell
python scripts/tighten_voice.py <video-name> --atempo 1.03 --silence-db -38 --max-gap 0.14
```

   - Compresses internal silences `> 0.25s` down to `~0.14s` with **`15ms` micro-crossfades** so Hindi opening consonants (`क`, `त`, `प`, `स`) are NEVER clipped by brutal raw `silenceremove`.
   - Keep `--atempo` strictly **`<= 1.06`** (Law 8 / Ban 8; default `1.03`, or `1.00` if already brisk).
   - For a major narrative twist pause, leave one deliberate `~0.24s` beat (`--twist-at` or manual segment trim).
   - Peak-normalizes cleanly to **`-1 dB`** and prints exact `ffprobe` duration + total **`30fps`** frame count.
3. Generate or align word-level `public/<video-name>/words.srt` strictly against **`voice_tight.wav`** (never against the raw `voice.wav`).
   - **Hindi Script Rule:** Because local Whisper `base` may emit Hindi speech in Urdu/Perso-Arabic script or drift on short chunks, **always DP-align the user's exact Hindi Devanagari script** onto the acoustic word timestamps (`scripts/prepare_audio.py` `dp_align_words` + `normalize_phonetic`), strip `<short pause>` / markup tags, verify zero non-Devanagari stray scripts (`[\u0600-\u06FF\uAC00-\uD7AF\u0370-\u03FF]`), and smooth any bunched `< 40ms` cues.
4. Verify the last SRT end timestamp matches `voice_tight.wav` duration within `±0.25s`. Do **NOT** begin scene editing until `voice_tight.wav` AND verified Devanagari `words.srt` are both ready and the user's images/clips are placed in `public/<video-name>/`.

---

## Phase B — Master Audio Track Component (`src/compositions/<video-name>/MasterAudioTrack.tsx`)

1. **BGM Library Resolution (Real MP3s Only):**
   - Primary contract: `public/assets/bgm/` (`curiosity.mp3`, `tension.mp3`, `relief.mp3` — real copyright-safe tracks).
   - Legacy fallback if user keeps shared tracks there: `public/bgm/` (e.g. `investigative-pulse.mp3`, `suspense-mystery.mp3`, `noir-mystery.mp3`, `Reroqui - Suing.mp3`).
   - **Never generate procedural/sine-wave BGM loops.**
2. **3-Act BGM Crossfade (`0.10–0.13` volume, `0.8s` = `24f @ 30fps` crossfade):**
   - **Act 1 (`bgmAct: 1`):** Subtle pulse / curiosity bed
   - **Act 2 (`bgmAct: 2`):** Dark tension / science bed
   - **Act 3 (`bgmAct: 3`):** Warm hopeful relief piano bed
   - Use `startFrom={Math.round(startOffsetSec * fps)}` on `<Audio>` to skip silent track intros so energy arrives cleanly on Frame 0.
3. **Diegetic Foley SFX (`0.14–0.22` volume):**
   - Resolve from `public/assets/sfx/` first (or existing real foley in `public/sfx/`).
   - Map every cue directly from `timeline.json` `sfxCues` using `<Sequence from={Math.round(atSec * fps)} layout="none">`.
   - Attach strictly to real physical actions (switch clicks, steel clinks, liquid pours, paper slides, marker squeaks, mechanical flip-counter ticks).
   - **Ban 6 Check:** Zero loud hissy whoosh spam on cuts. Any rare subtle air transition must be pre-filtered low-pass **`<= 1200 Hz`** and mixed at **`<= 0.14`**.
4. **Mute Audit:**
   Confirm every `<OffthreadVideo>` / `<Video>` `.mp4` clip across `src/scenes/<video-name>/` and `src/compositions/<video-name>/` explicitly passes **`muted` and `volume={0}`**.

---

## Phase C — Final Approval Gate, Verification & Render

1. **MANDATORY APPROVAL GATE (Abort immediately if exit code !== 0):**

```powershell
node scripts/check_final_gate.mjs <video-name>
```

   Never skip or bypass this gate. If ANY scene (`00_hook` through `99_outro`) is unapproved, missing from `src/scenes/<video-name>/`, unregistered in `registry.ts` / `dioramaRegistry.ts`, or `finalRenderUnlocked !== true`, STOP and report the failing scenes immediately.

2. Typecheck entire repository cleanly:

```powershell
npx tsc --noEmit
```

3. Render final Full HD master (`1080×1920`, `30fps`, `h264`, `crf 18`, `yuv420p`):

```powershell
npx remotion render src/index.ts <CompositionId> out/<video-name>-final.mp4 --codec=h264 --crf=18 --pixel-format=yuv420p --fps=30
```

4. Verify output with `ffprobe`:
   - Dimensions: `1080×1920`, `yuv420p`, `30fps`
   - Runtime: `80–125s` (matches `voice_tight.wav` tightly, zero trailing dead silence)
   - Spot-check audio balance: voice clear at front (`1.0`), BGM warm underneath (`0.10–0.13`), zero clipping, zero unmuted AI clip noise.
   - Verify looping visual symmetry: final frame flows back naturally into Shot 1 Frame 0.
