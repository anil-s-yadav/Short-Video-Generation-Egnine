import React from "react";
import { Series } from "remotion";
import { AudioEngine, TopHinglishCaptions } from "../../engine";
import { GAS_GEYSER_HINGLISH_CAPTIONS } from "./hinglishCaptions";
import {
  GAS_GEYSER_BGM_DROPOUTS,
  GAS_GEYSER_PLAYBACK_RATE,
  GAS_GEYSER_SCENES,
} from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_Culprit } from "./Scene2_Culprit";
import { Scene3_OxygenDrop } from "./Scene3_OxygenDrop";
import { Scene4_InvisibleSteam } from "./Scene4_InvisibleSteam";
import { Scene5_BloodHijack } from "./Scene5_BloodHijack";
import { Scene6_ThreeRules } from "./Scene6_ThreeRules";
import { Scene7_SocialCTA } from "./Scene7_SocialCTA";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_Culprit,
  Scene3_OxygenDrop,
  Scene4_InvisibleSteam,
  Scene5_BloodHijack,
  Scene6_ThreeRules,
  Scene7_SocialCTA,
];

/**
 * GasGeyserShort ("Novel Facts") — 9:16 1080x1920 @ 60fps
 * - Top compact Hinglish word-by-word trailing captions (`top: 15.0%`)
 * - Bold Montserrat 900 typography & zero bottom-25% clutter
 * - 1.05x Hindi voiceover + cinematic Suspense Mystery BGM with 2 silence drop-outs
 */
export const GasGeyserShort: React.FC = () => {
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
      {/* Master Audio Engine — gas-geyser/voiceover.mp3 + suspense mystery bgm */}
      <AudioEngine
        voiceoverSrc="gas-geyser/voiceover.mp3"
        voiceoverVolume={1.0}
        playbackRate={GAS_GEYSER_PLAYBACK_RATE}
        bgmSrc="gas-geyser/bgm.mp3"
        bgmVolume={0.11}
        dropouts={GAS_GEYSER_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop={false}
      />

      <Series>
        {GAS_GEYSER_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>

      {/* Top Word-by-Word Trailing Hinglish Captions */}
      <TopHinglishCaptions
        phrases={GAS_GEYSER_HINGLISH_CAPTIONS}
        top="15.0%"
        fontSize={34}
        activeColor="#FFAE00"
      />
    </div>
  );
};
