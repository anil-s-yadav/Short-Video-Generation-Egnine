import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 4A — Pattern Interrupt + Oxygen Mask Drop (Frames 292..402 / 0:09.73–0:13.43 @ 30fps)
 * "पर रुकिए— अगर ऐसा होता, तो अंदर सांस लेना मुश्किल हो जाता!"
 */
export const Scene4A_BreathTrap: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 0, intensity: 4.5, durationFrames: 3 },
        { frame: 52, intensity: 3, durationFrames: 3 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="stampThud" from={0} durationInFrames={18} volume={0.24} />
      <WidgetSfx sfx="heartbeatLow" from={4} durationInFrames={26} volume={0.18} />
      <WidgetSfx sfx="cabinPing" from={46} durationInFrames={24} volume={0.18} />

      <ImpactFlash atFrame={0} durationFrames={7} color="#FF3B30" peakOpacity={0.44} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 42%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 110, scale: 1.08 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("airplane-hole-myth/clips/clip3-masks.mp4")}
            playbackRate={0.86}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.68} tintColor="36, 8, 12" />
      </AbsoluteFill>

      {/* Snappy red slam right on "पर रुकिए" */}
      <HindiHudBadge
        text="पर रुकिए! ❌"
        enterFrame={0}
        exitFrame={48}
        instantFrame0
        top="20.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.96)"
        borderColor="#FFAE00"
        glowColor="rgba(239, 68, 68, 0.78)"
        fontSize={58}
      />

      {/* Sits over dark hoodie chest (~60% Y) so face (33-52%) & yellow masks (5-30%) stay unobstructed */}
      <HindiHudBadge
        text="सांस लेना मुश्किल!"
        enterFrame={52}
        top="59.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(185, 28, 28, 0.95)"
        borderColor="#FCA5A5"
        glowColor="rgba(220, 38, 38, 0.75)"
        fontSize={50}
      />
    </SceneStage>
  );
};
