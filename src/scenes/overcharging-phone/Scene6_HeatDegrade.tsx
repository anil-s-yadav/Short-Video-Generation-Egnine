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
 * Beat 6 — Micro-Charging + Heat Cuts Battery Lifespan in Half (Frames 779..901 / 0:25.97–0:30.07 @ 30fps)
 * "यही माइक्रो-चार्जिंग और गर्मी, आपकी बैटरी की उम्र आधी कर देती है!"
 * Locked cutaway framing/scale matching Beats 4 and 5 + 2f shake on "उम्र आधी".
 */
export const Scene6_HeatDegrade: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 84, intensity: 5.5, durationFrames: 3 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="thermalRumble" from={2} durationInFrames={36} volume={0.17} />
      <WidgetSfx sfx="stampThud" from={84} durationInFrames={20} volume={0.24} />

      <ImpactFlash atFrame={84} durationFrames={8} color="#FF3B30" peakOpacity={0.5} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 50%"
          keyframes={[
            { frame: 0, scale: 1.03 },
            { frame: 122, scale: 1.03 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip6-degrade.mp4")}
            startFrom={36}
            playbackRate={1.15}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.62} tintColor="28, 8, 6" />
      </AbsoluteFill>

      <HindiHudBadge
        text="माइक्रो-चार्जिंग + गर्मी 🔥"
        enterFrame={2}
        exitFrame={74}
        instantFrame0
        top="19%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(154, 52, 18, 0.95)"
        borderColor="#FB923C"
        glowColor="rgba(249, 115, 22, 0.78)"
        fontSize={48}
      />

      <HindiHudBadge
        text="उम्र आधी! 📉"
        enterFrame={82}
        top="19.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.96)"
        borderColor="#FCA5A5"
        glowColor="rgba(239, 68, 68, 0.85)"
        fontSize={62}
      />
    </SceneStage>
  );
};
