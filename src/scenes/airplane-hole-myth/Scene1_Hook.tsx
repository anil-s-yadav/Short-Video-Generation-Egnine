import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge, TargetRing } from "./HindiHud";

/**
 * Beat 1 — Hook (Frames 0..97 / 0:00.0–0:03.27 @ 30fps)
 * "इस छोटे छेद के बिना प्लेन की खिड़की हवा में फट सकती है!"
 * Instant Frame-0 red/white badge ("शीशा फट सकता है!") + pinhole cyan target ring.
 */
export const Scene1_Hook: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 1, intensity: 2.5, durationFrames: 3 },
        { frame: 68, intensity: 5, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="glassPing" from={0} durationInFrames={16} volume={0.2} />
      <WidgetSfx sfx="softWhoosh" from={16} durationInFrames={18} volume={0.14} />
      <WidgetSfx sfx="glassCrack" from={68} durationInFrames={20} volume={0.24} />

      <ImpactFlash atFrame={0} durationFrames={5} color="#22D3EE" peakOpacity={0.28} />
      <ImpactFlash atFrame={68} durationFrames={8} color="#FF3B30" peakOpacity={0.45} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 62%"
          keyframes={[
            { frame: 0, scale: 1.07, y: -36 },
            { frame: 66, scale: 1.12, y: -44 },
            { frame: 97, scale: 1.16, y: -50 },
          ]}
        >
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            <OffthreadVideo
              src={staticFile("airplane-hole-myth/clips/clip1-hook.mp4")}
              playbackRate={1.18}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
            <TargetRing
              cx={540}
              cy={1445}
              radius={42}
              color="#22D3EE"
              enterFrame={0}
              exitFrame={66}
            />
          </div>
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.62} tintColor="6, 16, 28" />
      </AbsoluteFill>

      <HindiHudBadge
        text="शीशा फट सकता है!"
        instantFrame0
        top="21%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.95)"
        borderColor="rgba(254, 202, 202, 0.94)"
        glowColor="rgba(220, 38, 38, 0.72)"
        fontSize={56}
      />
    </SceneStage>
  );
};
