import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { useDioramaCamera } from "./DioramaStage";

export type PropShadowMode = "contact" | "soft" | "deep" | "none";
export type PropEntranceMode = "none" | "springPop" | "rise" | "drop";

export interface PropLayerProps {
  /** Public-relative path (e.g. "my-video/prop_01_switch.png") or full URL/data URI */
  src: string;
  /** Optional pixel-locked alternate state PNG (Layer C before/after pair) */
  altSrc?: string;
  /** Transition progress from `src` (0) to `altSrc` (1) */
  swapProgress?: number;
  /** Smooth crossfade or instantaneous mechanical snap */
  swapMode?: "crossfade" | "snap";
  /** Center X position in 1080px canvas */
  x: number;
  /** Center Y position in 1920px canvas */
  y: number;
  /** Rendered width in pixels (maintains natural aspect ratio when height omitted) */
  width: number;
  /** Optional explicit height in pixels */
  height?: number;
  /** Additional scale multiplier */
  scale?: number;
  /** Rotation in degrees around `pivot` */
  rotate?: number;
  /** CSS transformOrigin for hinge/elbow realism (e.g. "20% 85%") */
  pivot?: string;
  /** 2.5D parallax multiplier relative to DioramaStage camera drift (0=locked, 1=hero, 1.5=foreground) */
  depth?: number;
  /** Grounded shadow preset matching top-left soft studio light */
  shadow?: PropShadowMode;
  /** Physical spring entrance animation */
  entrance?: PropEntranceMode;
  /** Delay before entrance starts (frames) */
  delayFrames?: number;
  /** Base opacity (0..1) */
  opacity?: number;
  /** Horizontal mirror */
  flipX?: boolean;
  /** Layer z-index */
  zIndex?: number;
  style?: React.CSSProperties;
}

const SHADOW_FILTERS: Record<PropShadowMode, string> = {
  none: "none",
  contact: "drop-shadow(6px 14px 12px rgba(0, 0, 0, 0.42)) drop-shadow(2px 4px 3px rgba(0, 0, 0, 0.34))",
  soft: "drop-shadow(14px 24px 28px rgba(0, 0, 0, 0.36))",
  deep: "drop-shadow(18px 34px 40px rgba(0, 0, 0, 0.62)) drop-shadow(4px 8px 10px rgba(0, 0, 0, 0.45))",
};

const resolveSrc = (s: string): string =>
  /^(https?:|data:|blob:)/i.test(s) ? s : staticFile(s);

/**
 * PropLayer — Grounded 2K photorealistic PNG layer with optional Layer C state-swap,
 * hinge pivot control, spring entrances, contact shadows, and 2.5D parallax depth.
 */
export const PropLayer: React.FC<PropLayerProps> = ({
  src,
  altSrc,
  swapProgress = 0,
  swapMode = "crossfade",
  x,
  y,
  width,
  height,
  scale = 1,
  rotate = 0,
  pivot = "center center",
  depth = 1,
  shadow = "contact",
  entrance = "none",
  delayFrames = 0,
  opacity = 1,
  flipX = false,
  zIndex = 20,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const camera = useDioramaCamera();

  const relFrame = frame - delayFrames;
  if (entrance !== "none" && relFrame < 0) {
    return null;
  }

  let entScale = 1;
  let entY = 0;
  let entOpacity = 1;

  if (entrance !== "none") {
    const sp = spring({
      frame: Math.max(0, relFrame),
      fps,
      config:
        entrance === "springPop"
          ? { damping: 14, stiffness: 190, mass: 0.7 }
          : { damping: 16, stiffness: 145, mass: 0.8 },
    });
    if (entrance === "springPop") {
      entScale = interpolate(sp, [0, 1], [0.76, 1]);
      entOpacity = interpolate(relFrame, [0, 4], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (entrance === "rise") {
      entY = interpolate(sp, [0, 1], [120, 0]);
      entOpacity = interpolate(relFrame, [0, 5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    } else if (entrance === "drop") {
      entY = interpolate(sp, [0, 1], [-140, 0]);
      entOpacity = interpolate(relFrame, [0, 5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
  }

  const parallaxFactor = (depth - 1) * 0.65;
  const pxOffsetX = camera.panX * parallaxFactor;
  const pxOffsetY = camera.panY * parallaxFactor;

  const clampedSwap = Math.max(0, Math.min(1, swapProgress));
  const altAlpha =
    swapMode === "snap" ? (clampedSwap >= 0.5 ? 1 : 0) : clampedSwap;
  const baseAlpha = swapMode === "snap" ? 1 - altAlpha : altSrc ? 1 - altAlpha * 0.99 : 1;

  const finalScaleX = (flipX ? -1 : 1) * scale * entScale;
  const finalScaleY = scale * entScale;

  const imgStyle: React.CSSProperties = {
    display: "block",
    width: "100%",
    height: height !== undefined ? "100%" : "auto",
    objectFit: "contain",
    userSelect: "none",
    pointerEvents: "none",
  };

  return (
    <div
      style={{
        position: "absolute",
        left: x + pxOffsetX,
        top: y + pxOffsetY + entY,
        width,
        height,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${finalScaleX.toFixed(4)}, ${finalScaleY.toFixed(4)})`,
        transformOrigin: pivot,
        filter: SHADOW_FILTERS[shadow],
        opacity: opacity * entOpacity,
        zIndex,
        pointerEvents: "none",
        ...style,
      }}
    >
      <Img
        src={resolveSrc(src)}
        style={{
          ...imgStyle,
          opacity: baseAlpha,
        }}
      />
      {altSrc && altAlpha > 0.001 && (
        <Img
          src={resolveSrc(altSrc)}
          style={{
            ...imgStyle,
            position: "absolute",
            inset: 0,
            opacity: altAlpha,
          }}
        />
      )}
    </div>
  );
};
