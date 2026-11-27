/**
 * Locked exact-millisecond Hindi voiceover alignment for GasGeyserShort.
 *
 * Measured via FFprobe + FFmpeg silencedetect on public/gas-geyser/voiceover.mp3:
 * - Raw VO duration: 92.186063s
 * - Playback speed: 1.05x
 * - Adjusted VO duration: 87.79625s
 * - Clean tail pad: 0.50s (30 frames @ 60fps)
 * - Total composition frames: 5298 frames (88.30s @ 60fps)
 */
export const GAS_GEYSER_FPS = 60;
export const GAS_GEYSER_PLAYBACK_RATE = 1.05;
export const GAS_GEYSER_RAW_VO_SEC = 92.186063;
export const GAS_GEYSER_TAIL_FRAMES = 30;
export const GAS_GEYSER_TOTAL_FRAMES =
  Math.ceil((GAS_GEYSER_RAW_VO_SEC / GAS_GEYSER_PLAYBACK_RATE) * GAS_GEYSER_FPS) +
  GAS_GEYSER_TAIL_FRAMES; // 5298 frames @ 60fps

export const rawVoSecToFrame = (rawSec: number): number =>
  Math.round((rawSec / GAS_GEYSER_PLAYBACK_RATE) * GAS_GEYSER_FPS);

export const rawVoSecToTimelineSec = (rawSec: number): number =>
  rawSec / GAS_GEYSER_PLAYBACK_RATE;

export interface SceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
  rawStartSec: number;
  rawEndSec: number;
}

export const GAS_GEYSER_SCENES: SceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 725, duration: 726, rawStartSec: 0.0, rawEndSec: 12.7 },
  { id: 2, name: "Scene2_Culprit", start: 726, end: 966, duration: 241, rawStartSec: 12.7, rawEndSec: 16.91 },
  { id: 3, name: "Scene3_OxygenDrop", start: 967, end: 2030, duration: 1064, rawStartSec: 16.91, rawEndSec: 35.54 },
  { id: 4, name: "Scene4_InvisibleSteam", start: 2031, end: 2771, duration: 741, rawStartSec: 35.54, rawEndSec: 48.5 },
  { id: 5, name: "Scene5_BloodHijack", start: 2772, end: 3898, duration: 1127, rawStartSec: 48.5, rawEndSec: 68.23 },
  { id: 6, name: "Scene6_ThreeRules", start: 3899, end: 4846, duration: 948, rawStartSec: 68.23, rawEndSec: 84.83 },
  { id: 7, name: "Scene7_SocialCTA", start: 4847, end: 5297, duration: 451, rawStartSec: 84.83, rawEndSec: 92.71 },
];

/**
 * Programmed BGM near-silence dropouts (1.2s core dip + 0.18s smooth fades):
 * 1. Scene 3 reveal on "कार्बन मोनोऑक्साइड" (raw 33.97s - 35.28s -> timeline 32.35s - 33.60s)
 * 2. Scene 5 medical reveal on "गैस गीज़र सिंड्रोम" (raw 66.10s - 67.60s -> timeline 62.95s - 64.38s)
 */
export const GAS_GEYSER_BGM_DROPOUTS = [
  {
    startSec: 32.25,
    endSec: 33.45,
    dipVolume: 0.005,
    rampSec: 0.16,
  },
  {
    startSec: 62.85,
    endSec: 64.05,
    dipVolume: 0.005,
    rampSec: 0.16,
  },
];
