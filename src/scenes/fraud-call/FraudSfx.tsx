import React from "react";
import { Audio, Sequence, staticFile, useVideoConfig } from "remotion";

export interface FraudSfxProps {
  /** Filename inside public/sfx/, e.g. "phone_vibrate.wav" */
  file: string;
  /** Local frame offset within the current Sequence */
  from?: number;
  /** Duration in frames (clamped cleanly to parent sequence bounds) */
  durationInFrames?: number;
  volume?: number;
  loop?: boolean;
}

/**
 * Lightweight, sequence-clamped procedural SFX trigger for FraudCallShort.
 */
export const FraudSfx: React.FC<FraudSfxProps> = ({
  file,
  from = 0,
  durationInFrames,
  volume = 0.2,
  loop = false,
}) => {
  const { fps, durationInFrames: parentDuration } = useVideoConfig();
  const startFrame = Math.round(from);
  if (startFrame < 0 || startFrame >= parentDuration) {
    return null;
  }

  const maxAvailable = Math.max(1, parentDuration - startFrame);
  const clipFrames = Math.min(
    maxAvailable,
    durationInFrames ?? Math.max(12, Math.round(fps * 1.4))
  );

  return (
    <Sequence from={startFrame} durationInFrames={clipFrames} layout="none">
      <Audio src={staticFile(`sfx/${file}`)} volume={volume} loop={loop} />
    </Sequence>
  );
};
