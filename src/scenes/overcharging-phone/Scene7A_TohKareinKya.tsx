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
 * Beat 7A — Zero-Stall Pattern Interrupt (Frames 902..924 / 0:30.07–0:30.83 @ 30fps)
 * "तो करें क्या?"
 * Tight 1.35x punch-in crop centered directly on the character's curious expression.
 */
export const Scene7A_TohKareinKya: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="laserSweep" from={0} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={2} durationInFrames={12} volume={0.16} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="44% 44%"
          keyframes={[
            { frame: 0, scale: 1.34 },
            { frame: 22, scale: 1.38 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip3-confused.mp4")}
            startFrom={36}
            playbackRate={1.0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.64} tintColor="14, 16, 26" />
      </AbsoluteFill>

      <HindiHudBadge
        text="तो करें क्या?"
        instantFrame0
        top="20.5%"
        variant="punch"
        color="#FACC15"
        glowColor="rgba(250, 204, 21, 0.8)"
        fontSize={76}
      />
    </SceneStage>
  );
};
