---
name: 02-asset-prep
description: Runs scripts/prep_assets.py on public/<video-name>/ to validate every asset listed in timeline.json, remove #00FF00 green-screen backgrounds with spill suppression and 1px feathering, trim transparent margins for accurate rotation pivots, enforce resolution floors, and generate asset_manifest.json.
---

# 02 — Asset Prep (`scripts/prep_assets.py`)

Never start coding Remotion shot components until `public/<video-name>/asset_manifest.json` exists and passes cleanly with zero missing files.

---

## 1. Expected Input Naming Inside `public/<video-name>/`

- **Layer A Plates:** `bg_*.png` (`9:16`, 2K recommended; **hard minimum `720px` short edge**).
- **Layer B Raw Cutouts:** `prop_*_raw.png` on solid `#00FF00` chroma backdrop -> automatically outputs cleaned `prop_*.png` with transparent alpha.
- **Layer B Pre-Cut PNGs:** `prop_*.png` (if already transparent, script preserves alpha, trims excess transparent padding, and records final bounds).
- **Layer C State-Swap Pairs:** `prop_*_before_raw.png` / `prop_*_after_raw.png` -> pass `--no-trim` (or mark identical pair group) **when** pixel-locked swap alignment matters! *Check `scripts/prep_assets.py` behavior below.*
- **Layer D Fluid Clips:** `clip_*.mp4` (max 2–3 per Short; verified for existence and resolution/duration).

---

## 2. Run Prep Command

```powershell
python scripts/prep_assets.py <video-name>
```

Useful flags:
- `--no-trim-pairs` (default on!): For `_before`/`_after` or `_off`/`_on` / `_a`/`_b` state-swap pairs, computes the **union bounding box** across both states so pixel alignment stays 100% locked when crossfading in `<PropLayer altSrc={...} />`!
- `--min-plate-edge 720` (default `720`): Fails loudly if any background plate falls below `720px` short edge.

---

## 3. What `prep_assets.py` Verifies & Produces

1. **Completeness Gate:** Reads `public/<video-name>/timeline.json` and checks every filename in `shot.layers.bg`, `shot.layers.props`, and any `.mp4` clip reference exists (either already as `prop_foo.png` or via `prop_foo_raw.png`). Fails with exit code `1` and lists missing filenames.
2. **Chroma Key + Defringe (`prop_*_raw.png` -> `prop_*.png`):**
   - HSV green detection tuned for `#00FF00` Flow/Nano Banana chroma backdrops
   - Spill suppression clamps excess green (`G <= max(R, B)`) along edge pixels so zero neon-green rim halos survive against dark or warm-mustard plates
   - Subtle `1px` feathered alpha edge for photorealistic compositing
   - Trims transparent margins so CSS/Remotion `transformOrigin` pivots sit accurately on the prop geometry (union-cropped for locked state-swap pairs!)
3. **Manifest Output (`public/<video-name>/asset_manifest.json`):**
   Records exact `width`, `height`, `aspectRatio`, `type` (`plate | prop | clip | audio`), `sha1` / `fileSizeBytes`, and optional `trimOffset` for every ready asset.

---

## 4. Visual Spot-Check Before Animating

Before invoking `03-diorama-animator`:
- Spot-check 2–3 keyed `prop_*.png` cutouts (hair/glass/steel edges) for green halos or accidental holes.
- Confirm state-swap pairs (`_off`/`_on`, `_before`/`_after`) share identical dimensions in `asset_manifest.json`.
- If `PIL` or `numpy` is missing, run the exact `pip install` command printed by `prep_assets.py` and re-run.
