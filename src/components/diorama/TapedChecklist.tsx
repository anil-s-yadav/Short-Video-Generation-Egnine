import React from "react";
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { courierFont, montserratFont } from "../paper/fonts";

export type ChecklistBadgeType = "check" | "cross" | "warn";

export interface TapedChecklistItem {
  text: string;
  badge: ChecklistBadgeType;
  revealFrame: number;
}

export interface TapedChecklistProps {
  title: string;
  items: TapedChecklistItem[];
  x?: number;
  y?: number;
  width?: number;
  rotate?: number;
  entranceFrame?: number;
  zIndex?: number;
}

const BADGE_CONFIG: Record<
  ChecklistBadgeType,
  { bg: string; symbol: string; glow: string }
> = {
  check: { bg: "#10B981", symbol: "✓", glow: "rgba(16, 185, 129, 0.5)" },
  cross: { bg: "#EF4444", symbol: "✕", glow: "rgba(239, 68, 68, 0.5)" },
  warn: { bg: "#F59E0B", symbol: "!", glow: "rgba(245, 158, 11, 0.5)" },
};

/**
 * TapedChecklist — Clean notebook checklist taped to a wall/stage with
 * sequential spring-animated items and glossy minimal vector badges (`✓`, `✕`, `!`).
 */
export const TapedChecklist: React.FC<TapedChecklistProps> = ({
  title,
  items,
  x = 540,
  y = 940,
  width = 800,
  rotate = -1.6,
  entranceFrame = 0,
  zIndex = 38,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < entranceFrame) return null;
  const rel = frame - entranceFrame;
  const cardSpring = spring({
    frame: rel,
    fps,
    config: { damping: 16, stiffness: 150, mass: 0.75 },
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        transform: `translate(-50%, -50%) translateY(${interpolate(cardSpring, [0, 1], [110, 0]).toFixed(2)}px) rotate(${rotate}deg)`,
        opacity: interpolate(rel, [0, 5], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        pointerEvents: "none",
        zIndex,
      }}
    >
      {/* Top center masking tape strip */}
      <div
        style={{
          position: "absolute",
          top: -20,
          left: "50%",
          transform: "translateX(-50%) rotate(2.5deg)",
          width: 170,
          height: 40,
          backgroundColor: "rgba(234, 222, 182, 0.78)",
          boxShadow: "0 3px 8px rgba(0, 0, 0, 0.24)",
          zIndex: 4,
        }}
      />

      <div
        style={{
          background:
            "repeating-linear-gradient(180deg, #FBF7EC 0px, #FBF7EC 64px, rgba(59, 130, 246, 0.16) 65px, rgba(59, 130, 246, 0.16) 66px)",
          borderRadius: 10,
          padding: "52px 46px 46px",
          border: "1px solid rgba(55, 45, 32, 0.20)",
          boxShadow:
            "0 28px 58px rgba(0, 0, 0, 0.48), 0 8px 18px rgba(0, 0, 0, 0.28)",
        }}
      >
        <div
          style={{
            fontFamily: `${courierFont}, monospace`,
            fontWeight: 700,
            fontSize: 30,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#991B1B",
            paddingBottom: 16,
            marginBottom: 24,
            borderBottom: "3px solid rgba(153, 27, 27, 0.35)",
          }}
        >
          {title}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          {items.map((item, idx) => {
            if (frame < item.revealFrame) {
              return (
                <div key={idx} style={{ height: 58, opacity: 0.14 }}>
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      border: "3px dashed #9CA3AF",
                    }}
                  />
                </div>
              );
            }

            const itemRel = frame - item.revealFrame;
            const itemSp = spring({
              frame: itemRel,
              fps,
              config: { damping: 13, stiffness: 210, mass: 0.55 },
            });
            const badge = BADGE_CONFIG[item.badge];

            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 22,
                  transform: `translateX(${interpolate(itemSp, [0, 1], [-24, 0]).toFixed(2)}px)`,
                  opacity: interpolate(itemRel, [0, 4], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  }),
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: 54,
                    height: 54,
                    borderRadius: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: `linear-gradient(155deg, #FFFFFF35 0%, ${badge.bg} 45%)`,
                    boxShadow: `0 6px 14px ${badge.glow}, inset 0 2px 3px rgba(255,255,255,0.45)`,
                    transform: `scale(${interpolate(itemSp, [0, 0.65, 1], [0.6, 1.12, 1]).toFixed(4)})`,
                    color: "#FFFFFF",
                    fontFamily: `${montserratFont}, sans-serif`,
                    fontWeight: 900,
                    fontSize: 32,
                  }}
                >
                  {badge.symbol}
                </div>
                <span
                  style={{
                    fontFamily: `${montserratFont}, sans-serif`,
                    fontWeight: 800,
                    fontSize: 34,
                    lineHeight: 1.24,
                    color: "#1C1917",
                  }}
                >
                  {item.text}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
