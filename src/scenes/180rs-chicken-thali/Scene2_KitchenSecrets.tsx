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
 * Beat 2 — Myth Debunk & Blurred 3 Secrets Tease (Frames 299..591 / 0:04.98–0:09.87 @ 60fps)
 * Note: At frame 170 (global 469), SecretTrackerHud pops in cleanly with 3 locked blurred rows!
 */
export const Scene2_KitchenSecrets: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 170, intensity: 4, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="softWhoosh" from={0} durationInFrames={20} volume={0.15} />
      <WidgetSfx sfx="flipClick" from={46} durationInFrames={16} volume={0.15} />
      <WidgetSfx sfx="stampThud" from={170} durationInFrames={22} volume={0.21} />
      <WidgetSfx sfx="chime" from={176} durationInFrames={26} volume={0.15} />

      <ImpactFlash atFrame={170} durationFrames={10} color="#F59E0B" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 66%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 168, scale: 1.06 },
            { frame: 292, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/02_kitchen_3_secrets.mp4")}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.62} tintColor="8, 14, 18" />
      </AbsoluteFill>

      <HindiHudBadge
        text="मिलावट ❌  घाटा ❌"
        enterFrame={24}
        exitFrame={156}
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(10, 14, 24, 0.94)"
        borderColor="#F87171"
        glowColor="rgba(248, 113, 113, 0.58)"
        fontSize={58}
      />
    </SceneStage>
  );
};
