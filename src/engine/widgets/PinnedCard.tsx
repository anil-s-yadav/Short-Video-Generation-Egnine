import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont, montserratFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface PinnedCardProps {
  /** Optional header title on the pinned card */
  title?: string;
  /** Lines revealed sequentially one by one */
  lines: string[];
  /** Optional category/evidence badge */
  badge?: string;
  /** Card look: warm note, dark dossier, or map grid card */
  variant?: "cream-note" | "dark-dossier" | "map-card";
  /** Accent highlight color (default #FF3B30) */
  accentColor?: string;
  /** Frames between each line reveal (default 14) */
  lineStaggerFrames?: number;
  delayFrames?: number;
  rotate?: number;
  width?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Red Pushpin Note / Map Card with Sequential Line-by-Line Reveal:
 * Anchors with a glossy 3D red pushpin, gentle pivot settle, and pin-click.mp3 foley.
 */
export const PinnedCard: React.FC<PinnedCardProps> = ({
  title,
  lines,
  badge,
  variant = "dark-dossier",
  accentColor = "#FF3B30",
  lineStaggerFrames = 14,
  delayFrames = 0,
  rotate = -1.8,
  width = 780,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const cardSpring = spring({
    frame: rel,
    fps,
    config: { damping: 12, stiffness: 190, mass: 0.8 },
  });

  // Gentle pivot sway around the red pushpin at top center
  const pivotSwing = 4.5 * Math.exp(-rel * 0.06) * Math.sin(rel * 0.16);
  const scale = interpolate(cardSpring, [0, 1], [0.82, 1]);
  const opacity = interpolate(rel, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  const isLight = variant === "cream-note";
  const bg =
    variant === "cream-note"
      ? "#F5EFE6"
      : variant === "map-card"
      ? "#0F172A"
      : "#111827";
  const textCol = isLight ? "#0F172A" : "#F8FAFC";
  const borderCol = isLight ? "#D6CBB8" : "rgba(255,255,255,0.16)";

  return (
    <>
      <WidgetSfx
        sfx="pinClick"
        from={delayFrames}
        enabled={enableSfx}
        volume={sfxVolume}
      />

      <div
        style={{
          position: "relative",
          width,
          padding: "46px 40px 34px",
          backgroundColor: bg,
          borderRadius: 18,
          border: `2px solid ${borderCol}`,
          boxShadow: "0 26px 56px rgba(0, 0, 0, 0.7)",
          transformOrigin: "50% 18px",
          transform: `rotate(${rotate + pivotSwing}deg) scale(${scale})`,
          opacity,
          overflow: "hidden",
          ...style,
        }}
      >
        {/* Optional Cartographic Map Grid */}
        {variant === "map-card" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage:
                "linear-gradient(to right, rgba(56,189,248,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.12) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              pointerEvents: "none",
            }}
          />
        )}

        {/* Glossy 3D Red Pushpin at Top Center */}
        <div
          style={{
            position: "absolute",
            top: 8,
            left: "50%",
            transform: "translateX(-50%)",
            width: 34,
            height: 34,
            borderRadius: "50%",
            background: "radial-gradient(circle at 34% 30%, #FF8A80 0%, #EF4444 48%, #991B1B 100%)",
            border: "2px solid #7F1D1D",
            boxShadow: "0 7px 12px rgba(0, 0, 0, 0.65)",
            zIndex: 10,
          }}
        >
          {/* Specular Highlight */}
          <div
            style={{
              position: "absolute",
              top: 6,
              left: 7,
              width: 9,
              height: 6,
              borderRadius: "50%",
              backgroundColor: "rgba(255,255,255,0.7)",
              transform: "rotate(-20deg)",
            }}
          />
        </div>

        {/* Badge + Title Row */}
        {(badge || title) && (
          <div
            style={{
              position: "relative",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 18,
              paddingBottom: 12,
              borderBottom: `2px dashed ${isLight ? "#CBD5E1" : "rgba(255,255,255,0.16)"}`,
            }}
          >
            {title && (
              <span
                style={{
                  fontFamily: montserratFont,
                  fontWeight: 900,
                  fontSize: 42,
                  letterSpacing: "0.5px",
                  color: textCol,
                  textTransform: "uppercase",
                }}
              >
                {title}
              </span>
            )}
            {badge && (
              <span
                style={{
                  padding: "6px 16px",
                  borderRadius: 10,
                  backgroundColor: accentColor,
                  fontFamily: montserratFont,
                  fontWeight: 800,
                  fontSize: 22,
                  letterSpacing: "1px",
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                }}
              >
                {badge}
              </span>
            )}
          </div>
        )}

        {/* Line-by-Line Animated Reveal */}
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {lines.map((line, idx) => {
            const lineRel = rel - (8 + idx * lineStaggerFrames);
            const lineP = interpolate(lineRel, [0, 12], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const isLast = idx === lines.length - 1;

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: lineP,
                  transform: `translateX(${interpolate(lineP, [0, 1], [-18, 0])}px)`,
                  clipPath: `inset(0 ${(1 - lineP) * 100}% 0 0)`,
                }}
              >
                <div
                  style={{
                    marginTop: 10,
                    width: 11,
                    height: 11,
                    borderRadius: "50%",
                    flexShrink: 0,
                    backgroundColor: isLast ? accentColor : "#38BDF8",
                  }}
                />
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontSize: 30,
                    fontWeight: 800,
                    lineHeight: 1.28,
                    color: isLast ? accentColor : textCol,
                  }}
                >
                  {line}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};
