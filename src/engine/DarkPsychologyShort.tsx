import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { GlitchSplit, ImpactFlash } from "./EditFX";
import { SceneStage } from "./SceneStage";
import { BgmKey, getBgmSrc } from "./audio/bgmMap";

const { fontFamily: devanagariFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

const { fontFamily: uiDisplayFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const PSYCH_HINDI_FONT = `${devanagariFont}, ${uiDisplayFont}, sans-serif`;
export const PSYCH_UI_FONT = `${uiDisplayFont}, ${devanagariFont}, sans-serif`;

export interface DarkCaptionWord {
  word: string;
  cleanWord?: string;
  startSec?: number;
  endSec?: number;
  startFrame: number;
  endFrame: number;
  highlightColor?: string | null;
}

export interface DarkCaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startFrame: number;
  endFrame: number;
  words: DarkCaptionWord[];
}

export interface DarkSfxCue {
  file: string;
  from?: number;
  durationInFrames?: number;
  volume?: number;
}

export interface DarkPunchCutSpec {
  atFrame: number;
  scale?: number;
  originX?: string;
  originY?: string;
  shakeFrames?: number;
  shakePx?: number;
  flashColor?: string;
}

export type DarkOverlayItem =
  | {
      type: "pill";
      atFrame: number;
      durationFrames?: number;
      topPct?: number;
      topPercent?: number;
      title: string;
      subtitle?: string;
      borderColor?: string;
      titleColor?: string;
      subtitleColor?: string;
    }
  | {
      type: "flash-text";
      atFrame: number;
      durationFrames?: number;
      topPct?: number;
      topPercent?: number;
      text: string;
      color?: string;
      fontSize?: number;
    }
  | {
      type: "split-labels";
      atFrame: number;
      durationFrames?: number;
      topPct?: number;
      topPercent?: number;
      secondOffsetFrames?: number;
      fadeSecondTo?: number;
      leftText: string;
      rightText: string;
      leftColor?: string;
      rightColor?: string;
    }
  | {
      type: "stamp";
      atFrame: number;
      durationFrames?: number;
      topPct?: number;
      topPercent?: number;
      text: string;
      color?: string;
      rotateDeg?: number;
    }
  | {
      type: "share-arrow";
      atFrame: number;
      label?: string;
    }
  | {
      type: "chat-bubbles";
      atFrame: number;
      bubbles: { text: string; delayFrames: number; seen?: boolean }[];
    }
  | {
      type: "strike-icons";
      atFrame: number;
      icons: { icon: string; label: string; delayFrames: number }[];
    };

export interface DarkSceneSpec {
  id: number;
  name: string;
  clip: string;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
  baseScale?: number;
  originX?: string;
  originY?: string;
  sfx?: DarkSfxCue[];
  punchCut?: DarkPunchCutSpec;
  punchSteps?: DarkPunchCutSpec[];
  zoomRange?: {
    fromScale: number;
    toScale: number;
    startFrame?: number;
    durationFrames?: number;
    easing?: "out" | "inOut" | "linear";
  };
  glitchAtFrames?: number[];
  flicker?: { fromFrame?: number; toFrame?: number; intensity?: number };
  peakGlowEndFrames?: number;
  overlays?: DarkOverlayItem[];
}

export interface DarkBgmSwitchSpec {
  fromFrame: number;
  durationFrames: number;
  bgmKey: BgmKey;
  volume?: number;
  startFrom?: number;
}

export interface DarkTimelineSpec {
  slug?: string;
  fps: number;
  audioFile: string;
  totalFrames: number;
  vignetteOpacity?: number;
  safeZone?: { left?: number; right?: number };
  bgmSwitches?: DarkBgmSwitchSpec[];
  scenes: DarkSceneSpec[];
  captions: DarkCaptionChunk[];
}

const SceneAudioCues: React.FC<{ sfx?: DarkSfxCue[]; sceneDuration: number }> = ({ sfx, sceneDuration }) => {
  if (!sfx || sfx.length === 0) return null;
  return (
    <>
      {sfx.map((cue, idx) => {
        const from = Math.max(0, Math.round(cue.from ?? 0));
        const maxDur = Math.max(1, sceneDuration - from);
        const dur = cue.durationInFrames ? Math.min(maxDur, cue.durationInFrames) : maxDur;
        const src = cue.file.includes("/") ? cue.file : `sfx/${cue.file}`;
        return (
          <Sequence key={`${src}-${from}-${idx}`} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(src)} volume={cue.volume ?? 0.20} />
          </Sequence>
        );
      })}
    </>
  );
};

const OverlayLayer: React.FC<{
  overlays?: DarkOverlayItem[];
  leftPx?: number;
  rightPx?: number;
}> = ({ overlays, leftPx = 140, rightPx = 140 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (!overlays || overlays.length === 0) return null;

  return (
    <>
      {overlays.map((ov, idx) => {
        if (frame < ov.atFrame) return null;
        const rel = frame - ov.atFrame;
        const dur = "durationFrames" in ov ? ov.durationFrames : undefined;
        if (dur !== undefined && rel >= dur) return null;
        const exitOpacity =
          dur !== undefined
            ? interpolate(rel, [Math.max(0, dur - 8), dur], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : 1;

        if (ov.type === "pill") {
          const pop = spring({ frame: rel, fps, config: { damping: 13, stiffness: 320, mass: 0.5 } });
          const sc = interpolate(pop, [0, 1], [0.82, 1.0]);
          const border = ov.borderColor ?? "#FFD700";
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: `${ov.topPct ?? ov.topPercent ?? 18.5}%`,
                left: leftPx,
                right: rightPx,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
                zIndex: 70,
                opacity: exitOpacity,
                transform: `scale(${sc.toFixed(4)})`,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  padding: "12px 26px",
                  borderRadius: 18,
                  backgroundColor: "rgba(10, 12, 18, 0.90)",
                  border: `2.5px solid ${border}`,
                  boxShadow: `0 10px 28px rgba(0, 0, 0, 0.82), 0 0 22px ${border}55`,
                }}
              >
                <span
                  style={{
                    fontFamily: PSYCH_UI_FONT,
                    fontWeight: 900,
                    fontSize: 30,
                    letterSpacing: "0.08em",
                    color: ov.titleColor ?? "#FFFFFF",
                    textAlign: "center",
                  }}
                >
                  {ov.title}
                </span>
                {ov.subtitle && (
                  <span
                    style={{
                      fontFamily: PSYCH_UI_FONT,
                      fontWeight: 900,
                      fontSize: 22,
                      letterSpacing: "0.14em",
                      color: ov.subtitleColor ?? border,
                    }}
                  >
                    {ov.subtitle}
                  </span>
                )}
              </div>
            </div>
          );
        }

        if (ov.type === "flash-text") {
          const pop = spring({ frame: rel, fps, config: { damping: 12, stiffness: 380, mass: 0.45 } });
          const sc = interpolate(pop, [0, 1], [0.8, 1.04]);
          const col = ov.color ?? "#FF2A2A";
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: `${ov.topPct ?? ov.topPercent ?? 19.0}%`,
                left: leftPx,
                right: rightPx,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
                zIndex: 73,
                opacity: exitOpacity,
                transform: `scale(${sc.toFixed(4)})`,
              }}
            >
              <span
                style={{
                  fontFamily: PSYCH_HINDI_FONT,
                  fontWeight: 900,
                  fontSize: ov.fontSize ?? 52,
                  color: col,
                  WebkitTextStroke: "8px #05070B",
                  paintOrder: "stroke fill",
                  textShadow: `0 8px 24px rgba(0,0,0,0.95), 0 0 22px ${col}88`,
                  whiteSpace: "nowrap",
                }}
              >
                {ov.text}
              </span>
            </div>
          );
        }

        if (ov.type === "split-labels") {
          const leftColor = ov.leftColor ?? "#FF2A2A";
          const rightColor = ov.rightColor ?? "#FFD700";
          const offset = ov.secondOffsetFrames ?? 6;
          const showRight = rel >= offset;
          const popL = spring({ frame: rel, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } });
          const popR = showRight
            ? spring({ frame: rel - offset, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } })
            : 0;
          const rightDim =
            showRight && ov.fadeSecondTo !== undefined
              ? interpolate(rel - offset, [18, 54], [1, ov.fadeSecondTo], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                })
              : 1;
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: `${ov.topPct ?? ov.topPercent ?? 18.5}%`,
                left: leftPx,
                right: rightPx,
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                zIndex: 70,
                opacity: exitOpacity,
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  padding: "12px 22px",
                  borderRadius: 16,
                  backgroundColor: "rgba(14, 10, 14, 0.92)",
                  border: `2.5px solid ${leftColor}`,
                  boxShadow: `0 10px 26px rgba(0, 0, 0, 0.85), 0 0 20px ${leftColor}55`,
                  transform: `scale(${interpolate(popL, [0, 1], [0.78, 1.0]).toFixed(4)})`,
                }}
              >
                <span style={{ fontFamily: PSYCH_HINDI_FONT, fontWeight: 900, fontSize: 36, color: leftColor, whiteSpace: "nowrap" }}>
                  {ov.leftText}
                </span>
              </div>
              {showRight && (
                <div
                  style={{
                    padding: "12px 22px",
                    borderRadius: 16,
                    backgroundColor: "rgba(14, 12, 8, 0.92)",
                    border: `2.5px solid ${rightColor}`,
                    boxShadow: `0 10px 26px rgba(0, 0, 0, 0.85), 0 0 20px ${rightColor}55`,
                    opacity: rightDim,
                    transform: `scale(${interpolate(popR, [0, 1], [0.78, 1.0]).toFixed(4)})`,
                  }}
                >
                  <span style={{ fontFamily: PSYCH_HINDI_FONT, fontWeight: 900, fontSize: 36, color: rightColor, whiteSpace: "nowrap" }}>
                    {ov.rightText}
                  </span>
                </div>
              )}
            </div>
          );
        }

        if (ov.type === "stamp") {
          const color = ov.color ?? "#FF2A2A";
          const hasDevanagari = /[\u0900-\u097F]/.test(ov.text);
          const slam = spring({ frame: rel, fps, config: { damping: 11, stiffness: 360, mass: 0.45 } });
          const sc = interpolate(slam, [0, 1], [1.65, 1.0]);
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: `${ov.topPct ?? ov.topPercent ?? 18.8}%`,
                left: leftPx,
                right: rightPx,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
                zIndex: 74,
                opacity: exitOpacity,
                transform: `rotate(${ov.rotateDeg ?? -7}deg) scale(${sc.toFixed(4)})`,
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  padding: "14px 36px",
                  borderRadius: 16,
                  backgroundColor: "rgba(18, 6, 8, 0.92)",
                  border: `4.5px solid ${color}`,
                  boxShadow: `0 12px 34px rgba(0, 0, 0, 0.88), 0 0 32px ${color}66`,
                }}
              >
                <span
                  style={{
                    fontFamily: hasDevanagari ? PSYCH_HINDI_FONT : PSYCH_UI_FONT,
                    fontWeight: 900,
                    fontSize: hasDevanagari ? 48 : 52,
                    letterSpacing: hasDevanagari ? "0.04em" : "0.08em",
                    color,
                    whiteSpace: "nowrap",
                  }}
                >
                  {ov.text}
                </span>
              </div>
            </div>
          );
        }

        if (ov.type === "share-arrow") {
          const pop = spring({ frame: rel, fps, config: { damping: 14, stiffness: 280, mass: 0.6 } });
          const pulse = 1 + 0.08 * Math.sin((rel / fps) * 14);
          const nudge = 7 * Math.sin((rel / fps) * 14);
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                right: 195,
                top: "58%",
                transform: `translate(${nudge.toFixed(2)}px, -50%) scale(${(pop * pulse).toFixed(4)})`,
                opacity: pop,
                display: "flex",
                alignItems: "center",
                gap: 12,
                pointerEvents: "none",
                zIndex: 72,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                <div
                  style={{
                    width: 90,
                    height: 90,
                    borderRadius: 999,
                    backgroundColor: "rgba(10, 12, 18, 0.86)",
                    border: "2.5px solid rgba(255, 255, 255, 0.94)",
                    boxShadow: "0 10px 26px rgba(0, 0, 0, 0.85), 0 0 24px rgba(255, 255, 255, 0.32)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M15 5L21 11L15 17V13C9.5 13 5.5 14.8 3 19C4.1 13.4 7.7 9 15 9V5Z"
                      fill="#FFFFFF"
                      stroke="#FFFFFF"
                      strokeWidth="1.2"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div style={{ padding: "4px 12px", borderRadius: 999, backgroundColor: "rgba(10,12,18,0.90)", border: "1.5px solid rgba(255,255,255,0.65)" }}>
                  <span style={{ fontFamily: PSYCH_UI_FONT, fontWeight: 900, fontSize: 20, letterSpacing: "0.08em", color: "#FFFFFF" }}>
                    {ov.label ?? "SHARE"}
                  </span>
                </div>
              </div>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.9))" }}>
                <path
                  d="M5 12H19M13 6L19 12L13 18"
                  stroke="#FFFFFF"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          );
        }

        if (ov.type === "chat-bubbles") {
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: "19%",
                left: 140,
                right: 140,
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                gap: 10,
                pointerEvents: "none",
                zIndex: 70,
              }}
            >
              {ov.bubbles.map((b, bi) => {
                if (rel < b.delayFrames) return null;
                const bp = spring({ frame: rel - b.delayFrames, fps, config: { damping: 14, stiffness: 320, mass: 0.45 } });
                return (
                  <div
                    key={bi}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 10,
                      padding: "10px 18px",
                      borderRadius: 16,
                      backgroundColor: "rgba(18, 22, 32, 0.92)",
                      border: b.seen ? "2px solid #FF2A2A" : "1.5px solid rgba(255,255,255,0.22)",
                      transform: `scale(${interpolate(bp, [0, 1], [0.85, 1.0]).toFixed(4)})`,
                    }}
                  >
                    <span style={{ fontFamily: PSYCH_UI_FONT, fontWeight: 800, fontSize: 28, color: "#FFFFFF" }}>{b.text}</span>
                    {b.seen && <span style={{ fontFamily: PSYCH_UI_FONT, fontWeight: 900, fontSize: 22, color: "#FF2A2A" }}>Seen</span>}
                  </div>
                );
              })}
            </div>
          );
        }

        if (ov.type === "strike-icons") {
          return (
            <div
              key={idx}
              style={{
                position: "absolute",
                top: "19%",
                left: 140,
                right: 140,
                display: "flex",
                justifyContent: "center",
                gap: 20,
                pointerEvents: "none",
                zIndex: 70,
              }}
            >
              {ov.icons.map((ic, ii) => {
                if (rel < ic.delayFrames) return null;
                return (
                  <div
                    key={ii}
                    style={{
                      position: "relative",
                      padding: "12px 18px",
                      borderRadius: 16,
                      backgroundColor: "rgba(12, 14, 20, 0.90)",
                      border: "2px solid #FFD700",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: 30 }}>{ic.icon}</span>
                    <span style={{ fontFamily: PSYCH_UI_FONT, fontWeight: 800, fontSize: 24, color: "#FFFFFF", textDecoration: "line-through", textDecorationColor: "#FFD700", textDecorationThickness: "4px" }}>
                      {ic.label}
                    </span>
                  </div>
                );
              })}
            </div>
          );
        }

        return null;
      })}
    </>
  );
};

export const DarkPsychologyScene: React.FC<{
  scene: DarkSceneSpec;
  overlayOnly?: boolean;
  leftPx?: number;
  rightPx?: number;
}> = ({ scene, overlayOnly = false, leftPx = 140, rightPx = 140 }) => {
  const frame = useCurrentFrame();
  const steps: DarkPunchCutSpec[] =
    scene.punchSteps && scene.punchSteps.length > 0
      ? scene.punchSteps
      : scene.punchCut
      ? [scene.punchCut]
      : [];
  const activeStep = [...steps].reverse().find((s) => frame >= s.atFrame) ?? null;
  let videoScale = activeStep ? activeStep.scale ?? 1.10 : scene.baseScale ?? 1.0;
  if (scene.zoomRange) {
    const zStart = scene.zoomRange.startFrame ?? 0;
    const zDur = Math.max(1, scene.zoomRange.durationFrames ?? scene.durationFrames - zStart);
    const easeFn =
      scene.zoomRange.easing === "linear"
        ? Easing.linear
        : scene.zoomRange.easing === "inOut"
        ? Easing.inOut(Easing.cubic)
        : Easing.out(Easing.cubic);
    videoScale = interpolate(
      frame,
      [zStart, zStart + zDur],
      [scene.zoomRange.fromScale, scene.zoomRange.toScale],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: easeFn }
    );
  }

  let shakeX = 0;
  let shakeY = 0;
  const shakeSource = [...steps].find(
    (s) => s.shakeFrames && s.shakeFrames > 0 && frame >= s.atFrame && frame < s.atFrame + s.shakeFrames
  );
  if (shakeSource) {
    const px = shakeSource.shakePx ?? 10;
    const step = frame - shakeSource.atFrame;
    const seq = [
      [px, -Math.round(px * 0.75)],
      [-px, px],
      [Math.round(px * 0.75), -Math.round(px * 0.8)],
    ];
    const pair = seq[step % seq.length];
    shakeX = pair[0];
    shakeY = pair[1];
  }

  const isStillImage = Boolean(scene.clip && /\.(png|jpe?g|webp)$/i.test(scene.clip));
  let flickerOpacity = 0;
  if (scene.flicker) {
    const fStart = scene.flicker.fromFrame ?? 0;
    const fEnd = scene.flicker.toFrame ?? scene.durationFrames;
    if (frame >= fStart && frame <= fEnd) {
      const intensity = scene.flicker.intensity ?? 0.1;
      const pulse = 0.5 + 0.5 * Math.sin(frame * 1.45 + Math.cos(frame * 0.55) * 1.3);
      flickerOpacity = intensity * pulse;
    }
  }

  const peakGlow =
    scene.peakGlowEndFrames && scene.peakGlowEndFrames > 0
      ? interpolate(
          frame,
          [Math.max(0, scene.durationFrames - scene.peakGlowEndFrames), scene.durationFrames - 1],
          [0, 0.24],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        )
      : 0;

  let videoEl: React.ReactNode = overlayOnly || !scene.clip ? null : (
    <AbsoluteFill
      style={{
        transform: `translate(${shakeX}px, ${shakeY}px) scale(${videoScale})`,
        transformOrigin: `${activeStep?.originX ?? scene.originX ?? "center"} ${activeStep?.originY ?? scene.originY ?? "38%"}`,
      }}
    >
      {isStillImage ? (
        <Img
          src={staticFile(scene.clip)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      ) : (
        <OffthreadVideo
          src={staticFile(scene.clip)}
          muted
          toneMapped={false}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      )}
    </AbsoluteFill>
  );

  if (videoEl && scene.glitchAtFrames && scene.glitchAtFrames.length > 0) {
    for (const gf of scene.glitchAtFrames) {
      videoEl = (
        <GlitchSplit atFrame={gf} durationFrames={4} offsetPx={7}>
          {videoEl}
        </GlitchSplit>
      );
    }
  }

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      {!overlayOnly && <SceneAudioCues sfx={scene.sfx} sceneDuration={scene.durationFrames} />}
      {videoEl}
      {flickerOpacity > 0.005 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#040508",
            opacity: flickerOpacity,
            pointerEvents: "none",
            zIndex: 55,
          }}
        />
      )}
      {peakGlow > 0.005 && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 34%, rgba(255, 42, 42, 0.35) 0%, rgba(255, 215, 0, 0.16) 45%, transparent 78%)",
            opacity: peakGlow,
            pointerEvents: "none",
            zIndex: 56,
          }}
        />
      )}
      {steps
        .filter((s) => Boolean(s.flashColor))
        .map((s, fi) => (
          <ImpactFlash key={fi} atFrame={s.atFrame} durationFrames={4} color={s.flashColor!} peakOpacity={0.22} />
        ))}
      <OverlayLayer overlays={scene.overlays} leftPx={leftPx} rightPx={rightPx} />
    </SceneStage>
  );
};

export const KineticHindiCaptions: React.FC<{
  captions: DarkCaptionChunk[];
  leftPx?: number;
  rightPx?: number;
}> = ({ captions, leftPx = 140, rightPx = 140 }) => {
  const frame = useCurrentFrame();
  const active = [...captions].reverse().find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const rel = frame - active.startFrame;
  const popScale =
    frame === 0
      ? 1
      : interpolate(rel, [0, 2], [0.92, 1.0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.cubic),
        });

  return (
    <div
      style={{
        position: "absolute",
        top: "66%",
        left: leftPx,
        right: rightPx,
        transform: `translateY(-50%) scale(${popScale.toFixed(4)})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "6px 18px",
        paddingTop: 18,
        paddingBottom: 18,
        overflow: "visible",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
        const color = w.highlightColor ? w.highlightColor : isCurrent ? "#FFFFFF" : "rgba(255, 255, 255, 0.92)";
        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: PSYCH_HINDI_FONT,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1.35,
              color,
              transform: `scale(${isCurrent ? 1.08 : 1.0})`,
              WebkitTextStroke: "8px #05070B",
              paintOrder: "stroke fill",
              textShadow: w.highlightColor
                ? `0 6px 18px rgba(0,0,0,0.95), 0 0 20px ${w.highlightColor}66`
                : "0 6px 18px rgba(0,0,0,0.95)",
              paddingTop: 4,
              paddingBottom: 4,
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};

/**
 * Universal JSON-driven High-Retention Shorts Composition.
 * Reuses one hardened Remotion pipeline across episodes while preserving hard cuts,
 * multi-part isolated scene caching, kinetic Hindi captions, 2D HUD overlays, and 0ms loops.
 */
export const DarkPsychologyShort: React.FC<{
  timeline: DarkTimelineSpec;
  overlayOnly?: boolean;
  customAudio?: React.ReactNode;
}> = ({ timeline, overlayOnly = false, customAudio }) => {
  const vig = timeline.vignetteOpacity ?? 0.24;
  const leftPx = timeline.safeZone?.left ?? 140;
  const rightPx = timeline.safeZone?.right ?? 140;

  return (
    <AbsoluteFill style={{ backgroundColor: overlayOnly ? "transparent" : "#040508", overflow: "hidden" }}>
      {!overlayOnly &&
        (customAudio ?? (
          <>
            <Audio src={staticFile(timeline.audioFile)} volume={1.0} />
            {(timeline.bgmSwitches ?? []).map((bgm, idx) => (
              <Sequence key={`bgm-${idx}`} from={bgm.fromFrame} durationInFrames={bgm.durationFrames} layout="none">
                <Audio src={getBgmSrc(bgm.bgmKey)} startFrom={bgm.startFrom ?? 0} loop volume={bgm.volume ?? 0.26} />
              </Sequence>
            ))}
          </>
        ))}

      {timeline.scenes.map((scene) => (
        <Sequence
          key={scene.id}
          from={scene.startFrame}
          durationInFrames={scene.durationFrames}
          premountFor={8}
        >
          <DarkPsychologyScene scene={scene} overlayOnly={overlayOnly} leftPx={leftPx} rightPx={rightPx} />
        </Sequence>
      ))}

      <AbsoluteFill
        style={{
          background: `radial-gradient(circle at 50% 44%, rgba(0, 0, 0, 0) 48%, rgba(4, 5, 8, ${vig.toFixed(2)}) 76%, rgba(4, 5, 8, ${(vig * 2).toFixed(2)}) 100%)`,
          pointerEvents: "none",
          zIndex: 60,
        }}
      />

      <KineticHindiCaptions captions={timeline.captions} leftPx={leftPx} rightPx={rightPx} />
    </AbsoluteFill>
  );
};
