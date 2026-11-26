import React from "react";
import { Audio, Series, staticFile } from "remotion";
import { DOOM_TOTAL_FRAMES } from "./captionsConfig";
import { Scene1_HookDeal } from "./Scene1_HookDeal";
import { Scene2_TrailerViewsCollage } from "./Scene2_TrailerViewsCollage";
import { Scene3_MaskNeverRemoved } from "./Scene3_MaskNeverRemoved";
import { Scene4_ThreeReasonsInterrupt } from "./Scene4_ThreeReasonsInterrupt";
import { Scene5_IronManTrap } from "./Scene5_IronManTrap";
import { Scene6_ComicFear } from "./Scene6_ComicFear";
import { Scene7_ScarcityMarketing } from "./Scene7_ScarcityMarketing";
import { Scene8_MasterstrokeVote } from "./Scene8_MasterstrokeVote";

/**
 * DoomMaskShort — 9:16 Vertical (1080x1920), 60fps, 5260 frames (87.67s).
 * High-retention investigative paper-cutout edit for Novel Facts.
 */
export const DoomMaskShort: React.FC = () => {
  // Smooth dynamic BGM ducking curve: 10% bed during speech, gentle swells to 16% on pauses/cuts
  const pauseWindows: Array<[number, number]> = [
    [522, 558],   // Scene 1 -> 2 (~9.0s)
    [1185, 1221], // Scene 2 -> 3 (~20.05s)
    [1860, 1894], // Scene 3 -> 4 (~31.27s)
    [2157, 2193], // Scene 4 -> 5 (~36.25s)
    [2934, 2973], // Scene 5 -> 6 (~49.22s)
    [3522, 3560], // Scene 6 -> 7 (~59.02s)
    [4479, 4514], // Scene 7 -> 8 (~74.93s)
  ];

  const getBgmVolume = (f: number) => {
    // Gentle fade-in over first 0.25s and smooth tail fade over final 0.5s
    if (f < 15) return (f / 15) * 0.11;
    if (f > DOOM_TOTAL_FRAMES - 30) {
      return Math.max(0, ((DOOM_TOTAL_FRAMES - f) / 30) * 0.12);
    }
    // Slight swell on transition pauses between spoken sentences
    for (const [start, end] of pauseWindows) {
      if (f >= start && f <= end) {
        return 0.16;
      }
    }
    return 0.105; // Clean ~ -19dB bed under Hindi voiceover
  };

  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#0D0D10",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 1. Primary Hindi Voiceover Track (100% hero volume, exact 87.17s) */}
      <Audio src={staticFile("doom-mask/voiceover.mp3")} volume={1.0} />

      {/* 2. Energetic Dark Investigative Mystery BGM (132 BPM, ducked ~10.5%–16%) */}
      <Audio
        src={staticFile("doom-mask/bgm-mystery.mp3")}
        volume={getBgmVolume}
      />

      {/* 3. Exact Timed 8-Scene Sequence (Total: 5260 frames = 87.67s @ 60fps) */}
      <Series>
        {/* Scene 1: 0.00s - 9.00s (540 frames) */}
        <Series.Sequence durationInFrames={540}>
          <Scene1_HookDeal />
        </Series.Sequence>

        {/* Scene 2: 9.00s - 20.05s (663 frames) */}
        <Series.Sequence durationInFrames={663}>
          <Scene2_TrailerViewsCollage />
        </Series.Sequence>

        {/* Scene 3: 20.05s - 31.27s (673 frames) */}
        <Series.Sequence durationInFrames={673}>
          <Scene3_MaskNeverRemoved />
        </Series.Sequence>

        {/* Scene 4: 31.27s - 36.25s (299 frames) */}
        <Series.Sequence durationInFrames={299}>
          <Scene4_ThreeReasonsInterrupt />
        </Series.Sequence>

        {/* Scene 5: 36.25s - 49.22s (778 frames) */}
        <Series.Sequence durationInFrames={778}>
          <Scene5_IronManTrap />
        </Series.Sequence>

        {/* Scene 6: 49.22s - 59.02s (588 frames) */}
        <Series.Sequence durationInFrames={588}>
          <Scene6_ComicFear />
        </Series.Sequence>

        {/* Scene 7: 59.02s - 74.93s (955 frames) */}
        <Series.Sequence durationInFrames={955}>
          <Scene7_ScarcityMarketing />
        </Series.Sequence>

        {/* Scene 8: 74.93s - 87.67s (764 frames) */}
        <Series.Sequence durationInFrames={764}>
          <Scene8_MasterstrokeVote />
        </Series.Sequence>
      </Series>
    </div>
  );
};
