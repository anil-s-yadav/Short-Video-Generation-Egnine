import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";

/**
 * Beat 3 — Secret #1 Unlocks: Fixed Chicken Pieces (Frames 592..814 / 0:09.87–0:13.58 @ 60fps)
 * Row #1 in SecretTrackerHud unblurs live while #2 and #3 remain locked & blurred.
 */
export const Scene3_FixedChicken: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 2, intensity: 3.5, durationFrames: 4 },
        { frame: 118, intensity: 3, durationFrames: 3 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={2} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={76} durationInFrames={20} volume={0.21} />
      <WidgetSfx sfx="pageFlip" from={118} durationInFrames={18} volume={0.16} />

      <ImpactFlash atFrame={2} durationFrames={8} color="#F97316" peakOpacity={0.22} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 64%"
          keyframes={[
            { frame: 0, scale: 1.02 },
            { frame: 118, scale: 1.08 },
            { frame: 222, scale: 1.13 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/03_secret1_fixed_chicken.mp4")}
            playbackRate={1.15}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.58} tintColor="16, 12, 8" />
      </AbsoluteFill>
    </SceneStage>
  );
};
