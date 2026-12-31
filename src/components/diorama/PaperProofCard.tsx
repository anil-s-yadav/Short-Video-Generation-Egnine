import React from "react";
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { courierFont, montserratFont } from "../paper/fonts";

export interface PaperHighlightCue {
  lineIndex: number;
  startFrame: number;
  durationFrames?: number;
  color?: "yellow" | "pink" | "green" | "cyan";
}

export interface PaperProofCardProps {
  title: string;
  sourceLabel?: string;
  dateLabel?: string;
  bodyLines: string[];
  highlightLines?: PaperHighlightCue[];
  variant?: "journal" | "indexCard";
  x?: number;
  y?: number;
  width?: number;
  rotate?: number;
  entranceFrame?: number;
  zIndex?: number;
}

const HIGHLIGHT_FILL: Record<NonNullable<PaperHighlightCue["color"]>, string> = {
  yellow: "rgba(250, 204, 21, 0.44)",
  pink: "rgba(244, 114, 182, 0.40)",
  green: "rgba(52, 211, 153, 0.38)",
  cyan: "rgba(56, 189, 248, 0.36)",
};

/**
 * PaperProofCard — Tactile journal PDF / index card prop (World 4) with
 * masking-tape corners, spring tilt entrance, and frame-synced SVG highlighter sweeps.
 */
export const PaperProofCard: React.FC<PaperProofCardProps> = ({
  title,
  sourceLabel,
  dateLabel,
  bodyLines,
  highlightLines = [],
  variant = "journal",
  x = 540,
  y = 920,
  width = 760,
  rotate = -2.2,
  entranceFrame = 0,
  zIndex = 34,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < entranceFrame) return null;
  const rel = frame - entranceFrame;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 15, stiffness: 150, mass: 0.75 },
  });

  const isIndex = variant === "indexCard";
  const paperBg = isIndex
    ? "repeating-linear-gradient(180deg, #FBF6E8 0px, #FBF6E8 52px, rgba(59, 130, 246, 0.22) 53px, rgba(59, 130, 246, 0.22) 54px)"
    : "linear-gradient(160deg, #FCFBF7 0%, #EFEADF 100%)";

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) translateY(${interpolate(pop, [0, 1], [110, 0]).toFixed(2)}px) rotate(${(rotate + interpolate(pop, [0, 1], [6, 0])).toFixed(2)}deg) scale(${interpolate(pop, [0, 1], [0.92, 1]).toFixed(4)})`,
        opacity: interpolate(rel, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        zIndex,
        pointerEvents: "none",
      }}
    >
      {/* Translucent masking tape corners */}
      <div
        style={{
          position: "absolute",
          top: -18,
          left: 34,
          width: 112,
          height: 34,
          backgroundColor: "rgba(235, 224, 186, 0.72)",
          transform: "rotate(-11deg)",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.22)",
          zIndex: 4,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -16,
          right: 36,
          width: 108,
          height: 34,
          backgroundColor: "rgba(235, 224, 186, 0.68)",
          transform: "rotate(12deg)",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.22)",
          zIndex: 4,
        }}
      />

      {/* Printed card body */}
      <div
        style={{
          position: "relative",
          background: paperBg,
          borderRadius: isIndex ? 10 : 6,
          padding: isIndex ? "54px 44px 46px" : "46px 44px 42px",
          border: "1px solid rgba(55, 45, 32, 0.20)",
          boxShadow:
            "0 28px 54px rgba(0, 0, 0, 0.44), 0 8px 18px rgba(0, 0, 0, 0.28), inset 0 0 40px rgba(120, 92, 52, 0.08)",
        }}
      >
        {(sourceLabel || dateLabel) && (
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              paddingBottom: 14,
              marginBottom: 18,
              borderBottom: isIndex
                ? "2px solid rgba(220, 38, 38, 0.45)"
                : "2px solid rgba(24, 24, 27, 0.22)",
              fontFamily: `${courierFont}, monospace`,
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "0.08em",
              color: "#5C5142",
              textTransform: "uppercase",
            }}
          >
            <span>{sourceLabel ?? "VERIFIED RECORD"}</span>
            <span>{dateLabel ?? ""}</span>
          </div>
        )}

        <div
          style={{
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 38,
            lineHeight: 1.15,
            color: "#1B1917",
            marginBottom: 22,
            letterSpacing: "-0.01em",
          }}
        >
          {title}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {bodyLines.map((line, i) => {
            const cue = highlightLines.find((h) => h.lineIndex === i);
            const hlPct = cue
              ? interpolate(
                  frame,
                  [cue.startFrame, cue.startFrame + Math.max(1, cue.durationFrames ?? 14)],
                  [0, 100],
                  {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                  }
                )
              : 0;
            const fill = HIGHLIGHT_FILL[cue?.color ?? "yellow"];

            return (
              <div
                key={i}
                style={{
                  position: "relative",
                  display: "inline-block",
                  padding: "4px 8px",
                  marginLeft: -8,
                  width: "fit-content",
                  maxWidth: "100%",
                }}
              >
                {cue && hlPct > 0.2 && (
                  <svg
                    viewBox="0 0 100 28"
                    preserveAspectRatio="none"
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: `${hlPct.toFixed(2)}%`,
                      height: "100%",
                      overflow: "visible",
                      pointerEvents: "none",
                      zIndex: 0,
                    }}
                  >
                    <path
                      d="M0 3 Q35 0 70 2 T100 3 L100 25 Q60 28 28 25 T0 26 Z"
                      fill={fill}
                    />
                  </svg>
                )}
                <span
                  style={{
                    position: "relative",
                    zIndex: 1,
                    fontFamily: isIndex
                      ? `${courierFont}, monospace`
                      : `${montserratFont}, sans-serif`,
                    fontWeight: isIndex ? 700 : 700,
                    fontSize: 30,
                    lineHeight: 1.32,
                    color: "#292524",
                  }}
                >
                  {line}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
