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
 * Beat 2 — Smart Chip Power Cutoff (Frames 123..290 / 0:04.10–0:09.70 @ 30fps)
 * "ज़्यादातर लोग इसे ओवरचार्जिंग समझते हैं— पर आज के स्मार्टफोन्स फुल होते ही पावर खुद काट देते हैं।"
 */
export const Scene2_ChipCutoff: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 116, intensity: 4, durationFrames: 3 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="voltHum" from={6} durationInFrames={36} volume={0.12} />
      <WidgetSfx sfx="uiPop" from={2} durationInFrames={14} volume={0.15} />
      <WidgetSfx sfx="relaySnap" from={116} durationInFrames={16} volume={0.22} />
      <WidgetSfx sfx="chime" from={120} durationInFrames={22} volume={0.15} />

      <ImpactFlash atFrame={116} durationFrames={8} color="#22C55E" peakOpacity={0.36} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 54%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 167, scale: 1.08 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip2-chip.mp4")}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.58} tintColor="6, 20, 24" />
      </AbsoluteFill>

      <HindiHudBadge
        text="ओवरचार्जिंग? ❌"
        enterFrame={2}
        exitFrame={64}
        instantFrame0
        top="19.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(185, 28, 28, 0.94)"
        borderColor="#FCA5A5"
        glowColor="rgba(220, 38, 38, 0.72)"
        fontSize={56}
      />

      <HindiHudBadge
        text="पावर कट! ✓"
        enterFrame={114}
        top="19.5%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(6, 78, 59, 0.95)"
        borderColor="#4ADE80"
        glowColor="rgba(34, 197, 94, 0.78)"
        fontSize={60}
      />
    </SceneStage>
  );
};
