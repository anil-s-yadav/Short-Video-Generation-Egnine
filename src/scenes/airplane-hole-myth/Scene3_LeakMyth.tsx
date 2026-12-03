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
 * Beat 3 — Air-Leak Myth (Frames 195..291 / 0:06.50–0:09.73 @ 30fps)
 * "ज़्यादातर लोग सोचते हैं कि इससे हवा बाहर निकलती होगी।"
 */
export const Scene3_LeakMyth: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="airHiss" from={14} durationInFrames={36} volume={0.21} />
      <WidgetSfx sfx="uiPop" from={20} durationInFrames={14} volume={0.15} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="38% 66%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 96, scale: 1.09 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("airplane-hole-myth/clips/clip2b-leak.mp4")}
            playbackRate={1.1}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.62} tintColor="8, 22, 34" />
      </AbsoluteFill>

      <HindiHudBadge
        text="हवा बाहर?"
        enterFrame={18}
        top="22%"
        variant="punch"
        color="#38BDF8"
        glowColor="rgba(56, 189, 248, 0.72)"
        fontSize={74}
        pulseSpeed={0.28}
      />
    </SceneStage>
  );
};
