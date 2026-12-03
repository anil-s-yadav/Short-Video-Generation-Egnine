import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

/**
 * Canonical physical foley registry mapped to files inside public/sfx/.
 * Drop real Pixabay / ElevenLabs foley files over any placeholder in public/sfx/
 * with the same filename and every widget picks them up automatically.
 */
export const SFX_MAP = {
  flipClick: "sfx/flip-click.mp3",
  pageFlip: "sfx/page-flip.mp3",
  softWhoosh: "sfx/soft-whoosh.mp3",
  stampThud: "sfx/stamp-thud.mp3",
  pinClick: "sfx/pin-click.mp3",
  laserSweep: "sfx/laser-sweep.mp3",
  uiPop: "sfx/ui-pop.mp3",
  successDing: "sfx/success-ding.mp3",
  typing: "sfx/typing.mp3",
  notifPop: "sfx/notif-pop.mp3",
  mouseClick: "sfx/mouse-click.mp3",
  chime: "sfx/chime.mp3",
  doorLock: "sfx/door-lock.mp3",
  heartbeatLow: "sfx/heartbeat-low.mp3",
  electricZap: "sfx/electric-zap.mp3",
  glassPing: "sfx/glass-ping.mp3",
  airHiss: "sfx/air-hiss.mp3",
  cabinPing: "sfx/cabin-ping.mp3",
  glassCrack: "sfx/glass-crack.mp3",
  relaySnap: "sfx/relay-snap.mp3",
  voltHum: "sfx/volt-hum.mp3",
  thermalRumble: "sfx/thermal-rumble.mp3",
} as const;

export type SfxKey = keyof typeof SFX_MAP;

export const SFX_DEFAULT_VOLUME: Record<SfxKey, number> = {
  flipClick: 0.13,
  pageFlip: 0.17,
  softWhoosh: 0.14,
  stampThud: 0.24,
  pinClick: 0.16,
  laserSweep: 0.13,
  uiPop: 0.14,
  successDing: 0.18,
  typing: 0.11,
  notifPop: 0.17,
  mouseClick: 0.15,
  chime: 0.18,
  doorLock: 0.2,
  heartbeatLow: 0.22,
  electricZap: 0.22,
  glassPing: 0.19,
  airHiss: 0.18,
  cabinPing: 0.17,
  glassCrack: 0.23,
  relaySnap: 0.21,
  voltHum: 0.15,
  thermalRumble: 0.17,
};

export const MAX_SFX_VOLUME = 0.26;

export const getSfxSrc = (key: SfxKey): string => staticFile(SFX_MAP[key]);

export interface WidgetSfxProps {
  sfx: SfxKey;
  /** Frame offset relative to the current Sequence */
  from?: number;
  /** Duration in frames (defaults to ~1.2s so the short foley never clips) */
  durationInFrames?: number;
  volume?: number;
  enabled?: boolean;
  playbackRate?: number;
}

/**
 * Widget-anchored physical foley trigger.
 * Automatically clamps out-of-range offsets so widgets remain safe in any sequence.
 */
export const WidgetSfx: React.FC<WidgetSfxProps> = ({
  sfx,
  from = 0,
  durationInFrames,
  volume,
  enabled = true,
  playbackRate = 1,
}) => {
  const { fps, durationInFrames: parentDuration } = useVideoConfig();

  if (!enabled) return null;

  const startFrame = Math.round(from);
  if (startFrame < 0 || startFrame >= parentDuration) {
    return null;
  }

  const maxAvailable = Math.max(1, parentDuration - startFrame);
  const clipFrames = Math.min(
    maxAvailable,
    durationInFrames ?? Math.max(15, Math.round(fps * 1.1))
  );

  const resolvedVolume = Math.min(
    MAX_SFX_VOLUME,
    Math.max(0, volume ?? SFX_DEFAULT_VOLUME[sfx])
  );

  return React.createElement(
    Sequence,
    { from: startFrame, durationInFrames: clipFrames, layout: "none" },
    React.createElement(Audio, {
      src: getSfxSrc(sfx),
      volume: resolvedVolume,
      playbackRate,
    })
  );
};
