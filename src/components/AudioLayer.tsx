import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AudioConfig } from "../types";

export interface AudioLayerProps {
  audio: AudioConfig;
  seamlessLoop?: boolean;
}

export const AudioLayer: React.FC<AudioLayerProps> = ({
  audio,
  seamlessLoop = false,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // BGM level locked between 0.20 - 0.25 (default 0.22) so voiceover is always loud, clear, and prominent
  const rawBgmVolume = audio.bgmVolume ?? 0.22;
  const bgmBaseVolume = Math.min(Math.max(rawBgmVolume, 0.05), 0.25);

  // When seamlessLoop is true: keep BGM constant right to the last frame without trailing silence
  const bgmVolume = seamlessLoop
    ? interpolate(
        frame,
        [0, Math.min(fps, 15)],
        [bgmBaseVolume * 0.5, bgmBaseVolume],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      )
    : interpolate(
        frame,
        [0, fps, durationInFrames - 2 * fps, durationInFrames],
        [0, bgmBaseVolume, bgmBaseVolume, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
      );

  const voiceoverSrc = audio.voiceoverSrc;
  const bgmSrc = audio.bgmSrc; // Explicit episode BGM track only

  return (
    <>
      {/* Primary Voiceover Track (Always 100% full clarity) */}
      {voiceoverSrc && (
        <Audio
          src={staticFile(voiceoverSrc)}
          volume={1}
        />
      )}

      {/* Background Music Track (Always quiet at 0.20 - 0.25) */}
      {bgmSrc && (
        <Audio
          src={staticFile(bgmSrc)}
          volume={bgmVolume}
          loop
        />
      )}
    </>
  );
};
