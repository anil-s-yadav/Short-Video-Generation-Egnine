import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 8 — ₹80 Profit Per Thali & Seamless Loop Outro (Frames 1789..2011 / 0:29.82–0:33.53 @ 60fps)
 * "सारे खर्चे काटकर भी हर ग्राहक से 80 रुपये तक बचते हैं, [0.155s loop beat] वरना खुद सोचिए—"
 */
export const Scene8_OutroProfit: React.FC = () => {
  const frame = useCurrentFrame();

  // Final 8-frame visual blend matching Frame-0 owner framing cleanly
  const loopBlend = interpolate(frame, [214, 222], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 98, intensity: 4, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={44} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="stampThud" from={98} durationInFrames={22} volume={0.22} />
      <WidgetSfx sfx="successDing" from={100} durationInFrames={28} volume={0.19} />
      <WidgetSfx sfx="softWhoosh" from={210} durationInFrames={12} volume={0.16} />

      <ImpactFlash atFrame={98} durationFrames={10} color="#10B981" peakOpacity={0.28} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 82%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 98, scale: 1.04 },
            { frame: 214, scale: 1.07 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/08_outro_owner_profit.mp4")}
            startFrom={30}
            playbackRate={1.0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.56} tintColor="8, 22, 16" />
      </AbsoluteFill>

      {/* Final 8-frame loop morph straight into Frame-0 owner + steaming chicken thali */}
      {loopBlend > 0.01 && (
        <Sequence from={214} layout="none">
          <AbsoluteFill style={{ opacity: loopBlend, zIndex: 55 }}>
            <PunchZoom
              transformOrigin="50% 62%"
              keyframes={[
                { frame: 0, scale: 1.08 },
                { frame: 8, scale: 1.03 },
              ]}
            >
              <OffthreadVideo
                src={staticFile("180rs-chicken-thali/clips/01_hook_owner_thali.mp4")}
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
        </Sequence>
      )}

      <HindiHudBadge
        text="₹80 मुनाफा / थाली! 💰"
        enterFrame={96}
        exitFrame={178}
        top="19%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(5, 150, 105, 0.96)"
        borderColor="#A7F3D0"
        glowColor="rgba(16, 185, 129, 0.78)"
        fontSize={60}
        pulseSpeed={0.16}
      />
    </SceneStage>
  );
};
