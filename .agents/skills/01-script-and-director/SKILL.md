---
name: 01-script-and-director
description: Writes or audits 80-125s Hindi explainer scripts using the 6-Beat Viral Skeleton with Indian cultural grounding, Google AI Studio TTS vocal tags, safety/fact checks, and outputs public/<video-name>/timeline.json plus 2K Nano Banana/Flow image_prompts.md split into Layers A-D.
---

# 01 — Script & Director (`timeline.json` + `image_prompts.md`)

Read `AGENTS.md` before running this skill. Every output MUST obey the **10 Winners Laws** and **8 Loser Bans**.

---

## 1. Script Audit & 6-Beat Viral Skeleton (`80–125s` Full Runtime)

Target `~190–280` crisp Hindi words (spoken at natural calm-urgent documentary pace so `voice_tight.wav` lands between `80s` and `125s`, never a rushed 35s trivia clip).

1. **Beat 1 — Pattern-Interrupt Indian Opening (`0–8s`):**
   Open mid-action on an unmistakable everyday Indian moment/object (steel thali, Indian modular switch, LPG regulator, ceiling fan, mixer jar, pressure cooker, morning balcony). State the surprising stake immediately without "Hello friends" or channel intros.
2. **Beat 2 — Familiar Myth Voiced (`8–20s`):**
   Voice the exact belief the viewer's family or friends say out loud (*"log kehte hain..."*, *"Ghar pe sab bolte hain..."*) so the viewer feels seen and enters an open curiosity loop.
3. **Beat 3 — At Least 2 Hidden Visual Mechanisms (`20–65s`):**
   Pull the camera **inside** the object or body (World 3 cutaway/micro world + World 2 mustard studio explainer). Show **at least two distinct cause-and-effect physical stages** (*Mechanism 1 -> triggers -> Mechanism 2*). Never replace visual mechanisms with vague filler ("body is smart", "bahut badi galti").
4. **Beat 4 — Specific Numbers + Named Authority Proof (`65–88s`):**
   Cite exact real measurements, dates, BIS/IS codes, Indian helplines (e.g., `1906` LPG emergency), peer-reviewed journal names, or university studies — designed for `PaperProofCard` (with highlighter bars) and `MechanicalFlipCounter`.
5. **Beat 5 — Concrete 3-Step Takeaway or Honest Nuance (`88–108s`):**
   Give **3 actionable, realistic Indian household steps** OR an honest balanced nuance (*"kab safe hai, kab khatra hai"*). No dry 6-item medical disclaimer endings.
6. **Beat 6 — High-Converting Closer + Looping Symmetry (`108–125s`):**
   Return visually to the Frame-0 location/hero object (Law 7). Pair with either:
   - **Family-Protection Share CTA** (`ShareOutroStage variant="family_chat"`) — e.g., sending the Frame-0 visual into the `FAMILY` group, OR
   - **Social-Ammunition + Binary Comment Poll** (`ShareOutroStage variant="binary_poll"`) — two clear stacked options.
   **NEVER** use generic `"follow karo"` / `"like share subscribe"` Instagram CTAs.

---

## 2. Safety, Logic & Hindi TTS Gate

- **Fact-Check Gate:** Verify every number, chemical/electrical/medical mechanism, date, journal name, and helpline before locking the script. Never invent fake study citations or exact percentages.
- **Indian Grounding Check:** Replace Western examples (no bacon, sausage, 110V US outlets, Fahrenheit) with relatable Indian context (Indian 5A/15A 3-pin sockets, steel utensils, mustard oil, ₹ pricing, Celsius, Indian room aesthetics).
- **Zero Fluff / Zero Em-Dashes:** Strip ChatGPT/WebMD filler phrases and remove **all em-dashes (`—`)** from spoken Hindi TTS text (replace with commas or full stops so Google AI Studio TTS never inserts unnatural robotic pauses).
- **AI Studio TTS Delivery Package:** Always emit:
  - A **Style Instruction** prompt (tone, pacing, breath control, documentary authority, zero radio-DJ hype)
  - Full Hindi Devanagari script annotated with concise **`[bracket]` vocal energy tags** (e.g., `[curious, brisk]`, `[lower voice, slight pause]`, `[sharp reveal]`, `[warm reassuring]`) — remind the user whether the TTS voice strips brackets or expects them strictly in the Style box.

---

## 3. Director Blueprint Output (`public/<video-name>/timeline.json`)

Map every shot (`2.5s–4.5s` visual cadence; never hold one static angle `7+` seconds; rotate across Color Worlds `1 -> 2 -> 3 -> 4` every `4–8s`) strictly to `public/<video-name>/words.srt` once `voice_tight.wav` exists (or draft provisional timestamps marked `"timingLocked": false` before audio recording):

```json
{
  "videoName": "my-explainer",
  "compositionId": "MyExplainerShort",
  "fps": 30,
  "width": 1080,
  "height": 1920,
  "timingLocked": true,
  "textMode": "mayank_headlines",
  "totalDurationSec": 96.4,
  "shots": [
    {
      "shotId": 1,
      "startSec": 0.0,
      "endSec": 3.4,
      "spokenText": "Exact spoken Hindi line covered by this shot.",
      "colorWorld": 1,
      "worldKey": "reality",
      "textMode": "mayank_headlines",
      "headlineTop": "INDIAN HOME",
      "headlineBottom": "HIDDEN SPARK",
      "headlineAccent": "orange",
      "cameraMotion": "push-in 1.00 -> 1.08 + subtle handheld breath",
      "layers": {
        "bg": "bg_01_kitchen_morning.png",
        "props": ["prop_01_switch_off.png", "prop_01_switch_on.png", "prop_02_hand_reach.png"],
        "overlays": ["ElectricArcOverlay", "OpenLoopPill"]
      },
      "causeAndEffect": "Hand presses rocker -> switch swaps OFF->ON -> blue arc flares -> wall dims briefly + contact shadow tightens.",
      "bgmAct": 1,
      "sfxCues": [
        { "atSec": 0.85, "file": "switch_click.wav", "volume": 0.18, "note": "physical rocker snap" },
        { "atSec": 0.92, "file": "electric-zap.mp3", "volume": 0.16, "note": "micro arc spark" }
      ]
    }
  ]
}
```

Check before saving `timeline.json`:
- Shot 1 (`Frame 0`, `0.0s–2.0s`) opens bright, high-contrast, mid-action (`colorWorld: 1`), with **active opening motion inside the first `1.0s`** — plan either a decisive push/whip-zoom (`>= 18–25%` delta) or a snappy cut to a tight close-up angle (steam, spark, needle, hand detail) within `0.8–1.2s`. Never script a static wide establishing hold from `0s` to `2s`.
- Final 5–8s return to the Shot 1 visual world/hero prop (Looping Visual Symmetry).
- Zero bottom karaoke subtitle cues; `textMode` is strictly `"mayank_headlines"` or `"tubegenix_clean"`.
- Zero redundant red pill badges repeating `headlineBottom`.
- Every `sfxCues` entry is diegetic object foley (`0.14–0.22`) — zero whoosh spam on cuts (any rare air sound must specify `"lowpassHz": 1200` and `volume <= 0.14`).
- Max **2–3** `.mp4` fluid clips across the entire Short (flames, curling smoke, subtle blink).

---

## 4. 2K Image & Clip Prompt Sheet (`public/<video-name>/image_prompts.md`)

Output clean copy-paste prompt blocks for **Google Flow / Nano Banana** organized into **4 exact layers**:

### Layer A — Clean Background Plates (`9:16`, 2K)
- Empty stage only — **zero foreground hero props or actors baked in**.
- Consistent **top-left soft studio / window light** matching all prop lighting.
- Name files `bg_XX_<desc>.png`. Specify photorealistic surface textures (painted plaster micro-grain, wood grain, stainless steel reflections, Indian architectural cues, warm golden-mustard tabletop paper for World 2, deep macro cutaway chamber for World 3).

### Layer B — Isolated Hero Props & Limbs (`1:1` or `9:16`, 2K)
- **Solid `#00FF00` bright pure chroma green background**, flat even lighting across green, **zero floor shadows baked onto the green**, crisp silhouette edges, NO green-colored clothing/objects inside the prop unless noted.
- Photorealistic tactile materiality: steel micro-scratches, skin pores/hairs, matte brass patina, weathered plastic bevels, moisture droplets.
- Name raw files `prop_XX_<desc>_raw.png` so `scripts/prep_assets.py` strips `#00FF00` automatically into `prop_XX_<desc>.png`.

### Layer C — State-Swap Pairs (Locked Pixel Alignment)
- Explicitly instruct the operator: **Generate the "Before" state first, then upload the Before image as the exact reference image in Flow** to edit ONLY the changing detail (e.g., rocker OFF -> ON, flame blue -> orange-soot, coil cool -> glowing red, lung clean -> soot-darkened) keeping camera angle, crop, and framing pixel-locked.

### Layer D — Optional Fluid Video Clips (MAX 2–3 Clips Total)
- Reserve strictly for organic fluid motion impossible to fake cleanly with PNG layers: curling smoke, open flame flicker, gentle steam, or subtle human blink/breathing.
- Simple **single-action** camera-locked prompts (`5s`, muted `volume={0}` in Remotion, `scale >= 1.08` crop).
- Frame humans **chest-up** unless hands are strictly essential (avoids AI finger morphing).

---

## 5. Scene Approval State Machine Output (`public/<video-name>/scene_status.json`)

Whenever `timeline.json` is created for a video, **ALWAYS** generate `public/<video-name>/scene_status.json` matching every scene in exact sequential order (`00_hook` -> `01_scene` -> `02_scene` -> ... -> `NN_scene` -> `99_outro`):

```json
{
  "videoName": "<video-name>",
  "currentSceneId": "00_hook",
  "finalRenderUnlocked": false,
  "scenes": [
    { "id": "00_hook", "label": "Hook", "file": "Hook.tsx", "startFrame": 0, "endFrame": 120, "status": "pending", "revisions": 0 },
    { "id": "01_scene", "label": "Scene 1", "file": "Scene01.tsx", "startFrame": 120, "endFrame": 240, "status": "pending", "revisions": 0 },
    { "id": "99_outro", "label": "Outro", "file": "Outro.tsx", "startFrame": 2500, "endFrame": 2700, "status": "pending", "revisions": 0 }
  ]
}
```

Rules:
- `startFrame = Math.round(startSec * fps)` and `endFrame = Math.round(endSec * fps)` (`fps = 30`).
- Every scene starts with `"status": "pending"` and `"revisions": 0`.
- First scene ID is always `"00_hook"` (`"file": "Hook.tsx"`) and last scene ID is always `"99_outro"` (`"file": "Outro.tsx"`).
- Middle scenes are zero-padded `"01_scene"`, `"02_scene"`, ... (`"file": "Scene01.tsx"`, `"Scene02.tsx"`, ...).
- `"finalRenderUnlocked"` always initializes to `false`.
- After `voice_tight.wav` + `words.srt` lock final timings, update both `timeline.json` and `scene_status.json` frame ranges before building `00_hook`.
