import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export type GlossyBadgeVariant = "warning" | "check" | "cross";

interface GlossyBadgeProps {
  variant: GlossyBadgeVariant;
  /** Frame relative to current <Sequence> when the badge pops in */
  atFrame: number;
  size?: number;
  /** Spring feel override */
  damping?: number;
  stiffness?: number;
  /** Optional subtle red flash glow ring on cross slam */
  pulseGlow?: boolean;
  /** Optional exit fade frame (relative to Sequence) */
  hideAtFrame?: number;
}

/**
 * Glossy 3D-styled vector safety badges (⚠️, ✓, ❌) in TUBEGENIX Documentary style.
 * Layered gradients, specular glass highlights, crisp inner bevels, and deep drop shadows.
 */
export const GlossyBadge: React.FC<GlossyBadgeProps> = ({
  variant,
  atFrame,
  size = 168,
  damping = 11,
  stiffness = 220,
  pulseGlow = false,
  hideAtFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (frame < atFrame) return null;
  if (hideAtFrame !== undefined && frame >= hideAtFrame) return null;

  const rel = frame - atFrame;
  const pop = spring({ frame: rel, fps, config: { damping, stiffness, mass: 0.65 } });
  const scale =
    variant === "cross"
      ? interpolate(pop, [0, 1], [1.62, 1.0])
      : variant === "check"
      ? interpolate(pop, [0, 0.72, 1], [0.0, 1.12, 1.0])
      : interpolate(pop, [0, 1], [0.15, 1.0]);

  const opacity = interpolate(rel, [0, 3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const glowPulse = pulseGlow ? 1 + 0.14 * Math.sin((rel / fps) * 14) * Math.exp(-rel / 22) : 1;

  const shadowColor =
    variant === "warning"
      ? "rgba(255, 82, 24, 0.55)"
      : variant === "cross"
      ? "rgba(255, 32, 48, 0.62)"
      : "rgba(16, 210, 118, 0.58)";

  return (
    <div
      style={{
        width: size,
        height: size,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${(scale * glowPulse).toFixed(4)})`,
        opacity,
        filter: `drop-shadow(0 18px 34px rgba(0, 0, 0, 0.62)) drop-shadow(0 0 28px ${shadowColor})`,
        pointerEvents: "none",
      }}
    >
      {variant === "warning" && (
        <svg viewBox="0 0 180 180" width={size} height={size}>
          <defs>
            <linearGradient id="warnOuter" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF7A2F" />
              <stop offset="52%" stopColor="#E62A1C" />
              <stop offset="100%" stopColor="#940E10" />
            </linearGradient>
            <linearGradient id="warnInner" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFF07A" />
              <stop offset="55%" stopColor="#FFC11E" />
              <stop offset="100%" stopColor="#E68A00" />
            </linearGradient>
            <linearGradient id="warnGloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Outer rounded 3D triangle */}
          <path
            d="M90 18 L164 148 Q170 159 157 159 L23 159 Q10 159 16 148 Z"
            fill="url(#warnOuter)"
            stroke="#5C0808"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {/* Inner glossy amber core */}
          <path
            d="M90 36 L148 142 Q151 147 145 147 L35 147 Q29 147 32 142 Z"
            fill="url(#warnInner)"
          />
          {/* Specular glass reflection */}
          <path
            d="M90 42 L126 106 Q90 96 54 106 Z"
            fill="url(#warnGloss)"
          />
          {/* Bold dark exclamation mark */}
          <rect x="81" y="64" width="18" height="50" rx="9" fill="#2A0D08" />
          <circle cx="90" cy="130" r="10.5" fill="#2A0D08" />
        </svg>
      )}

      {variant === "check" && (
        <svg viewBox="0 0 180 180" width={size} height={size}>
          <defs>
            <linearGradient id="chkRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <radialGradient id="chkCore" cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="48%" stopColor="#16C47F" />
              <stop offset="100%" stopColor="#046C4E" />
            </radialGradient>
            <linearGradient id="chkGloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="78" fill="url(#chkRim)" stroke="#024934" strokeWidth="4" />
          <circle cx="90" cy="90" r="68" fill="url(#chkCore)" />
          <ellipse cx="90" cy="54" rx="46" ry="26" fill="url(#chkGloss)" />
          <path
            d="M52 92 L78 118 L128 64"
            fill="none"
            stroke="#024934"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
            transform="translate(0, 4)"
            opacity="0.35"
          />
          <path
            d="M52 92 L78 118 L128 64"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="19"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}

      {variant === "cross" && (
        <svg viewBox="0 0 180 180" width={size} height={size}>
          <defs>
            <linearGradient id="crsRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFA5AB" />
              <stop offset="50%" stopColor="#EF233C" />
              <stop offset="100%" stopColor="#8D0B1C" />
            </linearGradient>
            <radialGradient id="crsCore" cx="38%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#FF6B78" />
              <stop offset="48%" stopColor="#E61C2E" />
              <stop offset="100%" stopColor="#8B0714" />
            </radialGradient>
            <linearGradient id="crsGloss" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle cx="90" cy="90" r="78" fill="url(#crsRim)" stroke="#54040C" strokeWidth="4" />
          <circle cx="90" cy="90" r="68" fill="url(#crsCore)" />
          <ellipse cx="90" cy="54" rx="46" ry="26" fill="url(#crsGloss)" />
          <path
            d="M60 60 L120 120 M120 60 L60 120"
            fill="none"
            stroke="#54040C"
            strokeWidth="22"
            strokeLinecap="round"
            transform="translate(0, 4)"
            opacity="0.38"
          />
          <path
            d="M60 60 L120 120 M120 60 L60 120"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="19"
            strokeLinecap="round"
          />
        </svg>
      )}
    </div>
  );
};
