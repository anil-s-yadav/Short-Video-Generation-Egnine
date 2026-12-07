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
 * Beat 1 — Instant Hook (Frames 0..298 / 0:00.00–0:04.98 @ 60fps)
 * "बाहर 380 की चिकन थाली, यहाँ सिर्फ 180 में अनलिमिटेड, फिर भी मालिक लाखों कैसे कमाता है?"
 */
export const Scene1_Hook: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 1, intensity: 3, durationFrames: 4 },
        { frame: 198, intensity: 3.5, durationFrames: 4 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="glassPing" from={0} durationInFrames={24} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={0} durationInFrames={20} volume={0.15} />
      <WidgetSfx sfx="uiPop" from={196} durationInFrames={18} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={238} durationInFrames={20} volume={0.19} />

      <ImpactFlash atFrame={0} durationFrames={8} color="#EF4444" peakOpacity={0.26} />
      <ImpactFlash atFrame={196} durationFrames={10} color="#FACC15" peakOpacity={0.24} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 62%"
          keyframes={[
            { frame: 0, scale: 1.03 },
            { frame: 165, scale: 1.07 },
            { frame: 298, scale: 1.12 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/01_hook_owner_thali.mp4")}
            playbackRate={1.12}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.58} tintColor="16, 8, 6" />
      </AbsoluteFill>

      <HindiHudBadge
        text="₹380 ➔ ₹180?!"
        instantFrame0
        top="17.8%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(220, 38, 38, 0.96)"
        borderColor="rgba(254, 226, 226, 0.96)"
        glowColor="rgba(239, 68, 68, 0.78)"
        fontSize={64}
        pulseSpeed={0.16}
        subTag="लाखों मुनाफा कैसे? 🤯"
        subTagEnterFrame={196}
        subTagColor="#FACC15"
        subTagBgColor="rgba(8, 12, 22, 0.95)"
        subTagFontSize={48}
      />
    </SceneStage>
  );
};
