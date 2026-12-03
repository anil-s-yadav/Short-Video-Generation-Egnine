import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge, TargetRing } from "./HindiHud";

/**
 * Beat 4B — Zero-Stall Pattern Interrupt (Frames 403..456 / 0:13.43–0:15.23 @ 30fps)
 * "तो ये छेद आखिर बना क्यों है?"
 * Tight 1.42x punch-in centered directly on the clean pinhole.
 */
export const Scene4B_WhyHole: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="laserSweep" from={0} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="uiPop" from={4} durationInFrames={14} volume={0.16} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 75.3%"
          keyframes={[
            { frame: 0, scale: 1.42 },
            { frame: 53, scale: 1.5 },
          ]}
        >
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            <OffthreadVideo
              src={staticFile("airplane-hole-myth/clips/clip1-hook.mp4")}
              playbackRate={0.78}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
            <TargetRing cx={540} cy={1445} radius={44} color="#FACC15" enterFrame={0} />
          </div>
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={36} edgeOpacity={0.68} tintColor="10, 18, 32" />
      </AbsoluteFill>

      <HindiHudBadge
        text="आखिर क्यों?"
        enterFrame={2}
        top="22%"
        variant="punch"
        color="#FACC15"
        glowColor="rgba(250, 204, 21, 0.72)"
        fontSize={76}
      />
    </SceneStage>
  );
};
