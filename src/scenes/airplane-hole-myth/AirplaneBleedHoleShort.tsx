import React from "react";
import { Series } from "remotion";
import { AudioEngine } from "../../engine";
import {
  AIRPLANE_BGM_DROPOUTS,
  AIRPLANE_PLAYBACK_RATE,
  AIRPLANE_SCENES,
} from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_Altitude } from "./Scene2_Altitude";
import { Scene3_LeakMyth } from "./Scene3_LeakMyth";
import { Scene4A_BreathTrap } from "./Scene4A_BreathTrap";
import { Scene4B_WhyHole } from "./Scene4B_WhyHole";
import { Scene5_ThreeLayers } from "./Scene5_ThreeLayers";
import { Scene6_PressureBalance } from "./Scene6_PressureBalance";
import { Scene7_OuterCrackSave } from "./Scene7_OuterCrackSave";
import { Scene8_SafetyLoop } from "./Scene8_SafetyLoop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_Altitude,
  Scene3_LeakMyth,
  Scene4A_BreathTrap,
  Scene4B_WhyHole,
  Scene5_ThreeLayers,
  Scene6_PressureBalance,
  Scene7_OuterCrackSave,
  Scene8_SafetyLoop,
];

/**
 * AirplaneBleedHoleShort ("Airplane Bleed Hole") — 9:16 1080x1920 @ 30fps
 * High-retention Hindi science Short with sample-accurate trimmed VO (~35.52s),
 * strict Shorts safe-zone Devanagari HUD callouts, tense mystery BGM + dynamic dips,
 * and seamless "क्योंकि..." -> Frame 0 replay loop.
 */
export const AirplaneBleedHoleShort: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#04060B",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <AudioEngine
        voiceoverSrc="airplane-hole-myth/voiceover-synced.mp3"
        voiceoverVolume={1.0}
        playbackRate={AIRPLANE_PLAYBACK_RATE}
        bgmKey="suspenseMystery"
        bgmVolume={0.095}
        dropouts={AIRPLANE_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {AIRPLANE_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>
    </div>
  );
};
