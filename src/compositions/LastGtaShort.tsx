import React from "react";
import {
  Audio,
  Loop,
  Series,
  staticFile,
} from "remotion";
import { Scene1_ShockHook } from "../scenes/last-gta/Scene1_ShockHook";
import { Scene2_KillExcuse } from "../scenes/last-gta/Scene2_KillExcuse";
import { Scene3_ThirteenYears } from "../scenes/last-gta/Scene3_ThirteenYears";
import { Scene4_The2040Shock } from "../scenes/last-gta/Scene4_The2040Shock";
import { Scene5_PlotTwist } from "../scenes/last-gta/Scene5_PlotTwist";
import { Scene6_ExpandingWorld } from "../scenes/last-gta/Scene6_ExpandingWorld";
import { Scene7_RealityCheck } from "../scenes/last-gta/Scene7_RealityCheck";

export const LAST_GTA_TOTAL_FRAMES = 1812; // 60.40 seconds @ 30fps

export const LastGtaShort: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#000000",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 1. Primary Hindi Voiceover Audio Layer (100% volume, cut precisely at 60.40s) */}
      <Audio
        src={staticFile("last-gta/voiceover.mp3")}
        volume={1.0}
        startFrom={0}
      />

      {/* 2. Ducked Background Music Layer (~11% volume, seamless loop) */}
      <Loop durationInFrames={LAST_GTA_TOTAL_FRAMES}>
        <Audio
          src={staticFile("doom-mask/bgm-mystery.mp3")}
          volume={0.11}
          startFrom={0}
        />
      </Loop>

      {/* 3. Sequence of 7 Broadcast-Grade Cinematic Scenes */}
      <Series>
        {/* Scene 1: Shock Hook (0.00s - 3.85s) */}
        <Series.Sequence durationInFrames={115}>
          <Scene1_ShockHook />
        </Series.Sequence>

        {/* Scene 2: Kill the Excuse (3.85s - 7.80s) */}
        <Series.Sequence durationInFrames={118}>
          <Scene2_KillExcuse />
        </Series.Sequence>

        {/* Scene 3: The 13-Year Gap (7.80s - 15.10s) */}
        <Series.Sequence durationInFrames={219}>
          <Scene3_ThirteenYears />
        </Series.Sequence>

        {/* Scene 4: The 2040 Shock (15.10s - 22.90s) */}
        <Series.Sequence durationInFrames={234}>
          <Scene4_The2040Shock />
        </Series.Sequence>

        {/* Scene 5: Plot Twist & Cash Machine (22.90s - 35.60s) */}
        <Series.Sequence durationInFrames={381}>
          <Scene5_PlotTwist />
        </Series.Sequence>

        {/* Scene 6: The Expanding World (35.60s - 47.60s) */}
        <Series.Sequence durationInFrames={360}>
          <Scene6_ExpandingWorld />
        </Series.Sequence>

        {/* Scene 7: Reality Check & Loop into Scene 1 (47.60s - 60.40s) */}
        <Series.Sequence durationInFrames={385}>
          <Scene7_RealityCheck />
        </Series.Sequence>
      </Series>
    </div>
  );
};
