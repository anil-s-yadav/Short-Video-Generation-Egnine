# YouTube Shorts Video Generation Rules (Cross-PC Strategy)

These rules govern every Short generated in this repository (`1080×1920`, `60fps`). Follow them strictly on every episode (`src/scenes/<slug>/`).

## 1. Visual Minimalism & Anti-Clutter (CRITICAL)
- **ONE focus per beat:** Show **1 clear hero prop, diagram, or video clip** at a time. Never stack 3+ cards, comparison panels, badges, or icon bars simultaneously on screen.
- **No reading overload (`<= 3` words rule):** `TopHinglishCaptions` already carries the full spoken narration word-by-word. On-screen text overlays (`WordPunch` or labels) must NEVER exceed **1–3 punchy words** (e.g., `342+ AQI`, `30x SMALLER`, `LUNGS`, `N95`). Never render explanatory sentences or multi-bullet `PinnedCard` lists on screen.
- **Break the two-line title habit:** Do NOT slap a 2-line `"Small white line + Big bold line"` `TopTitle` across every scene. Omit `setupLine` for single punch hooks when used, or drop persistent top titles mid-scene once the beat starts so only one short caption line + clean visuals compete for attention.
- **Keep Bottom 25% Clear (`y >= 1440px`):** Never place captions or critical graphics inside the bottom YouTube Shorts UI zone.

## 2. Editing-First Visual Craft (Instead of Text Boxes)
Use `src/engine/EditFX.tsx` primitives and camera motion instead of wrapping assets inside bordered dark boxes:
- **`PunchZoom`:** Animate scale ramps, speed push-ins (`1.0 -> 1.18`), breathing/heartbeat scale pulses, and directional pans anchored to the focal subject.
- **`WhipCut`:** Use brisk `8–12 frame` horizontal, vertical, or zoom-through cuts between internal beats instead of static fading cards.
- **`ImpactFlash` & Micro-Shake (`CameraRig`):** Accentuate key reveals and sound effects with brief optical flashes and `3–5px` decaying camera shakes.
- **`FocalSpotlight`:** Isolate cutouts and footage directly on full-bleed atmospheric backdrops using soft radial vignettes instead of drawing bordered rounded-rectangle UI boxes around them.
- **`WordPunch`:** Flash short 1–3 word anchors cleanly on stroke/shadow typography (`Montserrat 900`, NO pill backgrounds) and exit them once the beat passes.

## 3. Audio & Timing Discipline
- **Voiceover is hero (`1.0` = `100%` volume):** Respect the user's supplied speed (`playbackRate = 1.0` when pre-sped).
- **BGM subtle (`0.08–0.11` volume):** Always fade (`dropouts`) before key twists; keep SFX `<= 0.25`.
- **Never use `default.mp3` anywhere.**

## 4. Folder & Asset Hygiene (`public/`)
- **One canonical `kebab-case` folder per episode (`public/<slug>/`):** Never create a second `public/<slug>/` folder if assets were dropped into a space or underscore folder (e.g., `public/Topic Name/` or `public/Topic_Name/`). Rename/adopt that folder to `public/<slug>/` first (`npm run new:episode` and `npm run clean:public -- --fix` enforce this automatically).
- **Centralized Background Music (`public/bgm/`):** Store ALL background music tracks inside `public/bgm/` and register them in `src/engine/audio/bgmMap.ts` (`<AudioEngine bgmKey="..." />`). Never duplicate or cross-borrow BGM MP3s across episode folders.
- **Keep processed derivatives inside `public/<slug>/clips/` and `public/<slug>/cutouts/`** and move unreferenced raw source originals to `raw-assets/<slug>/` once finished, since Remotion copies active `public/` assets during renders.
