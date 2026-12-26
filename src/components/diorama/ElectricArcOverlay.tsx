import React from "react";
import { random, useCurrentFrame } from "remotion";

export interface ElectricArcOverlayProps {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  startFrame?: number;
  endFrame?: number;
  color?: string;
  coreColor?: string;
  segments?: number;
  /** Perpendicular jitter amplitude in pixels */
  jaggedness?: number;
  strokeWidth?: number;
  /** Number of secondary lightning forks */
  branches?: number;
  seedPrefix?: string;
  opacity?: number;
  zIndex?: number;
}

function buildJaggedPath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jaggedness: number,
  seed: string
): string {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  const pts: string[] = [`M ${x1.toFixed(1)} ${y1.toFixed(1)}`];
  for (let i = 1; i < segments; i++) {
    const t = i / segments;
    const envelope = Math.sin(t * Math.PI);
    const jitter = (random(`${seed}-${i}`) * 2 - 1) * jaggedness * envelope;
    const px = x1 + dx * t + nx * jitter;
    const py = y1 + dy * t + ny * jitter;
    pts.push(`L ${px.toFixed(1)} ${py.toFixed(1)}`);
  }
  pts.push(`L ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  return pts.join(" ");
}

/**
 * ElectricArcOverlay — Procedural multi-jagged SVG electric spark/arc emitter
 * strictly for energy/UI overlay effects (never physical props). Deterministic per frame.
 */
export const ElectricArcOverlay: React.FC<ElectricArcOverlayProps> = ({
  x1,
  y1,
  x2,
  y2,
  startFrame = 0,
  endFrame,
  color = "#4DE1FF",
  coreColor = "#FFFFFF",
  segments = 10,
  jaggedness = 26,
  strokeWidth = 5,
  branches = 2,
  seedPrefix = "arc",
  opacity = 1,
  zIndex = 46,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame) return null;
  if (endFrame !== undefined && frame > endFrame) return null;

  // Crisp 2-frame flicker rhythm feels electrical without unreadable strobing
  const bucket = Math.floor(frame);
  const flicker = 0.58 + random(`${seedPrefix}-fl-${bucket}`) * 0.42;
  const filterId = `arc-glow-${seedPrefix.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const mainPath = buildJaggedPath(
    x1,
    y1,
    x2,
    y2,
    Math.max(4, segments),
    jaggedness,
    `${seedPrefix}-main-${bucket}`
  );

  const forkPaths: string[] = [];
  for (let b = 0; b < branches; b++) {
    const t = 0.25 + random(`${seedPrefix}-bt-${bucket}-${b}`) * 0.5;
    const sx = x1 + (x2 - x1) * t;
    const sy = y1 + (y2 - y1) * t;
    const angle = Math.atan2(y2 - y1, x2 - x1) + (random(`${seedPrefix}-ba-${bucket}-${b}`) * 2 - 1) * 1.1;
    const dist = Math.hypot(x2 - x1, y2 - y1) * (0.22 + random(`${seedPrefix}-bd-${bucket}-${b}`) * 0.25);
    forkPaths.push(
      buildJaggedPath(
        sx,
        sy,
        sx + Math.cos(angle) * dist,
        sy + Math.sin(angle) * dist,
        5,
        jaggedness * 0.55,
        `${seedPrefix}-fork-${b}-${bucket}`
      )
    );
  }

  return (
    <svg
      width={1080}
      height={1920}
      viewBox="0 0 1080 1920"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: opacity * flicker,
        zIndex,
        overflow: "visible",
      }}
    >
      <defs>
        <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="7" result="blur1" />
          <feGaussianBlur stdDeviation="16" result="blur2" />
          <feMerge>
            <feMergeNode in="blur2" />
            <feMergeNode in="blur1" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter={`url(#${filterId})`}>
        {forkPaths.map((d, idx) => (
          <path
            key={`fork-${idx}`}
            d={d}
            fill="none"
            stroke={color}
            strokeWidth={Math.max(1.5, strokeWidth * 0.55)}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.75}
          />
        ))}
        <path
          d={mainPath}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth * 2.1}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.68}
        />
        <path
          d={mainPath}
          fill="none"
          stroke={coreColor}
          strokeWidth={Math.max(1.8, strokeWidth * 0.72)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={x1} cy={y1} r={strokeWidth * 2.2} fill={color} opacity={0.7} />
        <circle cx={x2} cy={y2} r={strokeWidth * 2.4} fill={coreColor} opacity={0.85} />
      </g>
    </svg>
  );
};
