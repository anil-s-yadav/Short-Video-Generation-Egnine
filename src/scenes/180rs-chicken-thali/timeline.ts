import { BgmDropout } from "../../engine";

export const CHICKEN_THALI_FPS = 60;
export const CHICKEN_THALI_DURATION_SEC = 33.528;
export const CHICKEN_THALI_TOTAL_FRAMES = 2012;
export const CHICKEN_THALI_PLAYBACK_RATE = 1.0;

export interface SceneBeat {
  id: number;
  name: string;
  clip: string;
  start: number;
  end: number;
  duration: number;
  playbackRate: number;
  trimBefore?: number;
}

/**
 * Sample-locked 60fps scenes synchronized directly to VOICE_SEGMENTS (`voiceover-synced.mp3`, 33.528s).
 */
export const CHICKEN_THALI_SCENES: SceneBeat[] = [
  {
    id: 1,
    name: "Scene1_Hook",
    clip: "180rs-chicken-thali/clips/01_hook_owner_thali.mp4",
    start: 0,
    end: 298,
    duration: 299,
    playbackRate: 1.12,
  },
  {
    id: 2,
    name: "Scene2_KitchenSecrets",
    clip: "180rs-chicken-thali/clips/02_kitchen_3_secrets.mp4",
    start: 299,
    end: 591,
    duration: 293,
    playbackRate: 1.12,
  },
  {
    id: 3,
    name: "Scene3_FixedChicken",
    clip: "180rs-chicken-thali/clips/03_secret1_fixed_chicken.mp4",
    start: 592,
    end: 814,
    duration: 223,
    playbackRate: 1.15,
  },
  {
    id: 4,
    name: "Scene4_Rassa15Rs",
    clip: "180rs-chicken-thali/clips/04_secret1_rassa_15rs.mp4",
    start: 815,
    end: 963,
    duration: 149,
    playbackRate: 1.24,
  },
  {
    id: 5,
    name: "Scene5_BhakriEating",
    clip: "180rs-chicken-thali/clips/05_secret2_bhakri_eating.mp4",
    start: 964,
    end: 1125,
    duration: 162,
    playbackRate: 1.2,
  },
  {
    id: 6,
    name: "Scene6_KatoriXray",
    clip: "180rs-chicken-thali/clips/06_secret2_katori_xray.mp4",
    start: 1126,
    end: 1362,
    duration: 237,
    playbackRate: 1.12,
  },
  {
    id: 7,
    name: "Scene7_SolkadhiChaas",
    clip: "180rs-chicken-thali/clips/07_secret3_solkadhi_chaas.mp4",
    start: 1363,
    end: 1788,
    duration: 426,
    playbackRate: 1.04,
  },
  {
    id: 8,
    name: "Scene8_OutroProfit",
    clip: "180rs-chicken-thali/clips/08_outro_owner_profit.mp4",
    start: 1789,
    end: 2011,
    duration: 223,
    playbackRate: 1.0,
    trimBefore: 30,
  },
];

/**
 * Dynamic BGM ducking windows right before major secret reveals and loop takeaway.
 */
export const CHICKEN_THALI_BGM_DROPOUTS: BgmDropout[] = [
  { startSec: 7.55, endSec: 8.15, dipVolume: 0.015, rampSec: 0.16 },
  { startSec: 13.45, endSec: 14.05, dipVolume: 0.018, rampSec: 0.15 },
  { startSec: 27.7, endSec: 28.35, dipVolume: 0.016, rampSec: 0.16 },
  { startSec: 32.35, endSec: 33.4, dipVolume: 0.012, rampSec: 0.18 },
];
