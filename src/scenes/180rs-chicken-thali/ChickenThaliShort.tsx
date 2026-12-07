import React from "react";
import { Series } from "remotion";
import { AudioEngine } from "../../engine";
import {
  CHICKEN_THALI_BGM_DROPOUTS,
  CHICKEN_THALI_PLAYBACK_RATE,
  CHICKEN_THALI_SCENES,
} from "./timeline";
import { SecretTrackerHud } from "./SecretTrackerHud";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_KitchenSecrets } from "./Scene2_KitchenSecrets";
import { Scene3_FixedChicken } from "./Scene3_FixedChicken";
import { Scene4_Rassa15Rs } from "./Scene4_Rassa15Rs";
import { Scene5_BhakriEating } from "./Scene5_BhakriEating";
import { Scene6_KatoriXray } from "./Scene6_KatoriXray";
import { Scene7_SolkadhiChaas } from "./Scene7_SolkadhiChaas";
import { Scene8_OutroProfit } from "./Scene8_OutroProfit";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_KitchenSecrets,
  Scene3_FixedChicken,
  Scene4_Rassa15Rs,
  Scene5_BhakriEating,
  Scene6_KatoriXray,
  Scene7_SolkadhiChaas,
  Scene8_OutroProfit,
];

/**
 * ChickenThaliShort — 9:16 1080x1920 @ 60fps
 * High-retention Hindi Short with phone-first blurred 3-Secret progressive reveal
 * inside the mobile safe zone (~33.53s, seamless "वरना खुद सोचिए" loop).
 */
export const ChickenThaliShort: React.FC = () => {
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
        voiceoverSrc="180rs-chicken-thali/voiceover-synced.mp3"
        voiceoverVolume={1.0}
        playbackRate={CHICKEN_THALI_PLAYBACK_RATE}
        bgmKey="investigativePulse"
        bgmVolume={0.095}
        dropouts={CHICKEN_THALI_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop
      />

      <Series>
        {CHICKEN_THALI_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>

      {/* Big, clear, mobile-legible 3-Secret blurred progression HUD (Scenes 2-7) */}
      <SecretTrackerHud />
    </div>
  );
};
