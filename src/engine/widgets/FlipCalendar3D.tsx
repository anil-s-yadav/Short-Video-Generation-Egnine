import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface CalendarEntry {
  topLabel: string;
  mainValue: string;
  subLabel?: string;
}

export interface FlipCalendar3DProps {
  /** Sequence of calendar pages to flip through */
  entries: CalendarEntry[];
  /** Frame when flipping starts (default 0) */
  startFrame?: number;
  /** Frames per page flip (default 22) */
  framesPerFlip?: number;
  /** Header strip color (default #DC2626) */
  accentColor?: string;
  width?: number;
  height?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * 3D Ring-Bound Desk Calendar Widget:
 * Turns physical pages with perspective `rotateX` curling around top spiral rings,
 * synced with `page-flip.mp3` physical foley.
 */
export const FlipCalendar3D: React.FC<FlipCalendar3DProps> = ({
  entries,
  startFrame = 0,
  framesPerFlip = 22,
  accentColor = "#DC2626",
  width = 300,
  height = 330,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const safeEntries =
    entries.length > 0
      ? entries
      : [{ topLabel: "YEAR", mainValue: "2026", subLabel: "DAY 01" }];

  const rel = frame - startFrame;
  const enter = spring({
    frame: Math.max(0, rel),
    fps,
    config: { damping: 13, stiffness: 175 },
  });

  const maxTransitions = Math.max(0, safeEntries.length - 1);
  const rawStep = rel > 0 ? Math.floor(rel / framesPerFlip) : 0;
  const stepIndex = Math.min(maxTransitions, rawStep);
  const stepLocal = rel - stepIndex * framesPerFlip;

  const isFlipping = rel >= 0 && stepIndex < maxTransitions;
  const flipProgress = isFlipping
    ? interpolate(stepLocal, [0, Math.max(1, Math.round(framesPerFlip * 0.72))], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.inOut(Easing.cubic),
      })
    : 0;

  const currentPage = safeEntries[stepIndex];
  const nextPage = safeEntries[Math.min(safeEntries.length - 1, stepIndex + 1)];

  // Flip SFX offsets on each page transition
  const flipSfxFrames: number[] = [];
  if (enableSfx) {
    for (let i = 0; i < maxTransitions; i++) {
      flipSfxFrames.push(startFrame + i * framesPerFlip);
    }
  }

  const renderFace = (entry: CalendarEntry, shadowAlpha = 0) => (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#F8FAFC",
        borderRadius: 20,
        border: "3px solid #CBD5E1",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 18px 34px rgba(0,0,0,0.48)",
        position: "relative",
      }}
    >
      {/* Top Colored Month/Year Header */}
      <div
        style={{
          height: 82,
          backgroundColor: accentColor,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "center",
          paddingBottom: 10,
          borderBottom: "3px solid rgba(0,0,0,0.22)",
        }}
      >
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 34,
            letterSpacing: "3px",
            color: "#FFFFFF",
            textTransform: "uppercase",
          }}
        >
          {entry.topLabel}
        </span>
      </div>

      {/* Main Date/Year Value */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "8px 14px",
        }}
      >
        <span
          style={{
            fontFamily: `${antonFont}, Impact, sans-serif`,
            fontSize: entry.mainValue.length > 3 ? 88 : 112,
            lineHeight: 0.95,
            color: "#0F172A",
          }}
        >
          {entry.mainValue}
        </span>
        {entry.subLabel && (
          <span
            style={{
              marginTop: 8,
              fontFamily: bebasFont,
              fontSize: 26,
              letterSpacing: "2.5px",
              color: "#475569",
              textTransform: "uppercase",
            }}
          >
            {entry.subLabel}
          </span>
        )}
      </div>

      {/* Dynamic curl shade */}
      {shadowAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(15, 23, 42, ${shadowAlpha})`,
            pointerEvents: "none",
          }}
        />
      )}
    </div>
  );

  return (
    <>
      {flipSfxFrames.map((f, i) => (
        <WidgetSfx
          key={i}
          sfx="pageFlip"
          from={f}
          durationInFrames={Math.max(12, Math.round(fps * 0.35))}
          enabled={enableSfx}
          volume={sfxVolume}
        />
      ))}

      <div
        style={{
          position: "relative",
          width,
          height,
          perspective: "950px",
          transform: `scale(${interpolate(enter, [0, 1], [0.85, 1])})`,
          opacity: interpolate(Math.max(0, rel), [0, 5], [0, 1], {
            extrapolateRight: "clamp",
          }),
          ...style,
        }}
      >
        {/* Desk Calendar Back Stack Thickness */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: "translateY(10px)",
            backgroundColor: "#94A3B8",
            borderRadius: 20,
            boxShadow: "0 24px 48px rgba(0,0,0,0.7)",
          }}
        />

        {/* Revealed Underneath Page (Next Entry) */}
        <div style={{ position: "absolute", inset: 0 }}>
          {renderFace(isFlipping ? nextPage : currentPage, isFlipping ? (1 - flipProgress) * 0.25 : 0)}
        </div>

        {/* Turning Front Page */}
        {isFlipping && flipProgress < 0.99 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              transformOrigin: "top center",
              transform: `rotateX(${flipProgress * -155}deg)`,
              opacity: interpolate(flipProgress, [0.55, 0.95], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
              backfaceVisibility: "hidden",
              zIndex: 10,
            }}
          >
            {renderFace(currentPage, flipProgress * 0.45)}
          </div>
        )}

        {/* Top Metallic Twin Spiral Rings */}
        <div
          style={{
            position: "absolute",
            top: -14,
            left: 34,
            right: 34,
            display: "flex",
            justifyContent: "space-between",
            zIndex: 25,
            pointerEvents: "none",
          }}
        >
          {[0, 1, 2, 3].map((ring) => (
            <div
              key={ring}
              style={{
                width: 16,
                height: 36,
                borderRadius: 999,
                background: "linear-gradient(90deg, #64748B 0%, #F1F5F9 45%, #475569 100%)",
                border: "2px solid #1E293B",
                boxShadow: "0 4px 8px rgba(0,0,0,0.45)",
              }}
            />
          ))}
        </div>
      </div>
    </>
  );
};
