import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { FraudCaptions } from "./FraudCaptions";
import { Scene01_TrapCall } from "./Scene01_TrapCall";
import { Scene02_HelloNetwork } from "./Scene02_HelloNetwork";
import { Scene03_SmartTrap } from "./Scene03_SmartTrap";
import { Scene04_AutomatedBot } from "./Scene04_AutomatedBot";
import { Scene05_ActiveLock } from "./Scene05_ActiveLock";
import { Scene06_SpamSwarm } from "./Scene06_SpamSwarm";
import { Scene07_CalmSilence } from "./Scene07_CalmSilence";
import { Scene08_OutroQuestion } from "./Scene08_OutroQuestion";
import {
  FRAUD_CALL_AUDIO_SRC,
  FRAUD_CALL_CAPTIONS,
  FRAUD_CALL_SCENES,
} from "./timeline";

const SCENE_COMPONENTS: React.FC[] = [
  Scene01_TrapCall,
  Scene02_HelloNetwork,
  Scene03_SmartTrap,
  Scene04_AutomatedBot,
  Scene05_ActiveLock,
  Scene06_SpamSwarm,
  Scene07_CalmSilence,
  Scene08_OutroQuestion,
];

// Subtle dark pulsing bass drone spans strictly Scenes 01-06 and cuts out cleanly at Scene 07
const DRONE_END_FRAME = FRAUD_CALL_SCENES[6].startFrame;

/**
 * FraudCallShort — 9:16 1080x1920 @ 30fps
 * High-retention Hindi Short on silent scam-bot calls & the 3-second silence defense.
 */
export const FraudCallShort: React.FC = () => {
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
      {/* Hero Voiceover at 100% (-14 LUFS mastered WAV) */}
      <Audio src={staticFile(FRAUD_CALL_AUDIO_SRC)} volume={1.0} />

      {/* Subtle dark pulsing bass drone across Scenes 01-06 (0.06 vol), cleanly fading out at Scene 07 */}
      <Sequence from={0} durationInFrames={DRONE_END_FRAME} layout="none">
        <Audio
          src={staticFile("sfx/fraud_drone.wav")}
          loop
          volume={(f) =>
            interpolate(f, [Math.max(0, DRONE_END_FRAME - 10), DRONE_END_FRAME], [0.06, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })
          }
        />
      </Sequence>

      {/* 8-Scene Beat Sequence with premountFor={10} */}
      {FRAUD_CALL_SCENES.map((scene, idx) => {
        const Comp = SCENE_COMPONENTS[idx];
        return (
          <Sequence
            key={scene.id}
            from={scene.startFrame}
            durationInFrames={scene.durationFrames}
            premountFor={10}
          >
            <Comp />
          </Sequence>
        );
      })}

      {/* Viral Devanagari Captions (2-3 words/chunk centered at y: 70%) */}
      <FraudCaptions captions={FRAUD_CALL_CAPTIONS} />
    </div>
  );
};
