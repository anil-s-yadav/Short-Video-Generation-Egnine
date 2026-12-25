import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from "remotion";
import { loadFont as loadNotoSansDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { bebasFont, montserratFont } from "../components/paper/fonts";

const { fontFamily: devanagariThumbFont } = loadNotoSansDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

export interface ThumbSpotlight {
  /** Center X in 1080px canvas */
  x: number;
  /** Center Y in 1920px canvas */
  y: number;
  /** Circle radius in px */
  radius?: number;
  color?: string;
  label?: string;
}

export interface ThumbArrow {
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  color?: string;
  strokeWidth?: number;
}

export interface ViralThumbnailProps {
  /** Relative public/ clip path (e.g. "slug/clips/01.mp4") */
  clipSrc?: string;
  /** Frame offset into clipSrc (default 18 for peak expression/action) */
  clipStartFrom?: number;
  /** Relative public/ image path */
  imageSrc?: string;
  /** Custom fallback background CSS when no media is supplied */
  fallbackBackground?: string;
  /** Framing controls (keep human eyes completely unobstructed!) */
  mediaScale?: number;
  mediaTransformOrigin?: string;
  mediaObjectPosition?: string;
  /** Color grade multiplier to pop off feed backgrounds */
  mediaFilter?: string;

  /** Primary urgency/brand color (default "#FF2D20") */
  accentColor?: string;
  /** Secondary curiosity contrast color (default "#FACC15") */
  highlightColor?: string;

  /** Optional top urgency pill (skipped when feedSafe=true so YT Home crop/badges never clip it) */
  liveBadge?: string;
  /** Main giant hook headline (keep 2-4 words max on 1 line for mobile shelf readability) */
  headline: string;
  /** Optional substring inside headline rendered in highlightColor */
  headlineAccent?: string;
  headlineFontSize?: number;
  /** Slanted high-contrast alert stamp directly under headline (keep <=3 words) */
  stampText?: string;
  /** Lower strip (disabled when feedSafe=true so YouTube's Home-screen white title stays unobstructed) */
  bottomHook?: string;
  /** Enforce YouTube Shorts Shelf & Home-Screen safe zones (default true) */
  feedSafe?: boolean;
  /** Keep ONLY the single Hindi headline line and strip stampText / spotlight.label clutter (default true) */
  singleHeadlineOnly?: boolean;

  /** Optional glowing circular target reticle around focal prop */
  spotlight?: ThumbSpotlight;
  /** Optional bold curved CTR arrow pointing into spotlight/danger */
  arrow?: ThumbArrow;

  /** Multiplier on top/bottom/vignette dark scrim (default 1; lower values e.g. 0.45 brighten dark source shots) */
  scrimOpacity?: number;
  /** Override font families if episode uses specialized weights */
  displayFont?: string;
  uiFont?: string;
  /** Vertical offset for top headline stack (default 248px: below YT Home top crop & New/... chrome) */
  topOffsetPx?: number;
  /** Distance from bottom if feedSafe=false (unused in feedSafe mode so YT title band stays clean) */
  bottomOffsetPx?: number;
}

const resolveMedia = (src: string): string =>
  /^https?:\/\//i.test(src) || src.startsWith("/") ? src : staticFile(src);

const renderHighlightedHeadline = (
  headline: string,
  accent: string | undefined,
  highlightColor: string
) => {
  if (!accent || !headline.includes(accent)) {
    return headline;
  }
  const idx = headline.indexOf(accent);
  const before = headline.slice(0, idx);
  const after = headline.slice(idx + accent.length);
  return (
    <>
      {before}
      <span style={{ color: highlightColor }}>{accent}</span>
      {after}
    </>
  );
};

/**
 * High-CTR 9:16 (1080x1920) Viral YouTube Shorts Thumbnail Engine.
 * Built for instant thumb-stop psychology on both 9:16 and cropped feed cards:
 * - Punchy contrast-graded hero frame leaving human eyes completely clear
 * - Top stacked giant stroked headline + slanted warning stamp
 * - Target reticle + curved neon CTR arrow guiding the eye to the danger prop
 * - Lower curiosity-gap payoff strip inside feed-safe vertical bounds
 */
export const ViralThumbnail: React.FC<ViralThumbnailProps> = ({
  clipSrc,
  clipStartFrom = 18,
  imageSrc,
  fallbackBackground = "radial-gradient(circle at 50% 42%, #3B0712 0%, #090D16 62%, #030508 100%)",
  mediaScale = 1.06,
  mediaTransformOrigin = "center 32%",
  mediaObjectPosition = "center 30%",
  mediaFilter = "contrast(1.16) saturate(1.24) brightness(1.03)",
  accentColor = "#FF2D20",
  highlightColor = "#FACC15",
  liveBadge,
  headline,
  headlineAccent,
  headlineFontSize = 98,
  stampText,
  bottomHook,
  feedSafe = true,
  singleHeadlineOnly = true,
  scrimOpacity = 1,
  spotlight,
  arrow,
  displayFont = `${devanagariThumbFont}, ${montserratFont}, sans-serif`,
  uiFont = `${montserratFont}, ${bebasFont}, sans-serif`,
  topOffsetPx = 248,
  bottomOffsetPx = 188,
}) => {
  const effectiveTopOffset = feedSafe ? Math.max(236, topOffsetPx) : topOffsetPx;
  const showTopBadge = !feedSafe && !singleHeadlineOnly && Boolean(liveBadge);
  const showBottomHook = !feedSafe && !singleHeadlineOnly && Boolean(bottomHook);
  const showStamp = !singleHeadlineOnly && Boolean(stampText);
  const showSpotlightLabel = !singleHeadlineOnly && Boolean(spotlight?.label);
  const safeSpotlightY = feedSafe && spotlight ? Math.min(1260, Math.max(520, spotlight.y)) : spotlight?.y ?? 880;
  const mediaStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: mediaObjectPosition,
    transform: `scale(${mediaScale})`,
    transformOrigin: mediaTransformOrigin,
    filter: mediaFilter,
  };

  return (
    <AbsoluteFill
      style={{
        background: fallbackBackground,
        backgroundColor: "#04060B",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 1. Background Hero Media */}
      {clipSrc ? (
        <OffthreadVideo
          src={resolveMedia(clipSrc)}
          startFrom={clipStartFrom}
          muted
          style={mediaStyle}
        />
      ) : imageSrc ? (
        <Img src={resolveMedia(imageSrc)} style={mediaStyle} />
      ) : null}

      {/* 2. Top/Bottom Readability Scrim + Peripheral Threat Glow (center eyes stay bright) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: scrimOpacity,
          background: `
            radial-gradient(circle at 50% 48%, transparent 28%, ${accentColor}26 68%, rgba(3, 5, 10, 0.88) 100%),
            linear-gradient(180deg, rgba(3, 5, 10, 0.82) 0%, rgba(3, 5, 10, 0.56) 24%, rgba(3, 5, 10, 0.04) 44%, rgba(3, 5, 10, 0.22) 72%, rgba(3, 5, 10, 0.94) 100%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* 3. Subtle Comic Energy Rim Lines & Edge Border */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          boxShadow: `inset 0 0 ${Math.round(110 * scrimOpacity)}px rgba(0, 0, 0, ${(0.85 * scrimOpacity).toFixed(2)}), inset 0 0 34px ${accentColor}AA`,
          border: `6px solid ${accentColor}CC`,
          pointerEvents: "none",
          zIndex: 18,
        }}
      />

      {/* 4. Target Reticle & Curved CTR Arrow Layer */}
      {(spotlight || arrow) && (
        <svg
          width="1080"
          height="1920"
          viewBox="0 0 1080 1920"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 32,
          }}
        >
          <defs>
            <marker
              id="thumb-ctr-arrowhead"
              markerWidth="10"
              markerHeight="10"
              refX="6"
              refY="5"
              orient="auto"
            >
              <path
                d="M 0 0.5 L 9.5 5 L 0 9.5 Z"
                fill={arrow?.color || highlightColor}
                stroke="#05070B"
                strokeWidth="1.2"
              />
            </marker>
          </defs>

          {spotlight && (
            <g>
              <circle
                cx={spotlight.x}
                cy={safeSpotlightY}
                r={(spotlight.radius ?? 120) + 12}
                fill="none"
                stroke="#04060B"
                strokeWidth="18"
                opacity="0.72"
              />
              <circle
                cx={spotlight.x}
                cy={safeSpotlightY}
                r={spotlight.radius ?? 120}
                fill="none"
                stroke={spotlight.color || highlightColor}
                strokeWidth="9"
                strokeDasharray="24 14"
              />
              <circle
                cx={spotlight.x}
                cy={safeSpotlightY}
                r={(spotlight.radius ?? 120) - 18}
                fill="none"
                stroke={accentColor}
                strokeWidth="4"
                opacity="0.9"
              />
            </g>
          )}

          {arrow && (
            <g>
              <path
                d={`M ${arrow.x1} ${arrow.y1} Q ${arrow.cx} ${arrow.cy} ${arrow.x2} ${arrow.y2}`}
                fill="none"
                stroke="#04060B"
                strokeWidth={(arrow.strokeWidth ?? 14) + 12}
                strokeLinecap="round"
                opacity="0.88"
              />
              <path
                d={`M ${arrow.x1} ${arrow.y1} Q ${arrow.cx} ${arrow.cy} ${arrow.x2} ${arrow.y2}`}
                fill="none"
                stroke={arrow.color || highlightColor}
                strokeWidth={arrow.strokeWidth ?? 14}
                strokeLinecap="round"
                markerEnd="url(#thumb-ctr-arrowhead)"
              />
            </g>
          )}
        </svg>
      )}

      {showSpotlightLabel && spotlight?.label && (
        <div
          style={{
            position: "absolute",
            left: Math.max(64, Math.min(700, spotlight.x - 165)),
            top: Math.min(feedSafe ? 1280 : 1680, safeSpotlightY + (spotlight.radius ?? 120) + 14),
            backgroundColor: accentColor,
            border: `3.5px solid ${highlightColor}`,
            borderRadius: 12,
            padding: "6px 18px",
            boxShadow: "0 10px 26px rgba(0, 0, 0, 0.92)",
            zIndex: 35,
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: uiFont,
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: "1px",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {spotlight.label}
          </span>
        </div>
      )}

      {/* 5. Top Viral Headline + Urgent Stamp (placed below YT Home feed top crop & New/... chrome) */}
      <div
        style={{
          position: "absolute",
          top: effectiveTopOffset,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
          zIndex: 42,
          pointerEvents: "none",
        }}
      >
        {showTopBadge && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              backgroundColor: "rgba(8, 12, 20, 0.92)",
              border: `3px solid ${accentColor}`,
              borderRadius: 999,
              padding: "9px 28px",
              boxShadow: `0 10px 26px rgba(0, 0, 0, 0.88), 0 0 24px ${accentColor}66`,
            }}
          >
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: "50%",
                backgroundColor: accentColor,
                boxShadow: `0 0 14px ${accentColor}`,
              }}
            />
            <span
              style={{
                fontFamily: uiFont,
                fontWeight: 900,
                fontSize: 32,
                letterSpacing: "1.4px",
                color: "#FFFFFF",
                whiteSpace: "nowrap",
              }}
            >
              {liveBadge}
            </span>
          </div>
        )}

        <div
          style={{
            fontFamily: displayFont,
            fontWeight: 900,
            fontSize: headlineFontSize,
            lineHeight: 1.18,
            paddingTop: 6,
            paddingBottom: 6,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "16px #04060B",
            paintOrder: "stroke fill",
            textShadow: "0 14px 34px rgba(0, 0, 0, 0.98)",
          }}
        >
          {renderHighlightedHeadline(headline, headlineAccent, highlightColor)}
        </div>

        {showStamp && (
          <div
            style={{
              transform: "rotate(-2.8deg)",
              backgroundColor: accentColor,
              border: `5px solid ${highlightColor}`,
              borderRadius: 20,
              padding: "12px 40px",
              boxShadow: `0 0 44px ${accentColor}CC, 0 18px 38px rgba(0, 0, 0, 0.95)`,
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: displayFont,
                fontWeight: 900,
                fontSize: 56,
                lineHeight: 1.24,
                paddingTop: 2,
                paddingBottom: 2,
                color: "#FFFFFF",
                textShadow: "0 4px 10px rgba(0, 0, 0, 0.65)",
                whiteSpace: "nowrap",
              }}
            >
              {stampText}
            </span>
          </div>
        )}
      </div>

      {/* 6. Lower Curiosity-Gap Strip (disabled by default when feedSafe=true so YT title bar stays clear) */}
      {showBottomHook && (
        <div
          style={{
            position: "absolute",
            bottom: bottomOffsetPx,
            left: 52,
            right: 52,
            display: "flex",
            justifyContent: "center",
            zIndex: 42,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(6, 9, 16, 0.94)",
              border: `4.5px solid ${highlightColor}`,
              borderRadius: 20,
              padding: "14px 36px",
              boxShadow: `0 0 36px ${highlightColor}55, 0 16px 40px rgba(0, 0, 0, 0.95)`,
            }}
          >
            <span
              style={{
                display: "inline-block",
                fontFamily: displayFont,
                fontWeight: 900,
                fontSize: 50,
                lineHeight: 1.26,
                color: highlightColor,
                textShadow: "0 4px 12px rgba(0, 0, 0, 0.9)",
                whiteSpace: "nowrap",
              }}
            >
              {bottomHook}
            </span>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
