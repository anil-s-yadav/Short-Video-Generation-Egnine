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

const { fontFamily: hindiFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

const { fontFamily: uiFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const STORYBOOK_HINDI_FONT = `${hindiFont}, ${uiFont}, sans-serif`;
export const STORYBOOK_UI_FONT = `${uiFont}, ${hindiFont}, sans-serif`;

export interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
  highlightColor?: string | null;
}

export interface CaptionChunk {
  id: number;
  sceneId: number;
  text: string;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

export interface SceneSfxSpec {
  file: string;
  from: number;
  durationInFrames?: number;
  volume: number;
}

export type SceneMotion = "video" | "zoom-in" | "zoom-out" | "pan";
export type SceneTransition = "none" | "dissolve" | "hard";

export interface PillSpec {
  text: string;
  atFrame: number; // local frame inside scene
  variant: "red" | "gold-cyan" | "subscribe";
}

export interface StorybookSceneProps {
  clip: string;
  motion: SceneMotion;
  transitionIn: SceneTransition;
  durationFrames: number;
  pill?: PillSpec;
  sfx?: SceneSfxSpec[];
  /** Extra subtle push end scale for mp4 clips (default 1.045) */
  videoEndScale?: number;
}

/**
 * Full-color 3D storybook scene container.
 * NO monochrome, NO noir grain, NO pitch-black filters — preserves rich warm colors & lantern contrast.
 */
export const StorybookScene: React.FC<StorybookSceneProps> = ({
  clip,
  motion,
  transitionIn,
  durationFrames,
  pill,
  sfx,
  videoEndScale = 1.045,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Soft 5-frame (~0.17s) cross-dissolve fade-in on story transitions; sharp instant cut on "hard" / "none"
  const enterOpacity =
    transitionIn === "dissolve"
      ? interpolate(frame, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;

  // Smooth continuous Ken Burns motion for stills + gentle breathing push for mp4 clips
  const t = interpolate(frame, [0, Math.max(1, durationFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });

  let scale = 1.0;
  let tx = 0;
  if (motion === "zoom-in") {
    scale = interpolate(t, [0, 1], [1.0, 1.08]);
  } else if (motion === "zoom-out") {
    scale = interpolate(t, [0, 1], [1.08, 1.0]);
  } else if (motion === "pan") {
    scale = 1.08;
    tx = interpolate(t, [0, 1], [-28, 28]);
  } else {
    scale = interpolate(t, [0, 1], [1.0, videoEndScale]);
  }

  const isStill = /\.(png|jpe?g|webp)$/i.test(clip);

  return (
    <AbsoluteFill style={{ opacity: enterOpacity, overflow: "hidden", backgroundColor: "#0E0B08" }}>
      {/* Subtle grounded SFX */}
      {sfx?.map((cue, idx) => {
        const from = Math.max(0, cue.from);
        const maxDur = Math.max(1, durationFrames - from);
        const dur = cue.durationInFrames ? Math.min(maxDur, cue.durationInFrames) : maxDur;
        return (
          <Sequence key={`${cue.file}-${from}-${idx}`} from={from} durationInFrames={dur} layout="none">
            <Audio src={staticFile(`assets/sfx/${cue.file}`)} volume={cue.volume} />
          </Sequence>
        );
      })}

      {/* Full-color 3D artwork (raw clip audio strictly muted) */}
      <AbsoluteFill
        style={{
          transform: `translateX(${tx.toFixed(2)}px) scale(${scale.toFixed(4)})`,
          transformOrigin: "50% 45%",
        }}
      >
        {isStill ? (
          <Img
            src={staticFile(clip)}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        ) : (
          <OffthreadVideo
            src={staticFile(clip)}
            muted
            volume={0}
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
          />
        )}
      </AbsoluteFill>

      {/* Top safe-zone rounded floating callout pill (~14% from top, smooth fade in/out) */}
      {pill && <TopCalloutPill pill={pill} sceneDuration={durationFrames} fps={fps} />}
    </AbsoluteFill>
  );
};

const TopCalloutPill: React.FC<{ pill: PillSpec; sceneDuration: number; fps: number }> = ({
  pill,
  sceneDuration,
  fps,
}) => {
  const frame = useCurrentFrame();
  if (frame < pill.atFrame) return null;
  const rel = frame - pill.atFrame;
  const pop = spring({ frame: rel, fps, config: { damping: 14, stiffness: 260, mass: 0.55 } });
  const fadeIn = interpolate(rel, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut =
    pill.variant === "subscribe"
      ? 1
      : interpolate(frame, [Math.max(pill.atFrame + 12, sceneDuration - 8), sceneDuration], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const opacity = Math.min(fadeIn, fadeOut);
  const pulse =
    pill.variant === "subscribe" ? 1 + 0.045 * Math.sin((rel / fps) * 8) : 1;
  const sc = interpolate(pop, [0, 1], [0.82, 1.0]) * pulse;

  if (pill.variant === "subscribe") {
    return (
      <div
        style={{
          position: "absolute",
          top: "14%",
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "center",
          opacity,
          transform: `scale(${sc.toFixed(4)})`,
          pointerEvents: "none",
          zIndex: 70,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 14,
            padding: "16px 34px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #DC2626 0%, #B91C1C 62%, #991B1B 100%)",
            border: "3px solid #FFD54F",
            boxShadow: "0 14px 32px rgba(0, 0, 0, 0.52), 0 0 28px rgba(255, 213, 79, 0.42)",
          }}
        >
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              backgroundColor: "#FFD54F",
              boxShadow: "0 0 12px #FFD54F",
            }}
          />
          <span
            style={{
              fontFamily: STORYBOOK_UI_FONT,
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: "0.06em",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {pill.text}
          </span>
        </div>
      </div>
    );
  }

  const isRed = pill.variant === "red";
  const border = isRed ? "#FF4D4D" : "#FFD54F";
  const bg = isRed
    ? "rgba(127, 18, 22, 0.88)"
    : "linear-gradient(135deg, rgba(16, 46, 58, 0.90) 0%, rgba(42, 34, 12, 0.90) 100%)";
  const textColor = isRed ? "#FFFFFF" : "#FFD54F";

  return (
    <div
      style={{
        position: "absolute",
        top: "14%",
        left: 64,
        right: 64,
        display: "flex",
        justifyContent: "center",
        opacity,
        transform: `scale(${sc.toFixed(4)})`,
        pointerEvents: "none",
        zIndex: 70,
      }}
    >
      <div
        style={{
          padding: "13px 32px",
          borderRadius: 999,
          background: bg,
          border: `3px solid ${border}`,
          boxShadow: `0 12px 28px rgba(0, 0, 0, 0.45), 0 0 24px ${border}44`,
        }}
      >
        <span
          style={{
            fontFamily: isRed ? STORYBOOK_HINDI_FONT : STORYBOOK_UI_FONT,
            fontWeight: 900,
            fontSize: isRed ? 34 : 30,
            letterSpacing: isRed ? "0.02em" : "0.10em",
            color: textColor,
            whiteSpace: "nowrap",
          }}
        >
          {pill.text}
        </span>
      </div>
    </div>
  );
};

/**
 * Soft bottom-30% vertical dark gradient fade ONLY (transparent -> 75% black)
 * so colorful 3D storybook artwork stays untouched while Hindi captions stay effortless to read.
 */
export const BottomCaptionGradient: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: "30%",
      background: "linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.75) 100%)",
      pointerEvents: "none",
      zIndex: 60,
    }}
  />
);

/**
 * Lower safe-zone word-synced Devanagari captions (~22%–26% from bottom edge).
 * Warm gold `#FFD54F` & sharp crimson-red `#FF4D4D` accents; zero raw bracket tags.
 */
export const StorybookCaptions: React.FC<{ captions: CaptionChunk[] }> = ({ captions }) => {
  const frame = useCurrentFrame();
  const active = [...captions].reverse().find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!active) return null;

  const rel = frame - active.startFrame;
  const pop = interpolate(rel, [0, 3], [0.94, 1.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <div
      style={{
        position: "absolute",
        bottom: "22.5%",
        left: 96,
        right: 96,
        transform: `scale(${pop.toFixed(4)})`,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: "4px 16px",
        pointerEvents: "none",
        zIndex: 80,
      }}
    >
      {active.words.map((w, idx) => {
        const isCurrent = frame >= w.startFrame && frame <= w.endFrame;
        const color = w.highlightColor ?? (isCurrent ? "#FFFFFF" : "rgba(255, 255, 255, 0.94)");
        return (
          <span
            key={`${active.id}-${idx}`}
            style={{
              display: "inline-block",
              fontFamily: STORYBOOK_HINDI_FONT,
              fontWeight: 900,
              fontSize: 60,
              lineHeight: 1.32,
              color,
              transform: `scale(${isCurrent ? 1.07 : 1.0})`,
              WebkitTextStroke: "7px rgba(8, 6, 4, 0.96)",
              paintOrder: "stroke fill",
              textShadow: w.highlightColor
                ? `0 5px 16px rgba(0, 0, 0, 0.92), 0 0 18px ${w.highlightColor}55`
                : "0 5px 16px rgba(0, 0, 0, 0.92)",
            }}
          >
            {w.word}
          </span>
        );
      })}
    </div>
  );
};
