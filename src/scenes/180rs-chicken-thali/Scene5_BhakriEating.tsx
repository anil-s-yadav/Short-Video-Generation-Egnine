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
 * Beat 5 — Secret #2 Unlocks: Thick Bhakri Fills Stomach Fast (Frames 964..1125 / 0:16.07–0:18.77 @ 60fps)
 * Row #1 shows checked emerald summary; Row #2 unblurs live while #3 stays locked & blurred.
 */
export const Scene5_BhakriEating: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 2, intensity: 3.5, durationFrames: 4 },
        { frame: 90, intensity: 3.5, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={2} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={90} durationInFrames={20} volume={0.21} />

      <ImpactFlash atFrame={2} durationFrames={8} color="#FACC15" peakOpacity={0.22} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="52% 68%"
          keyframes={[
            { frame: 0, scale: 1.02 },
            { frame: 90, scale: 1.07 },
            { frame: 161, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/05_secret2_bhakri_eating.mp4")}
            playbackRate={1.2}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>

        {/* Smooth top gradient scrim melts source ceiling transition & frames SecretTrackerHud */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(6, 8, 12, 0.98) 0%, rgba(6, 8, 12, 0.94) 29%, rgba(6, 8, 12, 0.72) 40%, rgba(6, 8, 12, 0.0) 56%)",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.58} tintColor="10, 10, 12" />
      </AbsoluteFill>
    </SceneStage>
  );
};
