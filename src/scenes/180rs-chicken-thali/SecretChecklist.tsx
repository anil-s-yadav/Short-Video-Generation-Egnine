import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";
import { CUE_FRAMES, SCENE_BEATS } from "./timeline";

export const SAFE_CARD_LEFT = 60;
export const SAFE_CARD_WIDTH = 840;

const COLORS = {
  glassBg: "rgba(10, 18, 28, 0.76)",
  glassBorder: "rgba(255, 255, 255, 0.16)",
  gold: "#FACC15",
  green: "#22C55E",
  white: "#FFFFFF",
};

interface SecretItem {
  num: number;
  title: string;
  unlockFrame: number;
  nextUnlockFrame: number;
}

const SECRETS: SecretItem[] = [
  {
    num: 1,
    title: "1. फिक्स चिकन • अनलिमिटेड रस्सा",
    unlockFrame: CUE_FRAMES.secret1UnlockFrame,
    nextUnlockFrame: CUE_FRAMES.secret2UnlockFrame,
  },
  {
    num: 2,
    title: "2. मोटी भाकरी + कटोरी ट्रिक",
    unlockFrame: CUE_FRAMES.secret2UnlockFrame,
    nextUnlockFrame: CUE_FRAMES.secret3UnlockFrame,
  },
  {
    num: 3,
    title: "3. ₹25 गिलास = ₹19 मुनाफा",
    unlockFrame: CUE_FRAMES.secret3UnlockFrame,
    nextUnlockFrame: Number.MAX_SAFE_INTEGER,
  },
];

const PadlockIcon: React.FC<{ openProgress: number; color: string; size?: number }> = ({
  openProgress,
  color,
  size = 28,
}) => {
  const shackleLift = interpolate(openProgress, [0, 1], [0, -4.5], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const shackleRot = interpolate(openProgress, [0, 1], [0, -26], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <g
        style={{
          transform: `translateY(${shackleLift}px) rotate(${shackleRot}deg)`,
          transformOrigin: "20px 12px",
        }}
      >
        <path
          d="M9 12V8.5C9 5.74 11.24 3.5 14 3.5C16.76 3.5 19 5.74 19 8.5V12"
          stroke={color}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
      <rect
        x="5.5"
        y="12"
        width="17"
        height="12.5"
        rx="3.5"
        fill="rgba(10, 18, 28, 0.9)"
        stroke={color}
        strokeWidth="2.2"
      />
      <circle cx="14" cy="18.2" r="1.8" fill={color} />
    </svg>
  );
};

const CheckBadgeIcon: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 26 26" fill="none">
    <circle cx="13" cy="13" r="11.5" fill="rgba(34, 197, 94, 0.22)" stroke={COLORS.green} strokeWidth="2" />
    <path
      d="M7.8 13.3L11.3 16.8L18.4 9.6"
      stroke={COLORS.green}
      strokeWidth="2.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Scene 2 staggered blurred 3-secret reveal + Persistent Compact 3-Card Tracker (Scenes 3–7).
 */
export const SecretChecklist: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scene2Start = SCENE_BEATS[1].start;
  const scene3Start = SCENE_BEATS[2].start;
  const scene8Start = SCENE_BEATS[7].start;

  // Visible from "तीन ऐसे सीक्रेट" in Scene 2 through early exit in Scene 8
  if (frame < CUE_FRAMES.threeSecretsFrame || frame >= scene8Start + 12) {
    return null;
  }

  const isTrackerPhase = frame >= scene3Start;

  // Slide & fade Scene 2 header badge out BEFORE cards dock upward (frames 324..330)
  const headerRel = frame - CUE_FRAMES.threeSecretsFrame;
  const headerSpring = spring({
    frame: headerRel,
    fps,
    config: { damping: 14, stiffness: 220 },
  });
  const headerExitStart = scene3Start - 12; // 324
  const headerExitEnd = scene3Start - 6; // 330
  const headerOpacity =
    frame >= headerExitEnd
      ? 0
      : interpolate(frame, [headerExitStart, headerExitEnd], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
  const headerExitY =
    frame >= headerExitStart
      ? interpolate(frame, [headerExitStart, headerExitEnd], [0, -45], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  // Smooth dock from Scene 2 stack (top: 318px, clean 35px below badge) to top safe zone (165px)
  const dockTop = interpolate(frame, [headerExitEnd, scene3Start], [318, 165], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth exit upward at Scene 8 start
  const exitY =
    frame >= scene8Start
      ? interpolate(frame, [scene8Start, scene8Start + 10], [0, -260], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;
  const exitOpacity =
    frame >= scene8Start
      ? interpolate(frame, [scene8Start, scene8Start + 9], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;

  // Compact vs Scene 2 sizing
  const rowHeight = interpolate(frame, [scene3Start - 6, scene3Start], [84, 62], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rowGap = interpolate(frame, [scene3Start - 6, scene3Start], [14, 9], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: SAFE_CARD_LEFT,
        width: SAFE_CARD_WIDTH,
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      {/* Scene 2 Header Badge */}
      {frame >= scene2Start && headerOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            top: 195,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: headerOpacity,
            transform: `translateY(${headerExitY}px) scale(${interpolate(headerSpring, [0, 1], [0.8, 1])})`,
          }}
        >
          <div
            style={{
              backgroundColor: COLORS.glassBg,
              backdropFilter: "blur(14px)",
              WebkitBackdropFilter: "blur(14px)",
              border: `2px solid ${COLORS.gold}`,
              borderRadius: 20,
              padding: "12px 34px",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.58), 0 0 24px rgba(250, 204, 21, 0.25)",
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: HINDI_FONT_FAMILY,
                fontWeight: 900,
                fontSize: 40,
                lineHeight: 1.35,
                padding: "4px 2px",
                color: COLORS.gold,
                letterSpacing: "0.5px",
              }}
            >
              3 किचन सीक्रेट
            </span>
          </div>
        </div>
      )}

      {/* 3 Stacked Glassmorphic Secret Cards */}
      <div
        style={{
          position: "absolute",
          top: dockTop,
          left: 0,
          width: SAFE_CARD_WIDTH,
          display: "flex",
          flexDirection: "column",
          gap: rowGap,
          transform: `translateY(${exitY}px)`,
          opacity: exitOpacity,
        }}
      >
        {SECRETS.map((sec, idx) => {
          // Staggered slide-in in Scene 2 (4 frames apart)
          const enterFrame = CUE_FRAMES.threeSecretsFrame + 4 + idx * 4;
          if (frame < enterFrame) return null;

          const enterSpring = spring({
            frame: frame - enterFrame,
            fps,
            config: { damping: 14, stiffness: 220 },
          });
          const slideX = interpolate(enterSpring, [0, 1], [-80, 0]);
          const enterOp = interpolate(frame - enterFrame, [0, 4], [0, 1], {
            extrapolateRight: "clamp",
          });

          const isUnlocked = frame >= sec.unlockFrame;
          const isCompleted = frame >= sec.nextUnlockFrame;
          const isActive = isUnlocked && !isCompleted;

          // Unlock animations
          const unlockRel = Math.max(0, frame - sec.unlockFrame);
          const blurPx = isUnlocked
            ? interpolate(unlockRel, [0, 8], [7, 0], { extrapolateRight: "clamp" })
            : isTrackerPhase
            ? 7
            : 8;

          const shackleOpen = isUnlocked
            ? interpolate(unlockRel, [0, 7], [0, 1], { extrapolateRight: "clamp" })
            : 0;

          // Sweep light flash across row on unlock (frames 0..10 after unlock)
          const flashX =
            isUnlocked && unlockRel <= 12
              ? interpolate(unlockRel, [0, 12], [-220, SAFE_CARD_WIDTH + 220])
              : null;

          const borderColor = isActive
            ? COLORS.gold
            : isCompleted
            ? "rgba(34, 197, 94, 0.42)"
            : COLORS.glassBorder;

          const rowScale = isActive && unlockRel < 12
            ? interpolate(
                spring({ frame: unlockRel, fps, config: { damping: 14, stiffness: 220 } }),
                [0, 0.5, 1],
                [1, 1.03, 1]
              )
            : 1;

          const cardOpacity = isCompleted
            ? interpolate(frame - sec.nextUnlockFrame, [0, 6], [1, 0.72], {
                extrapolateRight: "clamp",
              })
            : enterOp;

          const activeHeight = isCompleted ? Math.min(rowHeight, 54) : rowHeight;

          return (
            <div
              key={sec.num}
              style={{
                position: "relative",
                height: activeHeight,
                width: SAFE_CARD_WIDTH,
                backgroundColor: COLORS.glassBg,
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                border: `1.5px solid ${borderColor}`,
                borderRadius: 20,
                padding: "6px 22px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                overflow: "hidden",
                boxShadow: isActive
                  ? "0 12px 30px rgba(0, 0, 0, 0.55), 0 0 22px rgba(250, 204, 21, 0.28)"
                  : "0 10px 26px rgba(0, 0, 0, 0.48)",
                transform: `translateX(${slideX}px) scale(${rowScale})`,
                opacity: cardOpacity,
              }}
            >
              {/* Quick sweep flash on unlock */}
              {flashX !== null && (
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: flashX,
                    width: 180,
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(250, 204, 21, 0.45) 50%, transparent 100%)",
                    transform: "skewX(-20deg)",
                    pointerEvents: "none",
                  }}
                />
              )}

              {/* Left: Gold #N Pill + Title (blurred until unlocked) */}
              <div style={{ display: "flex", alignItems: "center", gap: 16, minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    backgroundColor: isCompleted ? "rgba(34, 197, 94, 0.2)" : COLORS.gold,
                    color: isCompleted ? COLORS.green : "#0A121C",
                    border: isCompleted ? `1.5px solid ${COLORS.green}` : "none",
                    borderRadius: 12,
                    padding: "4px 14px",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 900,
                    fontSize: isTrackerPhase ? 22 : 26,
                    lineHeight: 1.35,
                    flexShrink: 0,
                  }}
                >
                  #{sec.num}
                </div>

                <span
                  style={{
                    display: "inline-block",
                    fontFamily: HINDI_FONT_FAMILY,
                    fontWeight: 800,
                    fontSize: isCompleted ? 25 : isTrackerPhase ? 28 : 31,
                    lineHeight: 1.35,
                    paddingTop: 3,
                    paddingBottom: 3,
                    color: isCompleted ? "rgba(255, 255, 255, 0.84)" : COLORS.white,
                    filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : "none",
                    userSelect: "none",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {isUnlocked ? sec.title : `${sec.num}. गुप्त किचन ट्रिक लॉक`}
                </span>
              </div>

              {/* Right: Padlock (animates open on unlock) -> Checkmark when completed */}
              <div style={{ flexShrink: 0, marginLeft: 14, display: "flex", alignItems: "center" }}>
                {isCompleted ? (
                  <CheckBadgeIcon size={26} />
                ) : (
                  <PadlockIcon
                    openProgress={shackleOpen}
                    color={isActive ? COLORS.gold : "rgba(255, 255, 255, 0.85)"}
                    size={isTrackerPhase ? 26 : 30}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
