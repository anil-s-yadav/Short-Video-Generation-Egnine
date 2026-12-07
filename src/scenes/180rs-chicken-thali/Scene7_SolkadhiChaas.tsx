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
 * Beat 7 — Secret #3 Unlocks: ₹25 Solkadhi / Chaas (₹6 Cost -> ₹19 Pure Profit)
 * (Frames 1363..1788 / 0:22.72–0:29.82 @ 60fps)
 */
export const Scene7_SolkadhiChaas: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 2, intensity: 3.5, durationFrames: 4 },
        { frame: 212, intensity: 3, durationFrames: 3 },
        { frame: 314, intensity: 4, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={2} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="flipClick" from={94} durationInFrames={14} volume={0.16} />
      <WidgetSfx sfx="uiPop" from={212} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="successDing" from={314} durationInFrames={28} volume={0.19} />
      <WidgetSfx sfx="chime" from={320} durationInFrames={26} volume={0.16} />

      <ImpactFlash atFrame={2} durationFrames={8} color="#EC4899" peakOpacity={0.2} />
      <ImpactFlash atFrame={314} durationFrames={10} color="#10B981" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 66%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 212, scale: 1.05 },
            { frame: 314, scale: 1.09 },
            { frame: 425, scale: 1.13 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/07_secret3_solkadhi_chaas.mp4")}
            playbackRate={1.04}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.56} tintColor="12, 10, 14" />
      </AbsoluteFill>
    </SceneStage>
  );
};
