import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont } from "./paper/fonts";

export interface HookPunchOverlayProps {
  /** Short 2-4 word scroll-stopper hook shown during opening 0-1.6s */
  hookText?: string;
  /** Accent highlight color */
  accentColor?: string;
  /** Duration in seconds for the opening punch overlay */
  durationSec?: number;
  children: React.ReactNode;
}

/**
 * 0-1.5s Retention Hook Wrapper:
 * Adds an immediate camera micro-zoom + impact shake on frames 0-14,
 * a subtle light flash, and an optional slam curiosity pill to stop scrolling.
 */
export const HookPunchOverlay: React.FC<HookPunchOverlayProps> = ({
  hookText,
  accentColor = "#FACC15",
  durationSec = 1.6,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const punchFrames = Math.round(durationSec * fps);
  const punchSpring = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 260, mass: 0.7 },
  });

  // 3-beat impact micro-shake across opening 12 frames (decaying smoothly to 0)
  const decay = frame < 14 ? (14 - frame) / 14 : 0;
  const shakeX = Math.sin(frame * 2.1) * 7 * decay;
  const shakeY = Math.cos(frame * 2.7) * 5 * decay;
  const introScale = interpolate(punchSpring, [0, 1], [1.06, 1], {
    extrapolateRight: "clamp",
  });

  // Subtle white flash on frame 0-6
  const flashOpacity = interpolate(frame, [0, 7], [0.22, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Optional hook pill exit fade
  const hookOpacity =
    frame < punchFrames
      ? interpolate(frame, [0, 6, punchFrames - 10, punchFrames], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          translate: `${shakeX}px ${shakeY}px`,
          scale: introScale,
        }}
      >
        {children}
      </div>

      {flashOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#FFFFFF",
            opacity: flashOpacity,
            pointerEvents: "none",
            zIndex: 90,
          }}
        />
      )}

      {hookText && hookOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 175,
            left: "50%",
            translate: "-50% 0px",
            scale: interpolate(punchSpring, [0, 1], [1.25, 1]),
            opacity: hookOpacity,
            backgroundColor: "rgba(13, 13, 16, 0.9)",
            border: `3px solid ${accentColor}`,
            padding: "8px 26px",
            boxShadow: `0 0 28px ${accentColor}55, 0 10px 24px rgba(0,0,0,0.85)`,
            zIndex: 85,
            pointerEvents: "none",
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontFamily: antonFont,
              fontSize: 38,
              letterSpacing: "3px",
              color: accentColor,
              textTransform: "uppercase",
            }}
          >
            {hookText}
          </span>
        </div>
      )}
    </div>
  );
};

export interface SeamlessLoopBridgeProps {
  /** Total composition duration in frames */
  totalFrames: number;
  /** Tail bridge window in seconds (default 0.35s) */
  bridgeSec?: number;
  children: React.ReactNode;
}

/**
 * Final-frame Seamless Loop Bridge:
 * Subtly matches zoom scale back toward 1.0 over the final 0.35s with zero
 * fade-to-black, so the ending snaps smoothly back to frame 0 on Shorts replay.
 */
export const SeamlessLoopBridge: React.FC<SeamlessLoopBridgeProps> = ({
  totalFrames,
  bridgeSec = 0.35,
  children,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bridgeFrames = Math.max(4, Math.round(bridgeSec * fps));
  const tailStart = Math.max(0, totalFrames - bridgeFrames);

  const scaleSnap =
    frame >= tailStart
      ? interpolate(frame, [tailStart, totalFrames - 1], [1.0, 1.03], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  return (
    <div style={{ width: "100%", height: "100%", scale: scaleSnap, overflow: "hidden" }}>
      {children}
    </div>
  );
};
