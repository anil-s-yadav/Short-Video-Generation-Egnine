import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, staticFile, useCurrentFrame } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";

/**
 * Beat 6 — Secret #2 Cutaway: Raised Bottom Katori (-25% Gravy) (Frames 1126..1362 / 0:18.77–0:22.72 @ 60fps)
 * Row #2 updates live (`उभरी कटोरी` -> `-25% ग्रेवी!`) while dashed red arc tracks dome 1:1.
 */
export const Scene6_KatoriXray: React.FC = () => {
  const frame = useCurrentFrame();

  const domeOpacity = interpolate(frame, [20, 32], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const domePulse = 0.55 + Math.sin(frame * 0.22) * 0.3;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 146, intensity: 4, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="laserSweep" from={18} durationInFrames={22} volume={0.15} />
      <WidgetSfx sfx="uiPop" from={144} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={148} durationInFrames={22} volume={0.21} />

      <ImpactFlash atFrame={146} durationFrames={9} color="#EF4444" peakOpacity={0.26} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 60%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 146, scale: 1.06 },
            { frame: 236, scale: 1.11 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/06_secret2_katori_xray.mp4")}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />

          {/* Glowing arc spotlight anchored inside PunchZoom so it scales 1:1 with the dome */}
          <svg
            width="1080"
            height="1920"
            viewBox="0 0 1080 1920"
            style={{
              position: "absolute",
              inset: 0,
              pointerEvents: "none",
              zIndex: 25,
              opacity: domeOpacity * domePulse,
            }}
          >
            <path
              d="M 285 1268 Q 540 935 795 1268"
              fill="rgba(239, 68, 68, 0.14)"
              stroke="#EF4444"
              strokeWidth="7"
              strokeDasharray="22 14"
              strokeLinecap="round"
            />
          </svg>
        </PunchZoom>

        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.58} tintColor="10, 12, 18" />
      </AbsoluteFill>
    </SceneStage>
  );
};
