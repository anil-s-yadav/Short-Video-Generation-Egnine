import { VOICE_FPS, VOICE_TIGHT_TOTAL_FRAMES } from "./voiceSegments";

/**
 * Locked exact-frame Hindi voiceover alignment for AirplaneBleedHoleShort.
 * - Uses public/airplane-hole-myth/voiceover-synced.mp3 built from voiceover.mp3:
 *     - Silence pauses > 0.10s trimmed down to 0.08–0.09s (pre-atrim @ 1.03x rate)
 *     - Exact 0.15s micro-beat before "क्योंकि"
 *     - "क्योंकि" preserved unsped @ 0.96x (clear final vowel)
 *     - Exact 0.10s (3-frame @ 30fps) safety tail -> total 35.5200s (1066 frames)
 */
export const AIRPLANE_FPS = VOICE_FPS; // 30 fps
export const AIRPLANE_PLAYBACK_RATE = 1.0; // Sample-aligned in voiceover-synced.mp3
export const AIRPLANE_TOTAL_FRAMES = VOICE_TIGHT_TOTAL_FRAMES; // 1066 frames

export const voSecToFrame = (timelineSec: number): number =>
  Math.round(timelineSec * AIRPLANE_FPS);

export interface SceneWindow {
  id: number;
  name: string;
  start: number;
  end: number;
  duration: number;
}

export const AIRPLANE_SCENES: SceneWindow[] = [
  { id: 1, name: "Scene1_Hook", start: 0, end: 97, duration: 98 },
  { id: 2, name: "Scene2_Altitude", start: 98, end: 194, duration: 97 },
  { id: 3, name: "Scene3_LeakMyth", start: 195, end: 291, duration: 97 },
  { id: 4, name: "Scene4A_BreathTrap", start: 292, end: 402, duration: 111 },
  { id: 5, name: "Scene4B_WhyHole", start: 403, end: 456, duration: 54 },
  { id: 6, name: "Scene5_ThreeLayers", start: 457, end: 635, duration: 179 },
  { id: 7, name: "Scene6_PressureBalance", start: 636, end: 789, duration: 154 },
  { id: 8, name: "Scene7_OuterCrackSave", start: 790, end: 942, duration: 153 },
  { id: 9, name: "Scene8_SafetyLoop", start: 943, end: 1065, duration: 123 },
];

/**
 * Dynamic BGM ducking & swell points aligned to voiceover-synced.mp3:
 * 1) Sharp tension dip right on "पर रुकिए—" (9.76s) for contrast
 * 2) Subtle crack tension dip before releasing into a warm swell on "जान बचा ले!" (29.4s+)
 */
export const AIRPLANE_BGM_DROPOUTS = [
  {
    startSec: 9.55,
    endSec: 10.65,
    dipVolume: 0.014,
    rampSec: 0.12,
  },
  {
    startSec: 27.35,
    endSec: 29.35,
    dipVolume: 0.052,
    rampSec: 0.22,
  },
];
