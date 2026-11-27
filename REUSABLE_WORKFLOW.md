# 🔄 Reusable On-Demand Video Production Workflow

Whenever you want to create a video (today, next week, or anytime), use this on-demand workflow.

---

## 📁 1. The 3 Folders You Interact With

```
Video/
├── public/                 <-- 1. DROP YOUR INPUT FILES HERE (via Windows File Explorer)
│   ├── bgm/                <-- Central folder for background music (locked at 0.20 - 0.25)
│   ├── sfx/                <-- Reusable sound effects (whoosh, pop, stamp)
│   │
│   └── <episode-name>/     (One subfolder per video, e.g. public/gta-pc-trap/)
│       ├── voiceover.mp3   (Voiceover audio - 100% full clarity)
│       ├── bgm.mp3         (Optional custom BGM)
│       └── [b-roll clips]  (Muted .mp4 clips or images)
│
├── src/                    <-- ANTIGRAVITY WRITES CODE HERE (You never need to touch this)
│
└── out/                    <-- 2. PICK UP FINAL FILES HERE (Ready for YouTube)
    ├── <name>.mp4          (Final rendered 1080×1920 video)
    └── <name>-thumb.png    (Final rendered matching thumbnail)
```

---

## 🎵 Background Music Rule (0.20 – 0.25 Level)
In `src/components/AudioLayer.tsx`, BGM volume is permanently locked between **0.20 and 0.25 (20% – 25%)**, while your voiceover is at **1.0 (100%)**. Your speech will always be loud and clear in front of the music.

---

## ⚡ 2. The Simple 2-Step Routine

### Step 1: In Windows File Explorer
1. Go to `D:\Video\public\`
2. Create a folder for your episode: e.g. `public/my-episode/`
3. Drop:
   - `voiceover.mp3`
   - Any `.mp4` or `.png`/`.jpg` B-roll clips (if any)

### Step 2: In Antigravity Chat
Paste:
```text
I created folder: public/my-episode/

Script:
## Scene 1: Hook (stampSlam)
"DO NOT BUY the new hardware yet!"

## Scene 2: Stat (statCounter)
"Over 90% of buyers regret early upgrades."

## Scene 3: Comparison (splitCompare)
"Console price versus PC GPU pricing."

## Scene 4: Roadmap (timeline)
"Wait for the mid-cycle price refresh."

## Scene 5: Outro (default)
"Subscribe for weekly tech breakdowns!"

Style Prompt:
- Mood: High-tech dark mode with cyan (#06B6D4) and yellow (#FACC15)
- Safe Zones: YouTube Shorts (bottom 450px captions, top progress bar)
- Seamless Loop: Yes
```

---

## 🛠️ 3. What Antigravity Does Automatically
1. Measures exact sentence timestamps on `voiceover.mp3` using `npm run measure`.
2. Updates `src/defaultConfig.ts` with matching visual modes, safe zones, and B-roll clips.
3. Renders the finished video and thumbnail to `D:\Video\out\`.
4. You open `D:\Video\out\` in File Explorer and upload straight to YouTube Studio!

---

## 🎯 4. Clean Editing-First Shorts Strategy (Cross-PC Standard)
Every episode follows `AGENTS.md` and `.agents/skills/shorts-editing-strategy/SKILL.md`:
- **One Focus Per Beat:** 1 dominant hero cutout, prop, or video clip at a time (never stacked multi-box cards).
- **Zero Walls of Text:** Captions carry spoken sentences; overlays stay `<= 3` punchy words (`WordPunch`), without persistent 2-line light+bold titles or paragraph bullets.
- **Edit Like a Human Editor:** Use `PunchZoom`, `WhipCut`, `ImpactFlash`, and `FocalSpotlight` (`src/engine/EditFX.tsx`) instead of bordered static boxes.
