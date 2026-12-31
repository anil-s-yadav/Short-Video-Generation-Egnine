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
  const dur = Math.max(3, durationFrames);
  const rel = frame - atFrame;
  if (rel < 0 || rel > dur) return null;

  const peakAt = Math.min(2, dur - 1);
  const opacity = interpolate(rel, [0, peakAt, dur], [0, peakOpacity, 0], {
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
 * Enforces >=12% right-edge clearance and safe-zone defaults for mobile Shorts.
 */
export const WordPunch: React.FC<WordPunchProps> = ({
  text,
  color = "#FFFFFF",
  fontSize = 68,
  enterFrame = 0,
  exitFrame,
  top = "64%",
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
        left: 60,
        right: 136,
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

export interface HudBadgeProps {
  text: string;
  top?: string | number;
  enterFrame?: number;
  exitFrame?: number;
  fontSize?: number;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  style?: React.CSSProperties;
}

/**
 * Crisp high-contrast mobile-safe HUD callout pill (e.g. `DON'T RUN ❌`, `11,000 VOLTS`).
 */
export const HudBadge: React.FC<HudBadgeProps> = ({
  text,
  top = "22%",
  enterFrame = 0,
  exitFrame,
  fontSize = 52,
  backgroundColor = "rgba(220, 38, 38, 0.94)",
  borderColor = "rgba(254, 202, 202, 0.92)",
  textColor = "#FFFFFF",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - enterFrame;
  if (rel < 0) return null;
  if (exitFrame !== undefined && frame > exitFrame + 6) return null;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 13, stiffness: 260, mass: 0.65 },
  });

  const exitOp =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 6], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 60,
        right: 136,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
        transform: `scale(${interpolate(pop, [0, 1], [0.8, 1]).toFixed(4)})`,
        opacity: Math.min(interpolate(rel, [0, 4], [0, 1], { extrapolateRight: "clamp" }), exitOp),
        ...style,
      }}
    >
      <div
        style={{
          backgroundColor,
          border: `3px solid ${borderColor}`,
          borderRadius: 16,
          padding: "10px 28px",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.7)",
        }}
      >
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize,
            letterSpacing: "0.8px",
            textTransform: "uppercase",
            color: textColor,
            textShadow: "0 3px 10px rgba(0, 0, 0, 0.65)",
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

export interface CounterPunchProps {
  from?: number;
  to: number;
  enterFrame?: number;
  rollFrames?: number;
  exitFrame?: number;
  prefix?: string;
  suffix?: string;
  color?: string;
  fontSize?: number;
  top?: string | number;
  style?: React.CSSProperties;
}

/**
 * Rapid kinetic counter (`0 -> 11,000 V`, `0 -> 200x`) with impact bump on lock.
 */
export const CounterPunch: React.FC<CounterPunchProps> = ({
  from = 0,
  to,
  enterFrame = 0,
  rollFrames = 24,
  exitFrame,
  prefix = "",
  suffix = "",
  color = "#FFAE00",
  fontSize = 78,
  top = "64%",
  style,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - enterFrame;
  if (rel < 0) return null;
  if (exitFrame !== undefined && frame > exitFrame + 8) return null;

  const progress = interpolate(rel, [0, Math.max(1, rollFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const val = Math.round(from + (to - from) * progress).toLocaleString("en-US");
  const bump =
    rel >= rollFrames && rel < rollFrames + 10
      ? interpolate(rel, [rollFrames, rollFrames + 4, rollFrames + 10], [1.14, 1.0, 1.0], {
          extrapolateRight: "clamp",
        })
      : 1;
  const exitOp =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 8], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <WordPunch
      text={`${prefix}${val}${suffix}`}
      color={color}
      fontSize={fontSize}
      enterFrame={enterFrame}
      exitFrame={exitFrame}
      top={top}
      style={{
        transform: `scale(${bump.toFixed(4)})`,
        opacity: exitOp,
        ...style,
      }}
    />
  );
};

export interface GlitchSplitProps {
  atFrame: number;
  durationFrames?: number;
  offsetPx?: number;
  children: React.ReactNode;
}

/**
 * Crisp 3-6 frame chromatic cyan/crimson micro-glitch wrapper for shock or reveal beats.
 */
export const GlitchSplit: React.FC<GlitchSplitProps> = ({
  atFrame,
  durationFrames = 5,
  offsetPx = 10,
  children,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - atFrame;
  const active = rel >= 0 && rel < durationFrames;

  if (!active) return <>{children}</>;

  const sign = rel % 2 === 0 ? 1 : -1;
  const dx = sign * offsetPx * (1 - rel / Math.max(1, durationFrames));

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translateX(${dx.toFixed(1)}px)`,
          filter: "drop-shadow(-4px 0 0 rgba(34,211,238,0.65)) drop-shadow(4px 0 0 rgba(255,59,48,0.65))",
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface ContactShadowProps {
  top?: number;
  left?: number | string;
  xOffsetPx?: number;
  width?: number;
  height?: number;
  opacity?: number;
  blurPx?: number;
}

/**
 * Grounded soft elliptical floor contact shadow so floor cutouts blend onto surfaces without neon halos.
 */
export const ContactShadow: React.FC<ContactShadowProps> = ({
  top = 1380,
  left = "50%",
  xOffsetPx = 0,
  width = 380,
  height = 54,
  opacity = 0.55,
  blurPx = 12,
}) => (
  <div
    style={{
      position: "absolute",
      top,
      left,
      width,
      height,
      borderRadius: "50%",
      backgroundColor: `rgba(0, 0, 0, ${opacity})`,
      filter: `blur(${blurPx}px)`,
      transform: `translateX(calc(-50% + ${xOffsetPx}px))`,
      pointerEvents: "none",
      zIndex: 25,
    }}
  />
);

export interface ArcPointerProps {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  enterFrame?: number;
  drawFrames?: number;
  exitFrame?: number;
  color?: string;
  strokeWidth?: number;
}

/**
 * Animated curved SVG callout arrow pointing toward focal hazards or anatomical details.
 */
export const ArcPointer: React.FC<ArcPointerProps> = ({
  x1,
  y1,
  cx,
  cy,
  x2,
  y2,
  enterFrame = 0,
  drawFrames = 14,
  exitFrame,
  color = "#FFAE00",
  strokeWidth = 7,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - enterFrame;
  if (rel < 0) return null;
  if (exitFrame !== undefined && frame > exitFrame + 6) return null;

  const progress = interpolate(rel, [0, Math.max(1, drawFrames)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const opacity =
    exitFrame !== undefined
      ? interpolate(frame, [exitFrame, exitFrame + 6], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  const markerId = `arc-arrow-${Math.round(x1)}-${Math.round(y2)}`;
  const approxLen = 900;

  return (
    <svg
      width="1080"
      height="1920"
      viewBox="0 0 1080 1920"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 54, opacity }}
    >
      <defs>
        <marker id={markerId} markerWidth="8" markerHeight="8" refX="5" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill={color} />
        </marker>
      </defs>
      <path
        d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${approxLen}`}
        strokeDashoffset={approxLen * (1 - progress)}
        markerEnd={`url(#${markerId})`}
        style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.85))" }}
      />
    </svg>
  );
};
