import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HINDI_DISPLAY_FONT } from "./fonts";
import { HindiHudBadge, SAFE_LEFT, SAFE_RIGHT } from "./HindiHud";

/**
 * Beat 5 — Rapid 99% <-> 100% Micro-Cycling (Frames 625..778 / 0:20.83–0:25.97 @ 30fps)
 * "और बैकग्राउंड ऐप्स जैसे ही इसे 99 पर लाते हैं, चार्जर इसे बार-बार 100 पर धकेलता है—"
 * Cutaway framing/scale locked identically to Beat 4 and Beat 6.
 */
export const Scene5_MicroCycle: React.FC = () => {
  const frame = useCurrentFrame();

  // Rhythmic drop to 99% (~frame 56) followed by rapid 99 <-> 100 oscillations (~frame 86+)
  const inBurst = frame >= 86;
  const active99 = frame >= 52 && (!inBurst || Math.floor((frame - 86) / 10) % 2 === 0);
  const active100 = !active99;

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 88, intensity: 2.5, durationFrames: 2 },
        { frame: 118, intensity: 2.5, durationFrames: 2 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="pinClick" from={56} durationInFrames={12} volume={0.16} />
      <WidgetSfx sfx="electricZap" from={86} durationInFrames={14} volume={0.16} />
      <WidgetSfx sfx="uiPop" from={102} durationInFrames={12} volume={0.15} />
      <WidgetSfx sfx="electricZap" from={118} durationInFrames={14} volume={0.16} />
      <WidgetSfx sfx="uiPop" from={134} durationInFrames={12} volume={0.15} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 50%"
          keyframes={[
            { frame: 0, scale: 1.03 },
            { frame: 153, scale: 1.03 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip5-cycle.mp4")}
            playbackRate={1.22}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.56} tintColor="10, 18, 28" />
      </AbsoluteFill>

      {/* Kinetic 99% <-> 100% oscillating counter inside safe zone */}
      <div
        style={{
          position: "absolute",
          top: "18.8%",
          left: SAFE_LEFT,
          right: SAFE_RIGHT,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          zIndex: 65,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 16,
            backgroundColor: "rgba(6, 13, 24, 0.94)",
            border: `3.5px solid ${active100 ? "#EF4444" : "#FACC15"}`,
            borderRadius: 20,
            padding: "12px 30px",
            boxShadow: active100
              ? "0 12px 34px rgba(239, 68, 68, 0.55)"
              : "0 12px 34px rgba(250, 204, 21, 0.45)",
          }}
        >
          <span
            style={{
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize: active99 ? 62 : 52,
              lineHeight: 1.2,
              color: active99 ? "#FACC15" : "#94A3B8",
              transform: `scale(${active99 ? 1.06 : 0.96})`,
            }}
          >
            99%
          </span>
          <span
            style={{
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize: 48,
              lineHeight: 1.2,
              color: "#38BDF8",
            }}
          >
            ⇄
          </span>
          <span
            style={{
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize: active100 ? 64 : 52,
              lineHeight: 1.2,
              color: active100 ? "#FF453A" : "#94A3B8",
              transform: `scale(${active100 ? 1.08 : 0.96})`,
            }}
          >
            100%
          </span>
        </div>
      </div>

      <HindiHudBadge
        text="बार-बार चार्ज!"
        enterFrame={90}
        top="27%"
        variant="pill"
        color="#FACC15"
        bgColor="rgba(12, 18, 32, 0.93)"
        borderColor="#FACC15"
        glowColor="rgba(250, 204, 21, 0.5)"
        fontSize={46}
      />
    </SceneStage>
  );
};
