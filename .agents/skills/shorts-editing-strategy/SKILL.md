---
name: shorts-editing-strategy
description: Enforces low-clutter, editing-first YouTube Shorts design (max 1 focal subject per beat, <=3 word overlays, dynamic PunchZoom/WhipCut/ImpactFlash pacing, no multi-sentence cards or repetitive two-line titles). Read before authoring or editing any episode in src/scenes/<slug>/.
---

# Clean Editing-First YouTube Shorts Strategy

Apply these mandatory rules whenever building or editing any Remotion episode inside `src/scenes/<slug>/`:

1. **Zero Reading Overload (`1–3` Words Max on Visuals):**
   - `TopHinglishCaptions` already displays spoken sentences word-by-word near the top safe zone (`top: 13%–15%`).
   - Do **not** add explanatory sentences, multi-bullet `PinnedCard` blocks, 3-row stacked stage boxes, or repeated summary pills.
   - Use `<WordPunch text="..." />` (`src/engine/EditFX.tsx`) strictly for **1–3 word** scannable punch labels (`342+ AQI`, `30x SMALLER`, `LUNGS`, `BLOOD`, `HEART`, `N95`).

2. **No Repetitive Two-Line TopTitle Fatigue:**
   - Never pin a persistent two-line (`small white + big bold`) `<TopTitle>` across every single scene.
   - When a scene needs a headline, pass single-line `punchLine` without `setupLine` (2–3 words max) and exit it quickly (`1.5–3s`) rather than locking it permanently above every beat.

3. **One Hero Focus Per Beat:**
   - Render **1 dominant visual** (video clip, 3D organ cutout, physical prop, or counter) filling the canvas cleanly at a time.
   - Sequential ideas (`Lungs -> Blood -> Heart`, or `Cloth Mask -> N95 Mask`) MUST play as **sequential full-stage cuts**, never crammed together simultaneously as stacked boxes.

4. **Replace Boxed UI with Pure Editing (`src/engine/EditFX.tsx`):**
   - Avoid drawing bordered dark rectangle boxes around videos/props unless physically meaningful (e.g. a phone frame).
   - Drive attention with **`PunchZoom`** (keyframed push-ins, whip zooms, breathing/heartbeat scale pulses), **`WhipCut`** (`8–12f` directional transitions), **`ImpactFlash`** + `shakeAtFrame`, and **`FocalSpotlight`** depth vignettes.

5. **Safe Zones & Audio Locks:**
   - Keep `y >= 1440px` (bottom 25%) 100% clear of captions and key visuals.
   - `voiceoverVolume = 1.0`, preserve supplied `playbackRate` (`1.0` if user pre-sped), BGM `<= 0.11`, SFX `<= 0.25`, zero `default.mp3`.
