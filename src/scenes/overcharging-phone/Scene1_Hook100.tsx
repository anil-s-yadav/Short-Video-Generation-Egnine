import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 1 — Hook (Frames 0..122 / 0:00.0–0:04.10 @ 30fps)
 * "आपका फोन 100% चार्ज होकर भी रात भर अंदर से खराब होता है!"
 * Instant Frame-0 red/white badge ("100% = ख़तरा!") + subtle warning pulse on "अंदर से खराब होता है".
 */
export const Scene1_Hook100: React.FC = () => {
  const frame = useCurrentFrame();
  const stressPulse =
    frame >= 56 ? 0.18 + Math.max(0, Math.sin((frame - 56) * 0.42)) * 0.22 : 0;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 1, intensity: 2.5, durationFrames: 3 },
        { frame: 62, intensity: 3.5, durationFrames: 3 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="electricZap" from={0} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="glassPing" from={0} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={52} durationInFrames={18} volume={0.14} />
      <WidgetSfx sfx="thermalRumble" from={58} durationInFrames={32} volume={0.14} />

      <ImpactFlash atFrame={0} durationFrames={5} color="#EF4444" peakOpacity={0.32} />
      <ImpactFlash atFrame={58} durationFrames={8} color="#F97316" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 60%"
          keyframes={[
            { frame: 0, scale: 1.04 },
            { frame: 60, scale: 1.08 },
            { frame: 122, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip1-hook.mp4")}
            playbackRate={1.15}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>

        {/* Subtle red thermal warning pulse synced to "अंदर से खराब होता है" */}
        {stressPulse > 0 && (
          <AbsoluteFill
            style={{
              background: `radial-gradient(circle at 50% 58%, rgba(239, 68, 68, ${stressPulse}) 0%, transparent 62%)`,
              pointerEvents: "none",
              zIndex: 25,
            }}
          />
        )}

        <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.62} tintColor="18, 8, 8" />
      </AbsoluteFill>

      <HindiHudBadge
        text="100% = ख़तरा!"
        instantFrame0
        top="20.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.95)"
        borderColor="rgba(254, 202, 202, 0.94)"
        glowColor="rgba(239, 68, 68, 0.78)"
        fontSize={60}
        pulseSpeed={frame >= 56 ? 0.34 : 0}
      />
    </SceneStage>
  );
};
