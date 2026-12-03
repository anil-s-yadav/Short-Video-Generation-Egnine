import React from "react";
import { Series } from "remotion";
import { AudioEngine } from "../../engine";
import {
  OVERCHARGING_BGM_DROPOUTS,
  OVERCHARGING_PLAYBACK_RATE,
  OVERCHARGING_SCENES,
} from "./timeline";
import { Scene1_Hook100 } from "./Scene1_Hook100";
import { Scene2_ChipCutoff } from "./Scene2_ChipCutoff";
import { Scene3_NightMyth } from "./Scene3_NightMyth";
import { Scene4_MaxVoltage } from "./Scene4_MaxVoltage";
import { Scene5_MicroCycle } from "./Scene5_MicroCycle";
import { Scene6_HeatDegrade } from "./Scene6_HeatDegrade";
import { Scene7A_TohKareinKya } from "./Scene7A_TohKareinKya";
import { Scene7B_Limit80Loop } from "./Scene7B_Limit80Loop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook100,
  Scene2_ChipCutoff,
  Scene3_NightMyth,
  Scene4_MaxVoltage,
  Scene5_MicroCycle,
  Scene6_HeatDegrade,
  Scene7A_TohKareinKya,
  Scene7B_Limit80Loop,
];

/**
 * OverchargingPhoneShort — 9:16 1080x1920 @ 30fps
 * High-retention Hindi science Short on 100% overnight battery voltage stress
 * & 80% charging limit with sample-locked VO (~36.48s) and seamless "क्योंकि..." loop.
 */
export const OverchargingPhoneShort: React.FC = () => {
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
        voiceoverSrc="overcharging-phone/voiceover-synced.mp3"
        voiceoverVolume={1.0}
        playbackRate={OVERCHARGING_PLAYBACK_RATE}
        bgmKey="suspenseMystery"
        bgmVolume={0.09}
        dropouts={OVERCHARGING_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {OVERCHARGING_SCENES.map((scene, idx) => {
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
