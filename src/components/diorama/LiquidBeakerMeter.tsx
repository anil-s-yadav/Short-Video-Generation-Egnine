import React from "react";
import { interpolateColors, random, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../paper/fonts";

export interface LiquidLevelKeyframe {
  frame: number;
  value: number;
}

export interface LiquidColorStop {
  level: number;
  color: string;
}

export interface LiquidBeakerMeterProps {
  /** Normalized fill level (0..1) or animated keyframes */
  level: number | LiquidLevelKeyframe[];
  /** Smooth color stops mapped to normalized level (e.g. acid red -> green -> red) */
  colorStops?: LiquidColorStop[];
  /** Fixed color override when `colorStops` omitted */
  color?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  borderRadius?: number;
  /** Optional readouts displayed cleanly beside/inside the meter */
  label?: string;
  unitText?: string;
  bubbleCount?: number;
  waveSpeed?: number;
  waveAmplitude?: number;
  /** Hide outer glass bezel when masking directly over a 2K PNG beaker cutout */
  maskOnly?: boolean;
  seed?: string;
  zIndex?: number;
}

const DEFAULT_STOPS: LiquidColorStop[] = [
  { level: 0, color: "#EF4444" },
  { level: 0.5, color: "#22C55E" },
  { level: 1, color: "#EF4444" },
];

function evaluateLevel(level: LiquidBeakerMeterProps["level"], frame: number): number {
  if (typeof level === "number") return Math.max(0, Math.min(1, level));
  if (level.length === 0) return 0.5;
  const sorted = [...level].sort((a, b) => a.frame - b.frame);
  if (frame <= sorted[0].frame) return Math.max(0, Math.min(1, sorted[0].value));
  if (frame >= sorted[sorted.length - 1].frame) {
    return Math.max(0, Math.min(1, sorted[sorted.length - 1].value));
  }
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (frame >= a.frame && frame <= b.frame) {
      const t = (frame - a.frame) / Math.max(1, b.frame - a.frame);
      return Math.max(0, Math.min(1, a.value + (b.value - a.value) * t));
    }
  }
  return 0.5;
}

/**
 * LiquidBeakerMeter — Translucent animated liquid level mask / gauge UI overlay
 * with sinusoidal surface wave, deterministic rising bubbles, and smooth color ramps.
 */
export const LiquidBeakerMeter: React.FC<LiquidBeakerMeterProps> = ({
  level,
  colorStops = DEFAULT_STOPS,
  color,
  x = 540,
  y = 940,
  width = 210,
  height = 420,
  borderRadius = 26,
  label,
  unitText,
  bubbleCount = 12,
  waveSpeed = 2.6,
  waveAmplitude = 9,
  maskOnly = false,
  seed = "liquid",
  zIndex = 36,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const curLevel = evaluateLevel(level, frame);
  const sortedStops = [...colorStops].sort((a, b) => a.level - b.level);
  const liquidColor =
    color ??
    (sortedStops.length >= 2
      ? interpolateColors(
          curLevel,
          sortedStops.map((s) => s.level),
          sortedStops.map((s) => s.color)
        )
      : sortedStops[0]?.color ?? "#22C55E");

  const surfaceY = height * (1 - curLevel);
  const steps = 16;
  const pts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const px = (width * i) / steps;
    const py =
      surfaceY +
      Math.sin((i / steps) * Math.PI * 2 + t * waveSpeed) * waveAmplitude +
      Math.cos((i / steps) * Math.PI * 3 - t * waveSpeed * 0.7) * (waveAmplitude * 0.35);
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
  }
  const wavePath = `M 0,${height} L 0,${pts[0].split(",")[1]} L ${pts.join(" L ")} L ${width},${height} Z`;
  const clipId = `liq-clip-${seed.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        transform: "translate(-50%, -50%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        pointerEvents: "none",
        zIndex,
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          borderRadius,
          overflow: "hidden",
          border: maskOnly ? "none" : "4px solid rgba(255, 255, 255, 0.42)",
          backgroundColor: maskOnly ? "transparent" : "rgba(10, 16, 22, 0.34)",
          boxShadow: maskOnly
            ? "none"
            : "0 20px 44px rgba(0,0,0,0.48), inset 0 0 24px rgba(255,255,255,0.14)",
        }}
      >
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
          <defs>
            <clipPath id={clipId}>
              <path d={wavePath} />
            </clipPath>
          </defs>

          <path d={wavePath} fill={liquidColor} opacity={0.86} />
          <path
            d={`M ${pts.join(" L ")}`}
            fill="none"
            stroke="rgba(255, 255, 255, 0.55)"
            strokeWidth={4}
            strokeLinecap="round"
          />

          <g clipPath={`url(#${clipId})`}>
            {Array.from({ length: bubbleCount }).map((_, i) => {
              const bx = 18 + random(`${seed}-bx-${i}`) * (width - 36);
              const r = 3.5 + random(`${seed}-br-${i}`) * 7.5;
              const speedFactor = 0.25 + random(`${seed}-bs-${i}`) * 0.45;
              const progress = (t * speedFactor + random(`${seed}-bo-${i}`)) % 1;
              const by = height - progress * Math.max(20, height - surfaceY);
              return (
                <circle
                  key={i}
                  cx={bx + Math.sin(t * 3 + i) * 5}
                  cy={by}
                  r={r}
                  fill="rgba(255, 255, 255, 0.36)"
                  stroke="rgba(255, 255, 255, 0.55)"
                  strokeWidth={1.2}
                />
              );
            })}
          </g>

          {!maskOnly &&
            [0.25, 0.5, 0.75].map((tick) => (
              <line
                key={tick}
                x1={width - 28}
                x2={width - 10}
                y1={height * tick}
                y2={height * tick}
                stroke="rgba(255,255,255,0.45)"
                strokeWidth={2.5}
                strokeLinecap="round"
              />
            ))}
        </svg>

        {!maskOnly && (
          <div
            style={{
              position: "absolute",
              left: 16,
              top: 16,
              bottom: 16,
              width: 14,
              borderRadius: 999,
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(255,255,255,0.08) 100%)",
            }}
          />
        )}

        {unitText && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: `${montserratFont}, sans-serif`,
              fontWeight: 900,
              fontSize: 44,
              color: "#FFFFFF",
              textShadow: "0 4px 12px rgba(0, 0, 0, 0.85)",
            }}
          >
            {unitText}
          </div>
        )}
      </div>

      {label && (
        <div
          style={{
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 26,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            textShadow: "0 4px 14px rgba(0,0,0,0.8)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};
