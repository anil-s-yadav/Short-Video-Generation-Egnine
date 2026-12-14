import { staticFile } from "remotion";

/**
 * Shared centralized background music library inside `public/bgm/`.
 * Drop reusable background music tracks into `public/bgm/` and register them here
 * so episodes never duplicate or cross-borrow tracks from another episode's folder.
 */
export const BGM_MAP = {
  suspenseMystery: "bgm/suspense-mystery.mp3",
  investigativePulse: "bgm/investigative-pulse.mp3",
  noirMystery: "bgm/noir-mystery.mp3",
  rainThriller: "bgm/rain-thriller.mp3",
  darkControlBeat: "bgm/dark-control-beat.mp3",
  reroquiSuing: "bgm/Reroqui - Suing.mp3",
} as const;

export type BgmKey = keyof typeof BGM_MAP;

export const getBgmSrc = (key: BgmKey): string => staticFile(BGM_MAP[key]);
