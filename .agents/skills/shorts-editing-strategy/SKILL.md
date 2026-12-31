---
name: shorts-editing-strategy
description: Enforces low-clutter, UltraMinds-style editing-first YouTube Shorts design (30fps fast default for 24fps AI clips or 60fps on request, 2-3s fast grounded cuts, mobile safe-zone HUD callouts <=3 words, zero top caption bar clutter, ContactShadow floor integration, seamless audio+visual loop). Read before authoring or editing any episode in src/scenes/<slug>/.
---

# High-Retention Editing-First YouTube Shorts Strategy (`30fps` Default / `60fps` Optional)

Apply these mandatory rules whenever building or editing any Remotion episode inside `src/scenes/<slug>/`:

1. **Zero Top-Caption Eye-Bounce & `<= 3` Word HUD Discipline:**
   - Default to a **clean visual HUD layout** (omit top full-sentence `TopHinglishCaptions` unless explicitly requested so eyes stay locked mid-frame without colliding with YouTube's top Shorts UI).
   - Use `<WordPunch />`, `<HudBadge />`, `<CounterPunch />`, `<RubberStamp />`, and `<ArcPointer />` (`src/engine/EditFX.tsx`) strictly for **1–3 punchy words/metrics** (`DON'T RUN ❌`, `11,000 VOLTS`, `6,000 V`, `30 FEET SAFE`).
   - Never render multi-sentence explanation cards, stacked icon bars, or persistent two-line titles (`TopTitle`) across scenes.

2. **Mobile Shorts Safe Zone (`18%`–`72%` Y, `>= 12%` Right Clear):**
   - Place ALL critical HUD callouts, badges, counters, and focus props cleanly between **`18%` from top (`y >= 346px`)** and **`28%` from bottom (`y <= 1382px`)**.
   - Keep at least **`12%` margin from the right edge (`right >= 136px`)** so YouTube's Like/Comment/Share buttons never cover text or numbers.

3. **Fast `2–3s` Grounded Cuts, Start-With-Motion Hook & Zero Visual Repetition:**
   - **Start with Motion (`0.0s–2.0s`):** Never open on a static wide establishing shot for `0–2s`. Trigger a quick dynamic zoom (`>= 18–25%` delta), pan, or snappy cut to a tight close-up angle (e.g., steam, spark, key prop) within the first **`0.8–1.2s`** to hook viewers immediately.
   - Never spoil later character poses/assets in the opening `0–2.5s` hook.
   - Cut cleanly every `2–3s` across varied visual subjects (live `clips/*.mp4` B-roll, SVG diagrams, grounded character actions) using hard cuts or brisk `8–10f` `<WhipCut />`, `<GlitchSplit />`, `<ImpactFlash />`, and `<PunchZoom />` (`scale 1.0 → 1.15` push-ins or `1.18 → 1.05` pull-outs).
   - **Grounded Cutout Rule:** Remove artificial neon outer glows (`drop-shadow(0 0 ... red)`) from floor/road cutouts; seat shoes directly onto the road horizon using `<ContactShadow />` + gentle parallax + atmospheric particles/rain in front (`zIndex > cutout`).

4. **Sample-Accurate Audio Sync, `<= 0.10s` Pause Trim & Seamless Replay Loop:**
   - Trim **every pause longer than `0.10s`** (e.g., right before *"पर रुकिए"*, *"ताकि"*, transitions) down to a crisp `0.08s` breath via `npm run tighten:vo <slug>` or passing `voiceSegments` directly to `<AudioEngine />` (`src/engine/audio/trimPauses.ts`).
   - Measure exact speech bursts via `ffmpeg silencedetect` before setting cut frames or SFX. When speeding voiceover (`1.15x–1.2x`), use pre-`atempo` `atrim` in FFmpeg (`voiceover-synced.mp3`) so timestamps never drift mid-video.
   - Insert a **`0.18s–0.22s` silence micro-beat** before the ending loop hook word (e.g. `"क्योंकि—"`), keep that closing word unsped (`0.92x–1.0x`), leave **`0.08s–0.12s` safety pad**, remove clutter text on the final `0.3s`, and flash straight into Frame `0`'s opening visual shot.
   - `voiceoverVolume = 1.0`, BGM in `public/bgm/` via `bgmKey` (`0.08–0.11`, dipped smoothly on reveals), SFX `<= 0.25`, zero `default.mp3`.
