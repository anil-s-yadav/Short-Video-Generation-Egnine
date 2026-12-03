import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";
import { HINDI_DISPLAY_FONT } from "./fonts";
import { HindiHudBadge, TargetRing } from "./HindiHud";

interface LayerTagSpec {
  label: string;
  enterFrame: number;
  badgeX: number;
  badgeY: number;
  tipX: number;
  tipY: number;
  accent: string;
  isMiddle?: boolean;
}

const LAYER_TAGS: LayerTagSpec[] = [
  {
    label: "1. अंदर",
    enterFrame: 32,
    badgeX: 725,
    badgeY: 435,
    tipX: 675,
    tipY: 790,
    accent: "#E2E8F0",
  },
  {
    label: "2. बीच",
    enterFrame: 45,
    badgeX: 495,
    badgeY: 385,
    tipX: 540,
    tipY: 745,
    accent: "#22D3EE",
    isMiddle: true,
  },
  {
    label: "3. बाहरी",
    enterFrame: 58,
    badgeX: 235,
    badgeY: 425,
    tipX: 380,
    tipY: 745,
    accent: "#60A5FA",
  },
];

/**
 * Beat 5 — 3-Layer Cutaway & Bleed Hole Reveal (Frames 457..635 / 0:15.23–0:21.20 @ 30fps)
 * "दरअसल खिड़की में तीन परतें होती हैं— और ये 'ब्लीड होल' बाहर नहीं, बल्कि बीच वाली परत में होता है।"
 */
export const Scene5_ThreeLayers: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const focusMiddle = frame >= 118;
  const sideTagFade = interpolate(frame, [116, 126], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Pinhole center glow beam once "बीच वाली परत" hits
  const beamOpacity = interpolate(frame, [120, 132], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={32} durationInFrames={12} volume={0.14} />
      <WidgetSfx sfx="pinClick" from={45} durationInFrames={12} volume={0.15} />
      <WidgetSfx sfx="uiPop" from={58} durationInFrames={12} volume={0.14} />
      <WidgetSfx sfx="glassPing" from={124} durationInFrames={18} volume={0.19} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="47% 50%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 178, scale: 1.1 },
          ]}
        >
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            <Img
              src={staticFile("airplane-hole-myth/clips/scene4-3layers.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />

            {/* Crisp vector guide stems & pinhole highlight locked inside zoomed coordinate space */}
            <svg
              width={1080}
              height={1920}
              viewBox="0 0 1080 1920"
              style={{
                position: "absolute",
                inset: 0,
                pointerEvents: "none",
                zIndex: 45,
              }}
            >
              {LAYER_TAGS.map((tag) => {
                if (frame < tag.enterFrame) return null;
                const tagAlpha = tag.isMiddle
                  ? interpolate(frame, [118, 126], [1, 0], {
                      extrapolateLeft: "clamp",
                      extrapolateRight: "clamp",
                    })
                  : sideTagFade;
                if (tagAlpha <= 0.02) return null;

                return (
                  <g key={tag.label} opacity={tagAlpha}>
                    <line
                      x1={tag.badgeX}
                      y1={tag.badgeY + 34}
                      x2={tag.tipX}
                      y2={tag.tipY}
                      stroke={tag.accent}
                      strokeWidth={3.5}
                      strokeDasharray="8 6"
                      strokeLinecap="round"
                    />
                    <circle cx={tag.tipX} cy={tag.tipY} r={8} fill={tag.accent} />
                  </g>
                );
              })}

              {/* Cyan middle-pane highlight ray pointing cleanly to the pinhole */}
              {beamOpacity > 0.01 && (
                <g opacity={beamOpacity}>
                  <line
                    x1={476}
                    y1={490}
                    x2={476}
                    y2={1374}
                    stroke="#22D3EE"
                    strokeWidth={3.5}
                    strokeDasharray="10 8"
                    strokeOpacity={0.82}
                  />
                </g>
              )}
            </svg>

            {/* Compact pointer pills strictly inside safe zone (Y >= 355px, X <= 860px) */}
            {LAYER_TAGS.map((tag) => {
              if (frame < tag.enterFrame) return null;
              const tagAlpha = tag.isMiddle
                ? interpolate(frame, [118, 126], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : sideTagFade;
              if (tagAlpha <= 0.02) return null;

              const pop = spring({
                frame: frame - tag.enterFrame,
                fps,
                config: { damping: 13, stiffness: 280, mass: 0.6 },
              });

              return (
                <div
                  key={tag.label}
                  style={{
                    position: "absolute",
                    left: tag.badgeX,
                    top: tag.badgeY,
                    transform: `translate(-50%, -50%) scale(${interpolate(pop, [0, 1], [0.76, 1])})`,
                    opacity: tagAlpha,
                    backgroundColor: "rgba(6, 13, 24, 0.92)",
                    border: `2.5px solid ${tag.accent}`,
                    borderRadius: 999,
                    padding: "6px 20px",
                    boxShadow: `0 8px 22px rgba(0,0,0,0.75), 0 0 18px ${tag.accent}44`,
                    zIndex: 55,
                    pointerEvents: "none",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      fontFamily: HINDI_DISPLAY_FONT,
                      fontWeight: 900,
                      fontSize: 34,
                      lineHeight: 1.25,
                      color: tag.accent,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {tag.label}
                  </span>
                </div>
              );
            })}

            {/* Glowing cyan target ring anchored directly onto middle-pane pinhole */}
            {focusMiddle && (
              <TargetRing cx={476} cy={1414} radius={40} color="#22D3EE" enterFrame={120} />
            )}
          </div>
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.55} tintColor="6, 14, 28" />
      </AbsoluteFill>

      <HindiHudBadge
        text="ब्लीड होल (बीच में)"
        enterFrame={124}
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(8, 51, 68, 0.94)"
        borderColor="#22D3EE"
        glowColor="rgba(34, 211, 238, 0.72)"
        fontSize={48}
      />
    </SceneStage>
  );
};
