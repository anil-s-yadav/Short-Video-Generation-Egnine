import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { antonFont, bebasFont, montserratFont } from "../../components/paper/fonts";
import { WidgetSfx } from "../audio/sfxMap";

export interface SwingTagProps {
  /** Primary label displayed on the tag or stick flag */
  text: string;
  /** Optional secondary badge/caption */
  subText?: string;
  /** "hanging" = twine-suspended price/evidence tag; "stick-flag" = vertical stick banner */
  variant?: "hanging" | "stick-flag";
  /** Tag background color (default warm manila #F5E6C8 for hanging, #FF3B30 for flag) */
  tagColor?: string;
  textColor?: string;
  accentColor?: string;
  /** Cord length for hanging variant or pole height for stick-flag */
  stemLength?: number;
  delayFrames?: number;
  enableSfx?: boolean;
  sfxVolume?: number;
  style?: React.CSSProperties;
}

/**
 * Physical Tag & Flag Widget:
 * - `hanging`: Twine-suspended string tag with grommet eyelet and damped pendulum sway
 * - `stick-flag`: Vertical stick pole with gently fluttering rectangular/pennant banner
 */
export const SwingTag: React.FC<SwingTagProps> = ({
  text,
  subText,
  variant = "hanging",
  tagColor,
  textColor,
  accentColor = "#FF3B30",
  stemLength = 150,
  delayFrames = 0,
  enableSfx = true,
  sfxVolume,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const rel = frame - delayFrames;
  if (rel < 0) return null;

  const enter = spring({
    frame: rel,
    fps,
    config: { damping: 12, stiffness: 170, mass: 0.9 },
  });

  if (variant === "stick-flag") {
    const bg = tagColor || accentColor;
    const fg = textColor || "#FFFFFF";
    const gentleSway = Math.sin(rel * 0.06) * 2.2;
    const riseY = interpolate(enter, [0, 1], [160, 0]);

    return (
      <>
        <WidgetSfx
          sfx="softWhoosh"
          from={delayFrames}
          enabled={enableSfx}
          volume={sfxVolume}
        />
        <div
          style={{
            position: "relative",
            display: "inline-flex",
            alignItems: "flex-start",
            transformOrigin: "bottom left",
            transform: `translateY(${riseY}px) rotate(${gentleSway}deg)`,
            opacity: interpolate(rel, [0, 5], [0, 1], { extrapolateRight: "clamp" }),
            filter: "drop-shadow(0 16px 26px rgba(0,0,0,0.58))",
            ...style,
          }}
        >
          {/* Vertical Stick Pole */}
          <div
            style={{
              width: 12,
              height: stemLength + 120,
              borderRadius: 6,
              background: "linear-gradient(90deg, #92400E 0%, #D97706 45%, #78350F 100%)",
              border: "2px solid #451A03",
              position: "relative",
            }}
          >
            {/* Finial Cap */}
            <div
              style={{
                position: "absolute",
                top: -8,
                left: "50%",
                transform: "translateX(-50%)",
                width: 20,
                height: 20,
                borderRadius: "50%",
                backgroundColor: "#FBBF24",
                border: "2px solid #78350F",
              }}
            />
          </div>

          {/* Stick Flag Banner */}
          <div
            style={{
              marginTop: 14,
              marginLeft: -2,
              padding: "14px 28px 14px 24px",
              backgroundColor: bg,
              borderTop: "3px solid rgba(255,255,255,0.28)",
              borderBottom: "3px solid rgba(0,0,0,0.3)",
              clipPath: "polygon(0 0, 100% 0, 92% 50%, 100% 100%, 0 100%)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span
              style={{
                fontFamily: `${antonFont}, Impact, sans-serif`,
                fontSize: 40,
                lineHeight: 1.05,
                letterSpacing: "2px",
                color: fg,
                textTransform: "uppercase",
              }}
            >
              {text}
            </span>
            {subText && (
              <span
                style={{
                  fontFamily: bebasFont,
                  fontSize: 22,
                  letterSpacing: "2.5px",
                  color: "rgba(255,255,255,0.88)",
                  marginTop: 2,
                }}
              >
                {subText}
              </span>
            )}
          </div>
        </div>
      </>
    );
  }

  // Hanging string tag with natural damped pendulum sway
  const bg = tagColor || "#F5E6C8";
  const fg = textColor || "#111827";
  const initialSwing = 16 * Math.exp(-rel * 0.035) * Math.cos(rel * 0.14);
  const ambientSway = Math.sin(rel * 0.045) * 2.4;
  const angleDeg = initialSwing + ambientSway;
  const dropY = interpolate(enter, [0, 1], [-140, 0]);

  return (
    <>
      <WidgetSfx
        sfx="softWhoosh"
        from={delayFrames}
        enabled={enableSfx}
        volume={sfxVolume}
      />
      <div
        style={{
          display: "inline-flex",
          flexDirection: "column",
          alignItems: "center",
          transformOrigin: "top center",
          transform: `translateY(${dropY}px) rotate(${angleDeg}deg)`,
          opacity: interpolate(rel, [0, 5], [0, 1], { extrapolateRight: "clamp" }),
          filter: "drop-shadow(0 18px 28px rgba(0,0,0,0.58))",
          ...style,
        }}
      >
        {/* Top Twine String */}
        <div
          style={{
            width: 4,
            height: stemLength,
            background: "repeating-linear-gradient(180deg, #D6C3A5 0px, #D6C3A5 6px, #A89070 6px, #A89070 12px)",
            borderRadius: 2,
          }}
        />

        {/* Punched Manila / Evidence Tag Body */}
        <div
          style={{
            marginTop: -6,
            padding: "28px 34px 22px",
            backgroundColor: bg,
            borderRadius: "18px 18px 12px 12px",
            border: "3px solid #1E293B",
            position: "relative",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            minWidth: 230,
          }}
        >
          {/* Grommet Eyelet Hole */}
          <div
            style={{
              position: "absolute",
              top: 10,
              left: "50%",
              transform: "translateX(-50%)",
              width: 18,
              height: 18,
              borderRadius: "50%",
              backgroundColor: "#0F172A",
              border: `3px solid ${accentColor}`,
            }}
          />

          {/* Top Accent Stripe */}
          <div
            style={{
              width: "100%",
              height: 5,
              borderRadius: 3,
              backgroundColor: accentColor,
              marginTop: 8,
              marginBottom: 12,
            }}
          />

          <span
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 42,
              lineHeight: 1.06,
              letterSpacing: "0.5px",
              color: fg,
              textTransform: "uppercase",
              textAlign: "center",
            }}
          >
            {text}
          </span>

          {subText && (
            <span
              style={{
                marginTop: 6,
                fontFamily: montserratFont,
                fontWeight: 800,
                fontSize: 24,
                letterSpacing: "1px",
                color: accentColor,
                textTransform: "uppercase",
              }}
            >
              {subText}
            </span>
          )}
        </div>
      </div>
    </>
  );
};
