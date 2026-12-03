import React from "react";
import { Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import { BGM_MAP, BgmKey } from "./bgmMap";
import { TightVoiceSegment } from "./trimPauses";

export interface BgmDropout {
  /** Timeline start time (in seconds) when BGM dips to near-silence */
  startSec: number;
  /** Timeline end time (in seconds) when BGM swells smoothly back in */
  endSec: number;
  /** Minimum volume during dropout (default 0.008 — near-silence) */
  dipVolume?: number;
  /** Fade ramp duration in seconds (default 0.18s) */
  rampSec?: number;
}

export interface AudioEngineProps {
  /** Path relative to public/ for hero voiceover (e.g., "my-slug/voiceover.mp3") */
  voiceoverSrc?: string;
  /** Voiceover volume (locked >= 1.0 so hero speech is always full clarity) */
  voiceoverVolume?: number;
  /** Adjustable voiceover speed between 1.0 and 1.35 (default 1.2) */
  playbackRate?: number;
  /** Preserve original vocal pitch when sped up (default true) */
  preservePitch?: boolean;
  /**
   * Optional pre-computed speech bursts from `buildTightVoiceSegments` / `npm run tighten:vo`.
   * When provided alongside raw `voiceoverSrc`, Remotion renders only active speech slices
   * so any pause longer than `0.10s` (e.g., before "पर रुकिए", "ताकि") is trimmed cleanly!
   */
  voiceSegments?: TightVoiceSegment[];
  /** Shared BGM key from `BGM_MAP` inside `public/bgm/` (preferred) */
  bgmKey?: BgmKey;
  /** Optional custom BGM path relative to public/ (overrides bgmKey) */
  bgmSrc?: string;
  /** Soft BGM bed volume (default 0.08; configurable up to 0.32 for quiet tracks) */
  bgmVolume?: number;
  /** Windows where BGM dips to near-silence right before major twists or takeaway */
  dropouts?: BgmDropout[];
  /** Loop BGM cleanly if shorter than composition (default true) */
  bgmLoop?: boolean;
  /** Seamless loop tail mode (keeps BGM active to final frame instead of fading to 0) */
  seamlessLoop?: boolean;
}

const DEFAULT_PLAYBACK_RATE = 1.2;
const MIN_PLAYBACK_RATE = 1.0;
const MAX_PLAYBACK_RATE = 1.35;
const DEFAULT_BGM_VOLUME = 0.08;
const MAX_BGM_VOLUME = 0.32;

export const clampPlaybackRate = (rate?: number): number => {
  if (typeof rate !== "number" || Number.isNaN(rate)) {
    return DEFAULT_PLAYBACK_RATE;
  }
  return Math.min(MAX_PLAYBACK_RATE, Math.max(MIN_PLAYBACK_RATE, rate));
};

/**
 * Automatically computes composition duration in frames to match sped-up voiceover length.
 */
export const calculateSpedDurationFrames = (
  rawAudioDurationSec: number,
  fps = 60,
  playbackRate = DEFAULT_PLAYBACK_RATE,
  tailPaddingFrames = 0
): number => {
  const safeRate = clampPlaybackRate(playbackRate);
  const spedSeconds = Math.max(0.1, rawAudioDurationSec / safeRate);
  return Math.ceil(spedSeconds * fps) + tailPaddingFrames;
};

/**
 * Maps a raw voiceover timestamp (seconds) into the sped-up timeline frame index.
 */
export const rawAudioSecToFrame = (
  rawAudioSec: number,
  fps = 60,
  playbackRate = DEFAULT_PLAYBACK_RATE
): number => {
  const safeRate = clampPlaybackRate(playbackRate);
  return Math.round((rawAudioSec / safeRate) * fps);
};

const resolveAssetSrc = (src: string): string => {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return staticFile(trimmed);
};

/**
 * Master Documentary Audio Engine:
 * - Hero voiceover at 100% volume with configurable playbackRate (1.0 - 1.35, default 1.2)
 * - Dark investigative BGM underscore mixed cleanly at -18dB..-22dB (~0.10 - 0.12)
 * - Automated dropout ducking windows that dip BGM before twists and swell back smoothly
 */
export const AudioEngine: React.FC<AudioEngineProps> = ({
  voiceoverSrc,
  voiceoverVolume = 1.0,
  playbackRate = DEFAULT_PLAYBACK_RATE,
  preservePitch = true,
  voiceSegments,
  bgmKey,
  bgmSrc,
  bgmVolume = DEFAULT_BGM_VOLUME,
  dropouts = [],
  bgmLoop = true,
  seamlessLoop = false,
}) => {
  const { fps, durationInFrames } = useVideoConfig();
  const resolvedBgmSrc = bgmSrc ?? (bgmKey ? BGM_MAP[bgmKey] : undefined);

  const safeRate = clampPlaybackRate(playbackRate);
  // Voiceover is ALWAYS >= 1.0 (100% full clarity; never lowered)
  const safeVoiceVol = Math.min(1.5, Math.max(1.0, voiceoverVolume));
  // BGM is clamped cleanly under hero voiceover (<= 0.32, default 0.08)
  const baseVol = Math.min(MAX_BGM_VOLUME, Math.max(0.03, bgmVolume));

  const getBgmVolume = (frame: number): number => {
    const tSec = frame / fps;
    const totalSec = durationInFrames / fps;

    // Gentle intro ramp (0.2s) and optional tail fade (0.45s when not seamless)
    let envMultiplier = 1;
    if (tSec < 0.2) {
      envMultiplier *= interpolate(tSec, [0, 0.2], [0.25, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (!seamlessLoop && totalSec > 0.6 && tSec > totalSec - 0.45) {
      envMultiplier *= interpolate(tSec, [totalSec - 0.45, totalSec], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }

    // Apply all dropout dips cleanly (lowest active dip wins)
    let currentVol = baseVol * envMultiplier;
    for (const drop of dropouts) {
      const ramp = Math.max(0.05, drop.rampSec ?? 0.18);
      const dip = Math.max(0, drop.dipVolume ?? 0.008);
      const s = drop.startSec;
      const e = Math.max(s + 0.05, drop.endSec);

      if (tSec >= s - ramp && tSec <= e + ramp) {
        const dropMult = interpolate(
          tSec,
          [s - ramp, s, e, e + ramp],
          [baseVol, dip, dip, baseVol],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );
        currentVol = Math.min(currentVol, dropMult * envMultiplier);
      }
    }

    return Math.max(0, Math.min(MAX_BGM_VOLUME, currentVol));
  };

  return (
    <>
      {voiceoverSrc && voiceSegments && voiceSegments.length > 0 && (
        <>
          {voiceSegments.map((seg) => {
            const fromFrame = Math.max(0, Math.round(seg.timelineStartSec * fps));
            const rawLenSec = Math.max(0.03, seg.rawEndSec - seg.rawStartSec);
            const segRate = clampPlaybackRate(seg.playbackRate ?? safeRate);
            const seqDur = Math.max(2, Math.round((rawLenSec / segRate) * fps));
            const trimBeforeFrames = Math.max(0, Math.round(seg.rawStartSec * fps));
            const sourceFrames = Math.max(2, Math.round(rawLenSec * fps));
            const segGain = seg.volume ?? safeVoiceVol;

            return (
              <Sequence
                key={`vo-seg-${seg.index}`}
                from={fromFrame}
                durationInFrames={seqDur}
              >
                <Audio
                  src={resolveAssetSrc(voiceoverSrc)}
                  trimBefore={trimBeforeFrames}
                  durationInFrames={sourceFrames}
                  playbackRate={segRate}
                  preservePitch={preservePitch}
                  volume={(localF) => {
                    // Subtle 1-frame (~16ms) edge micro-ramp prevents slice boundary clicks
                    const fadeIn = localF < 1 ? 0.65 : 1;
                    const fadeOut = localF >= seqDur - 1 ? 0.65 : 1;
                    return segGain * Math.min(fadeIn, fadeOut);
                  }}
                />
              </Sequence>
            );
          })}
        </>
      )}

      {voiceoverSrc && (!voiceSegments || voiceSegments.length === 0) && (
        <Audio
          src={resolveAssetSrc(voiceoverSrc)}
          volume={safeVoiceVol}
          playbackRate={safeRate}
          preservePitch={preservePitch}
        />
      )}

      {resolvedBgmSrc && (
        <Audio
          src={resolveAssetSrc(resolvedBgmSrc)}
          volume={getBgmVolume}
          loop={bgmLoop}
        />
      )}
    </>
  );
};
