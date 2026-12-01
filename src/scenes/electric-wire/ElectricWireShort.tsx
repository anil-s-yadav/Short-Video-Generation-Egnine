import React from "react";
import { Series } from "remotion";
import { AudioEngine } from "../../engine";
import {
  ELECTRIC_WIRE_BGM_DROPOUTS,
  ELECTRIC_WIRE_PLAYBACK_RATE,
  ELECTRIC_WIRE_SCENES,
} from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_PanicRun } from "./Scene2_PanicRun";
import { Scene3_VoltageRings } from "./Scene3_VoltageRings";
import { Scene4_CuriosityParadox } from "./Scene4_CuriosityParadox";
import { Scene5_BirdPhysics } from "./Scene5_BirdPhysics";
import { Scene6_StepVoltage } from "./Scene6_StepVoltage";
import { Scene7_ShuffleLoop } from "./Scene7_ShuffleLoop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_PanicRun,
  Scene3_VoltageRings,
  Scene4_CuriosityParadox,
  Scene5_BirdPhysics,
  Scene6_StepVoltage,
  Scene7_ShuffleLoop,
];

/**
 * ElectricWireShort ("Novel Facts") — 9:16 1080x1920 @ 60fps
 * Clean UltraMinds-style visual HUD short with sample-accurate synced VO,
 * stealth thriller BGM, and seamless wire-spark ending loop back to Frame 0.
 */
export const ElectricWireShort: React.FC = () => {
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
        voiceoverSrc="electric-wire/voiceover-synced.mp3"
        voiceoverVolume={1.0}
        playbackRate={ELECTRIC_WIRE_PLAYBACK_RATE}
        bgmSrc="electric-wire/bgm.mp3"
        bgmVolume={0.1}
        dropouts={ELECTRIC_WIRE_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {ELECTRIC_WIRE_SCENES.map((scene, idx) => {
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
