import React from "react";
import { Series } from "remotion";
import { AudioEngine, TopHinglishCaptions } from "../../engine";
import { OIL_HINGLISH_CAPTIONS } from "./hinglishCaptions";
import { OIL_BGM_DROPOUTS, OIL_PLAYBACK_RATE, OIL_SCENES } from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_IllusionVsBlast } from "./Scene2_IllusionVsBlast";
import { Scene3_ToxicBreakdown } from "./Scene3_ToxicBreakdown";
import { Scene4_ArteryBlockage } from "./Scene4_ArteryBlockage";
import { Scene5_StreetTenXBoil } from "./Scene5_StreetTenXBoil";
import { Scene6_ThreeRulesLoop } from "./Scene6_ThreeRulesLoop";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_IllusionVsBlast,
  Scene3_ToxicBreakdown,
  Scene4_ArteryBlockage,
  Scene5_StreetTenXBoil,
  Scene6_ThreeRulesLoop,
];

/**
 * ReheatedCookingOilShort ("Novel Facts") — 9:16 1080x1920 @ 60fps
 * - Exact original unbroken voiceover timeline: 36.30s (2178 frames @ 60fps, playbackRate=1.0)
 * - Seamless loop: ends right on "kyunki..." flowing straight into Scene 1 ("Kadhai ka bacha tel...")
 */
export const ReheatedCookingOilShort: React.FC = () => {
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
        voiceoverSrc="reheated-cooking-oil/voiceover.mp3"
        voiceoverVolume={1.0}
        playbackRate={OIL_PLAYBACK_RATE}
        bgmSrc="reheated-cooking-oil/bgm.mp3"
        bgmVolume={0.105}
        dropouts={OIL_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {OIL_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>

      <TopHinglishCaptions
        phrases={OIL_HINGLISH_CAPTIONS}
        top="13.8%"
        fontSize={36}
        activeColor="#FFAE00"
      />
    </div>
  );
};
