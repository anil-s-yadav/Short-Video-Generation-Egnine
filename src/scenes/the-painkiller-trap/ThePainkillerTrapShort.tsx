import React from "react";
import { Series } from "remotion";
import { AudioEngine, TopHinglishCaptions } from "../../engine";
import { PK_HINGLISH_CAPTIONS } from "./hinglishCaptions";
import { PK_BGM_DROPOUTS, PK_PLAYBACK_RATE, PK_SCENES } from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_ReliefIllusion } from "./Scene2_ReliefIllusion";
import { Scene3_VesselPinch } from "./Scene3_VesselPinch";
import { Scene4_FiltersDying } from "./Scene4_FiltersDying";
import { Scene5_SmartRulesLoop } from "./Scene5_SmartRulesLoop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_ReliefIllusion,
  Scene3_VesselPinch,
  Scene4_FiltersDying,
  Scene5_SmartRulesLoop,
];

/**
 * ThePainkillerTrapShort ("Novel Facts") — 9:16 1080x1920 @ 60fps
 * - Exact original unbroken voiceover timeline: 34.10s (2046 frames @ 60fps, 1.0x)
 * - Boosted clear VO (1.5x gain, peak ~-2.7 dBFS), smooth BGM (0.13), sharp loop cut on "kyunki..."
 */
export const ThePainkillerTrapShort: React.FC = () => {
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
        voiceoverSrc="the-painkiller-trap/voiceover.mp3"
        voiceoverVolume={1.5}
        playbackRate={PK_PLAYBACK_RATE}
        bgmSrc="the-painkiller-trap/bgm.mp3"
        bgmVolume={0.13}
        dropouts={PK_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {PK_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>

      <TopHinglishCaptions
        phrases={PK_HINGLISH_CAPTIONS}
        top="13.8%"
        fontSize={36}
        activeColor="#FFAE00"
      />
    </div>
  );
};
