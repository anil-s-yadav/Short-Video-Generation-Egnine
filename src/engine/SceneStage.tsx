import React from "react";
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { bebasFont } from "../components/paper/fonts";
import { CameraDriftMode, CameraRig, ShakeTrigger } from "./CameraRig";
import { LightingPreset, LightingRig } from "./LightingRig";

export type StageMode = "room" | "surface" | "macro";
export type BeatTransitionType = "dissolve" | "dim" | "slide-left" | "slide-up" | "none";

export interface ParallaxLayerItem {
  content: React.ReactNode;
  /** Depth multiplier: 0 = static, 1 = normal background, >1 = foreground parallax speed */
  depth: number;
  style?: React.CSSProperties;
}

export interface SceneStageProps {
  /** 3 swappable 2.5D stage modes per beat */
  mode: StageMode;
  /** Photo/video backdrop for room or blurred surface background */
  backdropSrc?: string;
  /** Optional paired target photo/video for Day/Night crossfade */
  endBackdropSrc?: string;
  /** Normalized progress 0..1 or frame window [start, end] for Day/Night crossfade */
  crossfadeProgress?: number;
  crossfadeFrames?: [number, number];
  /** Programmatic lighting grade preset */
  lightingPreset?: LightingPreset;
  lightingIntensity?: number;

  /** Camera motion & rack-focus props */
  driftMode?: CameraDriftMode;
  driftScaleEnd?: number;
  focusForeground?: boolean;
  focusWindow?: [number, number];
  blurMaxPx?: number;
  shakeAtFrame?: number | number[] | ShakeTrigger[];
  shakeMagnitude?: number;

  /** Surface mode props: topic-matched bottom surface & grounded hero cutout */
  surfaceGradient?: string;
  surfaceBorderColor?: string;
  surfaceHeightPx?: number;
  heroCutoutSrc?: string;
  heroCutoutNode?: React.ReactNode;
  heroScale?: number;
  heroBottomPx?: number;
  contactShadowScale?: number;
  contactShadowOpacity?: number;

  /** Macro mode props */
  macroGradient?: string;
  macroGridColor?: string;
  macroParticles?: boolean;

  /** Optional 2.5D parallax layers */
  parallaxLayers?: ParallaxLayerItem[];

  /** Clean 8-10 frame transitions between beats (no cheesy 3D spins) */
  transitionIn?: { type: BeatTransitionType; frames?: number };
  transitionOut?: { type: BeatTransitionType; frames?: number };

  /** Optional subtle translucent scene label badge near lower-third (e.g. ILLUSTRATIVE STORY) */
  lowerLabel?: string;

  /** Foreground UI, TopTitle, ForegroundSlide, widgets */
  children?: React.ReactNode;
}

const resolveSrc = (src: string): string => {
  const trimmed = src.trim();
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith("/")) {
    return trimmed;
  }
  return staticFile(trimmed);
};

// Deterministic ambient particles for macro mode
const MACRO_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: ((i * 197) % 92) + 4,
  y: ((i * 313) % 86) + 7,
  size: 4 + (i % 4) * 3,
  speed: 0.35 + (i % 5) * 0.18,
  alpha: 0.16 + (i % 3) * 0.1,
}));

/**
 * Modular 2.5D Documentary Stage:
 * Zero hardcoded wooden tables or crumpled paper.
 * Swaps cleanly per beat between:
 *  - `room`: Full-bleed environment photo/video + optional parallax layers
 *  - `surface`: Topic-matched blurred backdrop (blur(10px)) + bottom perspective surface + grounded hero PNG + elliptical contact shadow
 *  - `macro`: Dark studio gradient / macro texture space for SVG data, particles, waveforms, magnifiers, and maps
 */
export const SceneStage: React.FC<SceneStageProps> = ({
  mode,
  backdropSrc,
  endBackdropSrc,
  crossfadeProgress,
  crossfadeFrames,
  lightingPreset = "neutral",
  lightingIntensity = 1,
  driftMode = "push-in",
  driftScaleEnd = 1.06,
  focusForeground = false,
  focusWindow,
  blurMaxPx,
  shakeAtFrame,
  shakeMagnitude = 3,
  surfaceGradient = "linear-gradient(180deg, #1E293B 0%, #0F172A 45%, #070B14 100%)",
  surfaceBorderColor = "rgba(255, 255, 255, 0.16)",
  surfaceHeightPx = 560,
  heroCutoutSrc,
  heroCutoutNode,
  heroScale = 1,
  heroBottomPx = 330,
  contactShadowScale = 1,
  contactShadowOpacity = 0.68,
  macroGradient = "radial-gradient(circle at 50% 42%, #18233A 0%, #0B111E 58%, #05070D 100%)",
  macroGridColor = "rgba(56, 189, 248, 0.08)",
  macroParticles = true,
  parallaxLayers = [],
  transitionIn,
  transitionOut,
  lowerLabel,
  children,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Clean 8-10 frame transition envelopes
  let opacity = 1;
  let transX = 0;
  let transY = 0;
  let dimOverlay = 0;

  if (transitionIn && transitionIn.type !== "none") {
    const fCount = Math.max(1, transitionIn.frames ?? 9);
    const p = interpolate(frame, [0, fCount], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    if (transitionIn.type === "dissolve") opacity *= p;
    if (transitionIn.type === "dim") dimOverlay = Math.max(dimOverlay, 1 - p);
    if (transitionIn.type === "slide-left") transX += (1 - p) * 1080;
    if (transitionIn.type === "slide-up") transY += (1 - p) * 1920;
  }

  if (transitionOut && transitionOut.type !== "none") {
    const fCount = Math.max(1, transitionOut.frames ?? 9);
    const safeTotal = Math.max(1, durationInFrames);
    const startOut = Math.max(0, safeTotal - fCount);
    const p = interpolate(frame, [startOut, Math.max(startOut + 1, safeTotal)], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    if (transitionOut.type === "dissolve") opacity *= 1 - p;
    if (transitionOut.type === "dim") dimOverlay = Math.max(dimOverlay, p);
    if (transitionOut.type === "slide-left") transX -= p * 1080;
    if (transitionOut.type === "slide-up") transY -= p * 1920;
  }

  const parallaxProgress = interpolate(
    frame,
    [0, Math.max(1, durationInFrames - 1)],
    [-1, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  // Render environment layer according to selected mode
  const renderBackgroundStage = () => {
    if (mode === "room") {
      return (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#06080F" }}>
          <LightingRig
            startImage={backdropSrc}
            endImage={endBackdropSrc}
            crossfadeProgress={crossfadeProgress}
            crossfadeFrames={crossfadeFrames}
            preset={lightingPreset}
            intensity={lightingIntensity}
          />
          {parallaxLayers.map((layer, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate3d(${parallaxProgress * layer.depth * 24}px, 0, 0)`,
                pointerEvents: "none",
                ...layer.style,
              }}
            >
              {layer.content}
            </div>
          ))}
        </div>
      );
    }

    if (mode === "surface") {
      return (
        <div style={{ position: "absolute", inset: 0, backgroundColor: "#090C14" }}>
          {/* Topic-matched blurred backdrop (blur(10px)) */}
          <div
            style={{
              position: "absolute",
              inset: -20,
              filter: "blur(10px)",
              transform: "scale(1.06)",
            }}
          >
            <LightingRig
              startImage={backdropSrc}
              endImage={endBackdropSrc}
              crossfadeProgress={crossfadeProgress}
              crossfadeFrames={crossfadeFrames}
              preset={lightingPreset}
              intensity={lightingIntensity}
            >
              {!backdropSrc && (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    background:
                      "radial-gradient(circle at 50% 35%, #1E293B 0%, #090D16 70%, #04060A 100%)",
                  }}
                />
              )}
            </LightingRig>
          </div>

          {/* Matching bottom perspective surface */}
          <div
            style={{
              position: "absolute",
              left: -40,
              right: -40,
              bottom: -20,
              height: surfaceHeightPx,
              background: surfaceGradient,
              borderTop: `2px solid ${surfaceBorderColor}`,
              boxShadow: "inset 0 24px 55px rgba(255,255,255,0.06), 0 -20px 60px rgba(0,0,0,0.65)",
            }}
          />

          {/* Auto-generated soft dark elliptical contact shadow + Grounded hero PNG/node */}
          {(heroCutoutSrc || heroCutoutNode) && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: heroBottomPx,
                transform: `translateX(-50%) scale(${heroScale})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              {/* Grounded elliptical contact shadow */}
              <div
                style={{
                  position: "absolute",
                  bottom: -28,
                  left: "50%",
                  width: Math.round(460 * contactShadowScale),
                  height: Math.round(86 * contactShadowScale),
                  transform: "translateX(-50%)",
                  background: `radial-gradient(ellipse at center, rgba(0,0,0,${contactShadowOpacity}) 0%, rgba(0,0,0,${
                    contactShadowOpacity * 0.42
                  }) 52%, transparent 76%)`,
                  pointerEvents: "none",
                }}
              />
              {heroCutoutSrc ? (
                <Img
                  src={resolveSrc(heroCutoutSrc)}
                  style={{
                    maxWidth: 740,
                    maxHeight: 820,
                    objectFit: "contain",
                    position: "relative",
                    filter: "drop-shadow(0 18px 34px rgba(0,0,0,0.55))",
                  }}
                />
              ) : (
                <div style={{ position: "relative" }}>{heroCutoutNode}</div>
              )}
            </div>
          )}

          {parallaxLayers.map((layer, idx) => (
            <div
              key={idx}
              style={{
                position: "absolute",
                inset: 0,
                transform: `translate3d(${parallaxProgress * layer.depth * 22}px, 0, 0)`,
                pointerEvents: "none",
                ...layer.style,
              }}
            >
              {layer.content}
            </div>
          ))}
        </div>
      );
    }

    // `macro` mode: Dark studio gradient / macro texture space for SVG data, particles, waveforms, magnifiers, maps
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: macroGradient,
        }}
      >
        <LightingRig
          startImage={backdropSrc}
          preset={lightingPreset}
          intensity={backdropSrc ? lightingIntensity : 0.45 * lightingIntensity}
        >
          {/* Crisp coordinate micro-grid */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: `linear-gradient(to right, ${macroGridColor} 1px, transparent 1px), linear-gradient(to bottom, ${macroGridColor} 1px, transparent 1px)`,
              backgroundSize: "64px 64px",
            }}
          />
        </LightingRig>

        {/* Ambient floating particles */}
        {macroParticles &&
          MACRO_PARTICLES.map((p) => {
            const floatY = Math.sin(frame * 0.03 * p.speed + p.id) * 18;
            const floatX = Math.cos(frame * 0.024 * p.speed + p.id * 1.7) * 12;
            return (
              <div
                key={p.id}
                style={{
                  position: "absolute",
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  width: p.size,
                  height: p.size,
                  borderRadius: "50%",
                  backgroundColor: "rgba(148, 163, 184, 0.7)",
                  opacity: p.alpha,
                  transform: `translate3d(${floatX}px, ${floatY}px, 0)`,
                  pointerEvents: "none",
                }}
              />
            );
          })}
      </div>
    );
  };

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        overflow: "hidden",
        opacity,
        transform:
          transX !== 0 || transY !== 0
            ? `translate3d(${transX}px, ${transY}px, 0)`
            : undefined,
      }}
    >
      <CameraRig
        driftMode={driftMode}
        driftScaleEnd={driftScaleEnd}
        focusForeground={focusForeground}
        focusWindow={focusWindow}
        blurMaxPx={blurMaxPx}
        shakeAtFrame={shakeAtFrame}
        shakeMagnitude={shakeMagnitude}
        foreground={
          <>
            {/* Top & bottom subtle cinema gradient guards for readability */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: 300,
                background:
                  "linear-gradient(to bottom, rgba(4,6,12,0.72) 0%, rgba(4,6,12,0.22) 60%, transparent 100%)",
                pointerEvents: "none",
              }}
            />

            {children}

            {/* Optional subtle translucent lower-third scene label strictly above bottom 25% */}
            {lowerLabel && (
              <div
                style={{
                  position: "absolute",
                  bottom: "26.5%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  padding: "7px 20px",
                  borderRadius: 999,
                  backgroundColor: "rgba(15, 23, 42, 0.56)",
                  border: "1px solid rgba(255, 255, 255, 0.16)",
                  backdropFilter: "blur(8px)",
                  pointerEvents: "none",
                  zIndex: 45,
                }}
              >
                <span
                  style={{
                    fontFamily: bebasFont,
                    fontSize: 24,
                    letterSpacing: "3px",
                    color: "rgba(255, 255, 255, 0.84)",
                    textTransform: "uppercase",
                  }}
                >
                  {lowerLabel}
                </span>
              </div>
            )}
          </>
        }
      >
        {renderBackgroundStage()}
      </CameraRig>

      {/* Dim transition overlay when transition type is "dim" */}
      {dimOverlay > 0.005 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#04060A",
            opacity: dimOverlay,
            pointerEvents: "none",
            zIndex: 99,
          }}
        />
      )}
    </div>
  );
};
