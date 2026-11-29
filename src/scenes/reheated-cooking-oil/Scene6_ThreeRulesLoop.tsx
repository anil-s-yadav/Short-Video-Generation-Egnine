import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  RubberStamp,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 6 — 3 Protection Rules + Seamless "kyunki..." Loop (29.05s - 36.30s | 435f @ 60fps)
 * Exact LOCAL speech sync:
 *    5..97  : "Bachna hai toh kam tel daalein," -> bg-clean-pan.png + LESS OIL
 *  107..218 : "do baar se zyada reuse na karein," -> cutout-clean-oil-bowl.png + 2X MAX
 *  230..418 : "aur tel gaadha ya kaala padte hi phenk dein, kyunki..." -> cutout-black-oil-bowl.png + THROW IT!
 */
export const Scene6_ThreeRulesLoop: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      backdropSrc="reheated-cooking-oil/bg-clean-pan.png"
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.4}
      driftMode="push-in"
      driftScaleEnd={1.05}
      focusWindow={[102, 435]}
      blurMaxPx={9}
      shakeAtFrame={[118, 344]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Rule 1 (0..108): Clean Kitchen Pan -> LESS OIL */}
      <WhipCut enterFrame={0} exitFrame={100} direction="left" durationFrames={9}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.02 },
              { frame: 100, scale: 1.15 },
            ]}
          >
            <Img
              src={staticFile("reheated-cooking-oil/bg-clean-pan.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.74} tintColor="6, 22, 12" />
          <WordPunch
            text="LESS OIL"
            color="#22C55E"
            fontSize={82}
            enterFrame={10}
            exitFrame={94}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 2 (98..232): Sparkling Fresh Golden Oil -> 2X MAX */}
      <WhipCut enterFrame={98} exitFrame={222} direction="zoom" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.82} tintColor="10, 18, 28" />
          <PunchZoom
            keyframes={[
              { frame: 98, scale: 0.9 },
              { frame: 222, scale: 1.14 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-45px)",
              }}
            >
              <Img
                src={staticFile("reheated-cooking-oil/cutout-clean-oil-bowl.png")}
                style={{
                  width: 780,
                  height: 660,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 46px rgba(255,195,40,0.42))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="2X MAX"
            color="#FFAE00"
            fontSize={92}
            enterFrame={114}
            exitFrame={216}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 3 (220..435): Thick Black Burnt Oil Bowl -> THROW IT! + "kyunki..." Loop */}
      <WhipCut enterFrame={220} direction="left" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.9} tintColor="28, 6, 8" />
          <PunchZoom
            keyframes={[
              { frame: 220, scale: 0.9 },
              { frame: 350, scale: 1.1 },
              { frame: 434, scale: 1.18 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-55px)",
              }}
            >
              <Img
                src={staticFile("reheated-cooking-oil/cutout-black-oil-bowl.png")}
                style={{
                  width: 650,
                  height: 650,
                  objectFit: "contain",
                  filter: "drop-shadow(0 28px 56px rgba(0,0,0,0.9)) drop-shadow(0 0 44px rgba(255,59,48,0.42))",
                }}
              />
            </div>
          </PunchZoom>

          <RubberStamp
            text="THROW IT!"
            delayFrames={344}
            color="#FF3B30"
            fillColor="rgba(16, 6, 8, 0.92)"
            rotate={-8}
            fontSize={82}
            sfxVolume={0.24}
            style={{
              position: "absolute",
              top: 1125,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={344} durationFrames={14} color="#FF3B30" peakOpacity={0.44} />

      <WidgetSfx sfx="successDing" from={10} durationInFrames={28} volume={0.2} />
      <WidgetSfx sfx="softWhoosh" from={98} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={114} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={220} durationInFrames={28} volume={0.18} />
    </SceneStage>
  );
};
