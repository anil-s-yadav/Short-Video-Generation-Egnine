import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export interface FlowArrowTrackProps {
  /** Any valid SVG Bezier path string (`M ... C ...` or `M ... Q ...`) */
  d: string;
  color?: string;
  glowColor?: string;
  strokeWidth?: number;
  /** Number of glowing pulses looping across the path length */
  particleCount?: number;
  /** Loops per second across the entire path */
  speed?: number;
  startFrame?: number;
  endFrame?: number;
  showBasePath?: boolean;
  reverse?: boolean;
  opacity?: number;
  /** Optional unique ID seed when rendering multiple tracks in one shot */
  idSeed?: string;
  /** Optional manual directional arrow markers (x, y, angleDeg) placed over key bends */
  arrowMarkers?: Array<{ x: number; y: number; angleDeg: number; scale?: number }>;
  zIndex?: number;
}

/**
 * FlowArrowTrack — Animated glowing directional particles flowing smoothly along any
 * SVG Bezier path (`d`) using deterministic `pathLength={100}` stroke offsets.
 * Ideal for current loops, blood flow, gas flow, or airflow X-rays.
 */
export const FlowArrowTrack: React.FC<FlowArrowTrackProps> = ({
  d,
  color = "#38BDF8",
  glowColor,
  strokeWidth = 7,
  particleCount = 6,
  speed = 0.55,
  startFrame = 0,
  endFrame,
  showBasePath = true,
  reverse = false,
  opacity = 1,
  idSeed = "flow",
  arrowMarkers = [],
  zIndex = 44,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < startFrame) return null;
  if (endFrame !== undefined && frame > endFrame) return null;

  const rel = frame - startFrame;
  const fadeIn = interpolate(rel, [0, 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut =
    endFrame !== undefined
      ? interpolate(frame, [Math.max(startFrame, endFrame - 8), endFrame], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const cycle = ((rel / Math.max(1, fps)) * speed) % 1;
  const spacing = 100 / Math.max(1, particleCount);
  const dashLen = Math.max(3, spacing * 0.42);
  const gapLen = Math.max(2, spacing - dashLen);
  const offset = (reverse ? 1 : -1) * cycle * 100;
  const dotDashLen = 0.6;
  const dotGapLen = Math.max(1, spacing - dotDashLen);
  const safeId = idSeed.replace(/[^a-zA-Z0-9_-]/g, "");
  const effectiveGlow = glowColor ?? color;

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: opacity * fadeIn * fadeOut,
        zIndex,
        overflow: "visible",
      }}
    >
      <defs>
        <filter id={`flow-glow-${safeId}`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {showBasePath && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 0.72}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.26}
        />
      )}

      {/* Glowing directional dashes */}
      <path
        d={d}
        pathLength={100}
        fill="none"
        stroke={effectiveGlow}
        strokeWidth={strokeWidth * 1.15}
        strokeLinecap="round"
        strokeDasharray={`${dashLen.toFixed(2)} ${gapLen.toFixed(2)}`}
        strokeDashoffset={offset.toFixed(2)}
        filter={`url(#flow-glow-${safeId})`}
        opacity={0.92}
      />

      {/* Crisp bright leading pulse beads */}
      <path
        d={d}
        pathLength={100}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth={strokeWidth * 0.85}
        strokeLinecap="round"
        strokeDasharray={`${dotDashLen.toFixed(2)} ${dotGapLen.toFixed(2)}`}
        strokeDashoffset={(offset - dashLen * 0.45).toFixed(2)}
        opacity={0.9}
      />

      {/* Optional explicit chevron markers oriented along key bends */}
      {arrowMarkers.map((m, idx) => {
        const pulse = 0.85 + 0.15 * Math.sin(rel * 0.25 + idx * 1.1);
        const sc = (m.scale ?? 1) * pulse;
        return (
          <g
            key={idx}
            transform={`translate(${m.x}, ${m.y}) rotate(${m.angleDeg}) scale(${sc.toFixed(3)})`}
            filter={`url(#flow-glow-${safeId})`}
          >
            <path
              d="M-12 -10 L10 0 L-12 10 L-6 0 Z"
              fill="#FFFFFF"
              stroke={effectiveGlow}
              strokeWidth={2}
            />
          </g>
        );
      })}
    </svg>
  );
};
