import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

export type CameraDriftMode =
  | "push-in"
  | "pull-out"
  | "pan-left"
  | "pan-right"
  | "float";

export interface ShakeTrigger {
  frame: number;
  intensity?: number;
  durationFrames?: number;
}

export interface CameraRigProps {
  /** Continuous non-frozen motion pattern across the scene (default "push-in") */
  driftMode?: CameraDriftMode;
  /** Target zoom scale end (default 1.06) */
  driftScaleEnd?: number;
  /** Smoothly blurs background layer (0px -> 8px) when foreground widgets take focus */
  focusForeground?: boolean;
  /** Optional [startFrame, endFrame] window when foreground focus activates */
  focusWindow?: [number, number];
  /** Maximum rack-focus blur in px (default 8) */
  blurMaxPx?: number;
  /** Frames to ramp rack-focus blur (default 12) */
  blurRampFrames?: number;
  /** Trigger micro-shake at frame index or list of triggers */
  shakeAtFrame?: number | number[] | ShakeTrigger[];
  /** Micro-shake amplitude in px (default 3) */
  shakeMagnitude?: number;
  /** Background layer receiving continuous drift + rack-focus blur */
  children: React.ReactNode;
  /** Optional foreground slot receiving impact micro-shake while remaining razor-sharp */
  foreground?: React.ReactNode;
}

/**
 * Deterministic 3px decaying impact shake calculator usable by any widget or camera rig.
 */
export const getImpactShakeAt = (
  frame: number,
  triggerFrame: number,
  durationFrames = 10,
  magnitude = 3
): { x: number; y: number } => {
  const rel = frame - triggerFrame;
  if (rel < 0 || rel >= durationFrames) {
    return { x: 0, y: 0 };
  }
  const decay = (durationFrames - rel) / durationFrames;
  return {
    x: Math.sin(rel * 2.7) * magnitude * decay,
    y: Math.cos(rel * 3.3) * magnitude * decay,
  };
};

/**
 * Computes combined impact shake offsets across one or more trigger frames.
 */
export const getCombinedShake = (
  frame: number,
  shakeAtFrame?: number | number[] | ShakeTrigger[],
  defaultMagnitude = 3
): { x: number; y: number } => {
  if (shakeAtFrame === undefined) return { x: 0, y: 0 };

  const list: ShakeTrigger[] = Array.isArray(shakeAtFrame)
    ? shakeAtFrame.map((item) =>
        typeof item === "number" ? { frame: item, intensity: defaultMagnitude } : item
      )
    : [{ frame: shakeAtFrame, intensity: defaultMagnitude }];

  let totalX = 0;
  let totalY = 0;
  for (const trig of list) {
    const offset = getImpactShakeAt(
      frame,
      trig.frame,
      trig.durationFrames ?? 10,
      trig.intensity ?? defaultMagnitude
    );
    totalX += offset.x;
    totalY += offset.y;
  }
  return { x: totalX, y: totalY };
};

/**
 * 2.5D Documentary Camera Rig:
 * - Zero frozen frames via smooth continuous drift (scale 1.0 -> 1.06 or pan)
 * - Rack-focus blur (0px -> 8px) on background when foreground cards take focus
 * - Triggerable 3px impact micro-shake for stamp slams & sudden reveals
 */
export const CameraRig: React.FC<CameraRigProps> = ({
  driftMode = "push-in",
  driftScaleEnd = 1.06,
  focusForeground = false,
  focusWindow,
  blurMaxPx = 8,
  blurRampFrames = 12,
  shakeAtFrame,
  shakeMagnitude = 3,
  children,
  foreground,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Continuous drift transform (overscanned to avoid black edge leaks)
  let scale = 1.02;
  let panX = 0;
  let panY = 0;

  switch (driftMode) {
    case "push-in":
      scale = interpolate(progress, [0, 1], [1.0, driftScaleEnd]);
      break;
    case "pull-out":
      scale = interpolate(progress, [0, 1], [driftScaleEnd, 1.0]);
      break;
    case "pan-left":
      scale = 1.05;
      panX = interpolate(progress, [0, 1], [18, -18]);
      break;
    case "pan-right":
      scale = 1.05;
      panX = interpolate(progress, [0, 1], [-18, 18]);
      break;
    case "float":
      scale = interpolate(progress, [0, 1], [1.015, driftScaleEnd - 0.005]);
      panX = Math.sin(frame * 0.025) * 9;
      panY = Math.cos(frame * 0.02) * 7;
      break;
  }

  // Smooth Rack-Focus Blur calculation (0px -> blurMaxPx)
  let blurFactor = 0;
  if (focusWindow) {
    const [wStart, wEnd] = focusWindow;
    const ramp = Math.max(2, blurRampFrames);
    if (frame >= wStart && frame <= wEnd) {
      const rampIn = interpolate(frame, [wStart, wStart + ramp], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const rampOut = interpolate(
        frame,
        [Math.max(wStart, wEnd - ramp), Math.max(wStart + 1, wEnd)],
        [1, 0],
        {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }
      );
      blurFactor = Math.min(rampIn, rampOut);
    }
  } else if (focusForeground) {
    blurFactor = interpolate(frame, [0, Math.max(2, blurRampFrames)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  const currentBlurPx = blurFactor * blurMaxPx;
  const shake = getCombinedShake(frame, shakeAtFrame, shakeMagnitude);

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        translate: `${shake.x}px ${shake.y}px`,
      }}
    >
      {/* Background Scene Layer: Continuous Drift + Rack-Focus Blur */}
      <div
        style={{
          position: "absolute",
          inset: -24,
          transform: `translate3d(${panX}px, ${panY}px, 0) scale(${scale})`,
          transformOrigin: "center center",
          filter: currentBlurPx > 0.05 ? `blur(${currentBlurPx.toFixed(2)}px)` : "none",
        }}
      >
        {children}
      </div>

      {/* Rack-focus depth dim so foreground cards separate crisply */}
      {blurFactor > 0.02 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(5, 8, 15, ${(blurFactor * 0.28).toFixed(3)})`,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Razor-Sharp Foreground Layer */}
      {foreground && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 20,
          }}
        >
          {foreground}
        </div>
      )}
    </div>
  );
};
