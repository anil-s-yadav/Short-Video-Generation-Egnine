import React from "react";
import { AlertTriangle, DollarSign, Shield, Star, User } from "lucide-react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export type RatioIconType = "person" | "dollar" | "star" | "shield" | "warning";

export interface IconRatioBarProps {
  /** Number of icons (out of 10) to light up sequentially (default 7) */
  activeCount?: number;
  /** Built-in vector icon preset (default "person") */
  iconType?: RatioIconType;
  /** Optional custom icon renderer */
  renderIcon?: (active: boolean, index: number) => React.ReactNode;
  activeColor?: string;
  inactiveColor?: string;
  /** Main stat badge text (e.g. "7 OUT OF 10") */
  statText?: string;
  /** Descriptive label below pill bar */
  label?: string;
  startFrame?: number;
  /** Frames between each sequential icon light-up (default 8) */
  stepFrames?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

const renderPresetIcon = (type: RatioIconType, color: string, size = 40) => {
  switch (type) {
    case "dollar":
      return <DollarSign size={size} color={color} strokeWidth={2.8} />;
    case "star":
      return <Star size={size} color={color} fill={color} strokeWidth={2.2} />;
    case "shield":
      return <Shield size={size} color={color} fill={`${color}33`} strokeWidth={2.5} />;
    case "warning":
      return <AlertTriangle size={size} color={color} strokeWidth={2.6} />;
    case "person":
    default:
      return <User size={size} color={color} strokeWidth={2.6} />;
  }
};

/**
 * 10-Icon Ratio Pill Bar:
 * Sequentially lights up `activeCount` icons with crisp spring pops,
 * pairing `ui-pop.mp3` on activation and `success-ding.mp3` on completion.
 */
export const IconRatioBar: React.FC<IconRatioBarProps> = ({
  activeCount = 7,
  iconType = "person",
  renderIcon,
  activeColor = "#FFAE00",
  inactiveColor = "rgba(148, 163, 184, 0.28)",
  statText,
  label,
  startFrame = 0,
  stepFrames = 8,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const totalIcons = 10;
  const clampedActive = Math.max(0, Math.min(totalIcons, Math.round(activeCount)));

  const rel = frame - startFrame;
  const barEnter = spring({
    frame: Math.max(0, rel),
    fps,
    config: { damping: 14, stiffness: 185 },
  });

  // Schedule ui-pop on active steps and success-ding when the ratio completes
  const popFrames: number[] = [];
  if (enableSfx) {
    for (let i = 0; i < clampedActive; i++) {
      // Trigger pop on every active step (light & punchy)
      popFrames.push(startFrame + 6 + i * stepFrames);
    }
  }
  const dingFrame = startFrame + 6 + Math.max(0, clampedActive - 1) * stepFrames + 4;

  return (
    <>
      {popFrames.map((f, idx) => (
        <WidgetSfx
          key={idx}
          sfx="uiPop"
          from={f}
          durationInFrames={12}
          enabled={enableSfx}
          volume={sfxVolume !== undefined ? sfxVolume * 0.85 : undefined}
        />
      ))}
      {clampedActive > 0 && (
        <WidgetSfx
          sfx="successDing"
          from={dingFrame}
          durationInFrames={Math.round(fps * 0.9)}
          enabled={enableSfx}
          volume={sfxVolume}
        />
      )}

      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          transform: `scale(${interpolate(barEnter, [0, 1], [0.88, 1])})`,
          opacity: interpolate(Math.max(0, rel), [0, 5], [0, 1], {
            extrapolateRight: "clamp",
          }),
          ...style,
        }}
      >
        {statText && (
          <div
            style={{
              padding: "6px 24px",
              borderRadius: 999,
              backgroundColor: activeColor,
              boxShadow: `0 0 24px ${activeColor}66`,
            }}
          >
            <span
              style={{
                fontFamily: `${antonFont}, Impact, sans-serif`,
                fontSize: 36,
                letterSpacing: "2px",
                color: "#090D16",
                textTransform: "uppercase",
              }}
            >
              {statText}
            </span>
          </div>
        )}

        {/* 10-Icon Pill Housing */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 12,
            padding: "18px 28px",
            borderRadius: 999,
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            border: "2px solid rgba(255, 255, 255, 0.16)",
            boxShadow: "0 20px 44px rgba(0, 0, 0, 0.65)",
            backdropFilter: "blur(12px)",
          }}
        >
          {Array.from({ length: totalIcons }, (_, i) => {
            const iconTrigger = 6 + i * stepFrames;
            const shouldLight = i < clampedActive;
            const iconRel = rel - iconTrigger;
            const isLit = shouldLight && iconRel >= 0;

            const pop = isLit
              ? spring({
                  frame: iconRel,
                  fps,
                  config: { damping: 10, stiffness: 250, mass: 0.65 },
                })
              : 0;

            const scale = isLit ? interpolate(pop, [0, 0.5, 1], [0.75, 1.24, 1.05]) : 0.92;
            const color = isLit ? activeColor : inactiveColor;

            return (
              <div
                key={i}
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: isLit ? `${activeColor}22` : "rgba(255,255,255,0.04)",
                  border: `2px solid ${isLit ? activeColor : "rgba(255,255,255,0.08)"}`,
                  boxShadow: isLit ? `0 0 18px ${activeColor}66` : "none",
                  transform: `scale(${scale})`,
                }}
              >
                {renderIcon ? renderIcon(isLit, i) : renderPresetIcon(iconType, color, 32)}
              </div>
            );
          })}
        </div>

        {label && (
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 28,
              letterSpacing: "3px",
              color: "rgba(255, 255, 255, 0.88)",
              textTransform: "uppercase",
              textShadow: "0 3px 8px rgba(0,0,0,0.8)",
            }}
          >
            {label}
          </span>
        )}
      </div>
    </>
  );
};
