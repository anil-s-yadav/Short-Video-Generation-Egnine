import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { WidgetSfx } from "./audio/sfxMap";

export type SlideOrigin =
  | "bottom"
  | "bottom-left"
  | "bottom-right"
  | "left"
  | "right";

export interface ForegroundSlideProps {
  /** Entry edge/corner */
  from?: SlideOrigin;
  /** Delay frame relative to current Sequence (default 0) */
  delayFrames?: number;
  /** Optional exit frame where prop swaps out smoothly over 9 frames */
  exitFrame?: number;
  /** Travel distance in pixels (default 520) */
  distance?: number;
  /** Slight settling tilt in degrees (default 0) */
  rotateDeg?: number;
  /** Subtle idle vertical float amplitude after settling (default 5px, zero frozen frames) */
  idleFloatPx?: number;
  /** Play soft-whoosh.mp3 on entry (default true) */
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

const getOriginOffsets = (origin: SlideOrigin, distance: number) => {
  switch (origin) {
    case "bottom-left":
      return { x: -distance * 0.85, y: distance };
    case "bottom-right":
      return { x: distance * 0.85, y: distance };
    case "left":
      return { x: -distance * 1.1, y: 0 };
    case "right":
      return { x: distance * 1.1, y: 0 };
    case "bottom":
    default:
      return { x: 0, y: distance };
  }
};

/**
 * Slides secondary characters, documents, or props from stage edges
 * with crisp Remotion spring physics ({ damping: 13, stiffness: 190, mass: 0.8 }),
 * realistic drop shadows, and soft-whoosh physical foley.
 */
export const ForegroundSlide: React.FC<ForegroundSlideProps> = ({
  from = "bottom",
  delayFrames = 0,
  exitFrame,
  distance = 520,
  rotateDeg = 0,
  idleFloatPx = 5,
  enableSfx = true,
  sfxVolume,
  style,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const enterSpring = spring({
    frame: rel,
    fps,
    config: { damping: 13, stiffness: 190, mass: 0.8 },
  });

  const origin = getOriginOffsets(from, distance);
  let tx = interpolate(enterSpring, [0, 1], [origin.x, 0]);
  let ty = interpolate(enterSpring, [0, 1], [origin.y, 0]);
  let opacity = interpolate(rel, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Clean 9-frame prop slide-swap exit if exitFrame is set
  if (typeof exitFrame === "number" && frame >= exitFrame) {
    const exitP = interpolate(frame, [exitFrame, exitFrame + 9], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    tx += origin.x * 0.7 * exitP;
    ty += origin.y * 0.7 * exitP;
    opacity *= 1 - exitP;
  }

  // Subtle idle breath so props never freeze completely
  const settled = Math.min(1, enterSpring);
  const idleY = Math.sin(rel * 0.045) * idleFloatPx * settled;
  const idleRot = Math.cos(rel * 0.035) * 0.65 * settled;

  if (opacity <= 0.01) return null;

  return (
    <>
      <WidgetSfx
        sfx="softWhoosh"
        from={delayFrames}
        enabled={enableSfx}
        volume={sfxVolume}
      />
      <div
        style={{
          position: "relative",
          transform: `translate3d(${tx}px, ${ty + idleY}px, 0) rotate(${rotateDeg + idleRot}deg)`,
          opacity,
          filter:
            "drop-shadow(0 22px 34px rgba(0, 0, 0, 0.65)) drop-shadow(0 6px 12px rgba(0, 0, 0, 0.45))",
          ...style,
        }}
      >
        {children}
      </div>
    </>
  );
};
