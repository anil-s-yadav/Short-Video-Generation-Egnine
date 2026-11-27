import React from "react";
import { Series } from "remotion";
import { AudioEngine, TopHinglishCaptions } from "../../engine";
import { WINTER_HINGLISH_CAPTIONS } from "./hinglishCaptions";
import {
  WINTER_BGM_DROPOUTS,
  WINTER_PLAYBACK_RATE,
  WINTER_SCENES,
} from "./timeline";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_ToxicSmog } from "./Scene2_ToxicSmog";
import { Scene3_InversionTrap } from "./Scene3_InversionTrap";
import { Scene4_DeepBreathing } from "./Scene4_DeepBreathing";
import { Scene5_BodyDamage } from "./Scene5_BodyDamage";
import { Scene6_ThreeRules } from "./Scene6_ThreeRules";
import { Scene7_SocialCTA } from "./Scene7_SocialCTA";

const SCENE_COMPONENTS: React.FC[] = [
  Scene1_Hook,
  Scene2_ToxicSmog,
  Scene3_InversionTrap,
  Scene4_DeepBreathing,
  Scene5_BodyDamage,
  Scene6_ThreeRules,
  Scene7_SocialCTA,
];

/**
 * WinterMorningWalkShort ("Novel Facts") — 9:16 1080x1920 @ 60fps
 * Clean Editing-First Architecture:
 * - Voiceover at 1.0x supplied speed (100% hero volume), quiet dark felt-piano BGM (0.095)
 * - Word-by-word captions near upper-safe zone (`top: 13.8%`) — zero bottom-25% clutter
 * - Single-focus beats powered by camera PunchZoom, WhipCut, ImpactFlash, and FocalSpotlight
 */
export const WinterMorningWalkShort: React.FC = () => {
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
        voiceoverSrc="winter-morning-walk/voiceover.mp3"
        voiceoverVolume={1.0}
        playbackRate={WINTER_PLAYBACK_RATE}
        bgmSrc="gas-geyser/bgm.mp3"
        bgmVolume={0.095}
        dropouts={WINTER_BGM_DROPOUTS}
        bgmLoop
        seamlessLoop={false}
      />

      <Series>
        {WINTER_SCENES.map((scene, idx) => {
          const Comp = SCENE_COMPONENTS[idx];
          return (
            <Series.Sequence key={scene.id} durationInFrames={scene.duration}>
              <Comp />
            </Series.Sequence>
          );
        })}
      </Series>

      <TopHinglishCaptions
        phrases={WINTER_HINGLISH_CAPTIONS}
        top="13.8%"
        fontSize={36}
        activeColor="#FFAE00"
      />
    </div>
  );
};
