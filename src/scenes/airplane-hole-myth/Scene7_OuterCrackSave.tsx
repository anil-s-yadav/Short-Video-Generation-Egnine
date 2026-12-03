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
 * Beat 7 — Outer Glass Cracks, Middle Pane Saves Life (Frames 790..942 / 0:26.33–0:31.43 @ 30fps)
 * "ताकि अगर वो कभी चटक भी जाए, तो बिना दबाव वाली बीच की परत आपकी जान बचा ले!"
 */
export const Scene7_OuterCrackSave: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 36, intensity: 5.5, durationFrames: 4 },
        { frame: 106, intensity: 2.5, durationFrames: 3 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="glassCrack" from={36} durationInFrames={22} volume={0.24} />
      <WidgetSfx sfx="chime" from={98} durationInFrames={24} volume={0.18} />
      <WidgetSfx sfx="successDing" from={118} durationInFrames={28} volume={0.2} />

      <ImpactFlash atFrame={36} durationFrames={8} color="#FF3B30" peakOpacity={0.5} />
      <ImpactFlash atFrame={98} durationFrames={8} color="#22C55E" peakOpacity={0.32} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 50%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 36, scale: 1.04 },
            { frame: 44, scale: 1.08 },
            { frame: 152, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("airplane-hole-myth/clips/clip5-crack-loop.mp4")}
            playbackRate={1.0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.6} tintColor="6, 20, 14" />
      </AbsoluteFill>

      {/* Outer glass crack punch right on "चटक भी जाए" (frame 36) */}
      <HindiHudBadge
        text="बाहरी शीशा टूटा!"
        enterFrame={36}
        exitFrame={90}
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.95)"
        borderColor="#FCA5A5"
        glowColor="rgba(239, 68, 68, 0.78)"
        fontSize={52}
      />

      {/* Immediate emerald safety flip right on "बिना दबाव वाली बीच की परत आपकी जान बचा ले" */}
      <HindiHudBadge
        text="बीच की परत = SAFE ✓"
        enterFrame={96}
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(6, 78, 59, 0.95)"
        borderColor="#4ADE80"
        glowColor="rgba(34, 197, 94, 0.78)"
        fontSize={48}
      />
    </SceneStage>
  );
};
