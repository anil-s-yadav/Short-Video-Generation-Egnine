import { VOICE_FPS, VOICE_TIGHT_TOTAL_FRAMES } from "./voiceSegments";

/**
 * Locked exact-frame Hindi voiceover alignment for OverchargingPhoneShort.
 * - Uses public/overcharging-phone/voiceover-synced.mp3 built from voiceover.mp3:
 *     - Silence pauses > 0.10s trimmed to 0.08–0.09s (1.07x rate on narration; 1.00x on Beat 7A interrupt)
 *     - Exact 0.15s micro-beat between "होगा ही नहीं" and "क्योंकि"
 *     - "क्योंकि" preserved unsped @ 0.96x for clear final syllable
 *     - Exact 0.10s (3-frame @ 30fps) safety tail -> total 36.4800s (1095 frames)
 */
export const OVERCHARGING_FPS = VOICE_FPS; // 30 fps
export const OVERCHARGING_PLAYBACK_RATE = 1.0; // Sample-aligned in voiceover-synced.mp3
export const OVERCHARGING_TOTAL_FRAMES = VOICE_TIGHT_TOTAL_FRAMES; // 1095 frames

export const voSecToFrame = (timelineSec: number): number =>
  Math.round(timelineSec * OVERCHARGING_FPS);

export interface SceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const OVERCHARGING_SCENES: SceneWindow[] = [
  { id: 1, name: "Scene1_Hook100", start: 0, end: 122, duration: 123 },
  { id: 2, name: "Scene2_ChipCutoff", start: 123, end: 290, duration: 168 },
  { id: 3, name: "Scene3_NightMyth", start: 291, end: 451, duration: 161 },
  { id: 4, name: "Scene4_MaxVoltage", start: 452, end: 624, duration: 173 },
  { id: 5, name: "Scene5_MicroCycle", start: 625, end: 778, duration: 154 },
  { id: 6, name: "Scene6_HeatDegrade", start: 779, end: 901, duration: 123 },
  { id: 7, name: "Scene7A_TohKareinKya", start: 902, end: 924, duration: 23 },
  { id: 8, name: "Scene7B_Limit80Loop", start: 925, end: 1094, duration: 170 },
];

/**
 * Dynamic BGM ducking dips for contrast:
 * 1) Momentary dip right on "पर रुकिए—" (9.73s)
 * 2) Brief drop on "तो करें क्या?" (30.10s) before warming back in on "80% लिमिट ऑन"
 */
export const OVERCHARGING_BGM_DROPOUTS = [
  {
    startSec: 9.55,
    endSec: 10.55,
    dipVolume: 0.014,
    rampSec: 0.12,
  },
  {
    startSec: 29.95,
    endSec: 31.1,
    dipVolume: 0.025,
    rampSec: 0.14,
  },
];
