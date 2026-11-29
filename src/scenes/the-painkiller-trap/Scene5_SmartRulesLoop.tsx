import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 5 — 3 Protection Rules + Sharp "kyunki..." Loop Cut (27.58s - 34.10s | 391f @ 60fps)
 * Exact LOCAL speech sync:
 *    8..143 : "Bachna hai toh har chhote dard mein goli na khaayein," -> bg-morning-table + SKIP THE PILL
 *  144..228 : "bharpoor paani piyein," -> clips/man-water.mp4 + DRINK WATER
 *  230..391 : "aur dard baar-baar ho toh doctor ko dikhaayein, kyunki..." -> cutout-stethoscope + SEE A DOCTOR -> hard loop cut
 */
export const Scene5_SmartRulesLoop: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      backdropSrc="the-painkiller-trap/bg-morning-table.png"
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.4}
      driftMode="push-in"
      driftScaleEnd={1.05}
      focusWindow={[228, 391]}
      blurMaxPx={9}
      shakeAtFrame={[262]}
      shakeMagnitude={4}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "none" }}
    >
      {/* Rule 1 (0..148): Sunny Morning Table -> SKIP THE PILL */}
      <WhipCut enterFrame={0} exitFrame={140} direction="left" durationFrames={9}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.02 },
              { frame: 140, scale: 1.15 },
            ]}
          >
            <Img
              src={staticFile("the-painkiller-trap/bg-morning-table.png")}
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
            text="SKIP THE PILL"
            color="#22C55E"
            fontSize={76}
            enterFrame={22}
            exitFrame={134}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 2 (138..236): Refreshing Man Drinking Water Clip -> DRINK WATER */}
      <WhipCut enterFrame={138} exitFrame={226} direction="left" durationFrames={9}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 138, scale: 1.04 },
              { frame: 226, scale: 1.16 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("the-painkiller-trap/clips/man-water.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 28%",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.76} tintColor="8, 18, 28" />
          <WordPunch
            text="DRINK WATER"
            color="#38BDF8"
            fontSize={78}
            enterFrame={150}
            exitFrame={222}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 3 (224..391): Shiny Stethoscope -> SEE A DOCTOR + sharp "kyunki" loop cut */}
      <WhipCut enterFrame={224} direction="zoom" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.84} tintColor="8, 24, 18" />
          <PunchZoom
            keyframes={[
              { frame: 224, scale: 0.9 },
              { frame: 330, scale: 1.09 },
              { frame: 390, scale: 1.24 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-50px)",
              }}
            >
              <Img
                src={staticFile("the-painkiller-trap/cutout-stethoscope.png")}
                style={{
                  width: 580,
                  height: 760,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 46px rgba(34,197,94,0.45))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="SEE A DOCTOR"
            color="#22C55E"
            fontSize={78}
            enterFrame={258}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={258} durationFrames={12} color="#22C55E" peakOpacity={0.34} />

      <WidgetSfx sfx="successDing" from={22} durationInFrames={28} volume={0.2} />
      <WidgetSfx sfx="softWhoosh" from={138} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={150} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={224} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="successDing" from={258} durationInFrames={28} volume={0.2} />
    </SceneStage>
  );
};
