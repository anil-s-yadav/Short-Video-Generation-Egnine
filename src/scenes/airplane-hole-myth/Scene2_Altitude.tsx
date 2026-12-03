import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 2 — High Altitude Physics (Frames 98..194 / 0:03.27–0:06.50 @ 30fps)
 * "35,000 फीट पर बाहर हवा बेहद पतली होती है।"
 */
export const Scene2_Altitude: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="softWhoosh" from={0} durationInFrames={16} volume={0.19} />
      <WidgetSfx sfx="uiPop" from={46} durationInFrames={14} volume={0.16} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 48%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 96, scale: 1.09 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("airplane-hole-myth/clips/clip2-plane.mp4")}
            playbackRate={1.08}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.58} tintColor="6, 18, 36" />
      </AbsoluteFill>

      <HindiHudBadge
        text="35,000 FT"
        enterFrame={0}
        instantFrame0
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(15, 23, 42, 0.92)"
        borderColor="#38BDF8"
        glowColor="rgba(56, 189, 248, 0.55)"
        fontSize={60}
        subTag="पतली हवा"
        subTagEnterFrame={46}
        subTagColor="#FACC15"
      />
    </SceneStage>
  );
};
