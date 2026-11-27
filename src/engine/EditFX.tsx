import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../components/paper/fonts";

export interface ZoomKeyframe {
  frame: number;
  scale: number;
  x?: number;
  y?: number;
  rotateDeg?: number;
}

export interface PunchZoomProps {
  keyframes: ZoomKeyframe[];
  transformOrigin?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Keyframed Camera Punch Zoom & Pan:
 * Replaces static bordered card layouts with dynamic human-editor zoom ramps,
 * focal push-ins, and rhythm pulses synced to voiceover beats.
 */
export const PunchZoom: React.FC<PunchZoomProps> = ({
  keyframes,
  transformOrigin = "center center",
  style,
  children,
}) => {
  const frame = useCurrentFrame();

  if (keyframes.length === 0) {
    return <div style={{ width: "100%", height: "100%", ...style }}>{children}</div>;
  }
  if (keyframes.length === 1) {
    const kf = keyframes[0];
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          transform: `translate3d(${kf.x ?? 0}px, ${kf.y ?? 0}px, 0) scale(${kf.scale}) rotate(${kf.rotateDeg ?? 0}deg)`,
          transformOrigin,
          ...style,
        }}
      >
        {children}
      </div>
    );
  }

  const frames = keyframes.map((k) => k.frame);
  const scales = keyframes.map((k) => k.scale);
  const xs = keyframes.map((k) => k.x ?? 0);
  const ys = keyframes.map((k) => k.y ?? 0);
  const rots = keyframes.map((k) => k.rotateDeg ?? 0);

  const scale = interpolate(frame, frames, scales, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const x = interpolate(frame, frames, xs, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const y = interpolate(frame, frames, ys, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
  const rot = interpolate(frame, frames, rots, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
        transformOrigin,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface WhipCutProps {
  /** Frame when the shot enters (default 0) */
  enterFrame?: number;
  /** Optional frame when the shot exits cleanly */
  exitFrame?: number;
  /** Slide/whip direction */
  direction?: "left" | "right" | "up" | "down" | "zoom";
  /** Whip transition duration in frames (default 10) */
  durationFrames?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

/**
 * Fast Whip-Pan / Zoom-Through Shot Wrapper:
 * Gives scene beats snappy, cinematic editing transitions without heavy card chrome.
 */
export const WhipCut: React.FC<WhipCutProps> = ({
  enterFrame = 0,
  exitFrame,
  direction = "left",
  durationFrames = 10,
  style,
  children,
}) => {
  const frame = useCurrentFrame();

  if (frame < enterFrame) return null;
  if (exitFrame !== undefined && frame > exitFrame + durationFrames) return null;

  const enterT = interpolate(
    frame,
    [enterFrame, enterFrame + durationFrames],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }
  );

  const exitT =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + durationFrames], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.cubic),
        })
      : 0;

  let tx = 0;
  let ty = 0;
  let sc = 1;
  if (direction === "left") {
    tx = (1 - enterT) * 1080 - exitT * 1080;
  } else if (direction === "right") {
    tx = -(1 - enterT) * 1080 + exitT * 1080;
  } else if (direction === "up") {
    ty = (1 - enterT) * 1920 - exitT * 1920;
  } else if (direction === "down") {
    ty = -(1 - enterT) * 1920 + exitT * 1920;
  } else if (direction === "zoom") {
    sc = interpolate(enterT, [0, 1], [1.28, 1]) * interpolate(exitT, [0, 1], [1, 0.84]);
  }

  const opacity =
    interpolate(enterT, [0, 0.45], [0, 1], { extrapolateRight: "clamp" }) *
    interpolate(exitT, [0.55, 1], [1, 0], { extrapolateLeft: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${sc.toFixed(4)})`,
        opacity,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export interface ImpactFlashProps {
  /** Frame when flash strikes */
  atFrame: number;
  durationFrames?: number;
  color?: string;
  peakOpacity?: number;
}

/**
 * Brief optical flash / beat impact overlay synced to SFX hits or twist reveals.
 */
export const ImpactFlash: React.FC<ImpactFlashProps> = ({
  atFrame,
  durationFrames = 14,
  color = "#FFFFFF",
  peakOpacity = 0.55,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - atFrame;
  if (rel < 0 || rel > durationFrames) return null;

  const opacity = interpolate(rel, [0, 2, durationFrames], [0, peakOpacity, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: color,
        opacity,
        pointerEvents: "none",
        zIndex: 80,
      }}
    />
  );
};

export interface FocalSpotlightProps {
  centerX?: string;
  centerY?: string;
  innerRadiusPct?: number;
  edgeOpacity?: number;
  tintColor?: string;
}

/**
 * Clean radial edge darken/spotlight to separate a raw hero cutout or video
 * without wrapping it inside dark rectangles or bordered UI cards.
 */
export const FocalSpotlight: React.FC<FocalSpotlightProps> = ({
  centerX = "50%",
  centerY = "48%",
  innerRadiusPct = 28,
  edgeOpacity = 0.82,
  tintColor = "4, 7, 14",
}) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: `radial-gradient(circle at ${centerX} ${centerY}, rgba(${tintColor}, 0) ${innerRadiusPct}%, rgba(${tintColor}, ${edgeOpacity}) 84%)`,
      pointerEvents: "none",
    }}
  />
);

export interface WordPunchProps {
  /** Strictly 1-3 words max (NO full sentences!) */
  text: string;
  color?: string;
  fontSize?: number;
  enterFrame?: number;
  exitFrame?: number;
  top?: string | number;
  style?: React.CSSProperties;
}

/**
 * Ultra-Clean Minimal Visual Anchor (`1-3` words max, ZERO pill boxes, ZERO paragraphs).
 * Replaces dense explanation cards so viewers never get overwhelmed reading.
 */
export const WordPunch: React.FC<WordPunchProps> = ({
  text,
  color = "#FFFFFF",
  fontSize = 68,
  enterFrame = 0,
  exitFrame,
  top = "70%",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - enterFrame;
  if (rel < 0) return null;
  if (exitFrame !== undefined && frame > exitFrame + 8) return null;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 13, stiffness: 240, mass: 0.7 },
  });

  const exitOp =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 8], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 48,
        right: 48,
        textAlign: "center",
        fontFamily: montserratFont,
        fontWeight: 900,
        fontSize,
        lineHeight: 1.0,
        letterSpacing: "1px",
        textTransform: "uppercase",
        color,
        WebkitTextStroke: "13px #050608",
        paintOrder: "stroke fill",
        filter: `drop-shadow(0 10px 22px rgba(0, 0, 0, 0.92)) drop-shadow(0 0 26px ${color}44)`,
        transform: `scale(${interpolate(pop, [0, 1], [1.24, 1]).toFixed(4)})`,
        opacity: Math.min(interpolate(rel, [0, 4], [0, 1], { extrapolateRight: "clamp" }), exitOp),
        pointerEvents: "none",
        zIndex: 55,
        ...style,
      }}
    >
      {text}
    </div>
  );
};
