import React from "react";
import { interpolate, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HalftoneFilter } from "./HalftoneFilter";
import { bebasFont } from "./fonts";

type TapeCorner = "topLeft" | "topRight" | "bottomLeft" | "bottomRight" | "topCenter";

export interface TornPaperCardProps {
  children: React.ReactNode;
  width?: number;
  height?: number;
  rotate?: number;
  seed?: number;
  paperColor?: string;
  borderThickness?: number;
  tapeCorners?: TapeCorner[];
  tapeColor?: string;
  showPin?: boolean;
  pinColor?: string;
  halftone?: boolean;
  halftoneTint?: "warm" | "emerald" | "crimson" | "none";
  label?: string;
  labelColor?: string;
  enterDelay?: number;
  enterFrom?: "bottom" | "left" | "right" | "top" | "pop";
  wiggle?: boolean;
  style?: React.CSSProperties;
}

function buildTornPolygon(seed: number, insetPct: number, pointsPerEdge = 16): string {
  let s = (seed + 1) * 9301 + 49297;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };

  const pts: string[] = [];
  const lo = insetPct;
  const hi = 100 - insetPct;

  for (let i = 0; i < pointsPerEdge; i++) {
    const t = i / pointsPerEdge;
    const x = lo + t * (hi - lo);
    const y = lo + (rand() - 0.5) * 2.2;
    pts.push(`${x.toFixed(1)}% ${Math.max(0, y).toFixed(1)}%`);
  }
  for (let i = 0; i < pointsPerEdge; i++) {
    const t = i / pointsPerEdge;
    const x = hi + (rand() - 0.5) * 2.2;
    const y = lo + t * (hi - lo);
    pts.push(`${Math.min(100, x).toFixed(1)}% ${y.toFixed(1)}%`);
  }
  for (let i = 0; i < pointsPerEdge; i++) {
    const t = i / pointsPerEdge;
    const x = hi - t * (hi - lo);
    const y = hi + (rand() - 0.5) * 2.2;
    pts.push(`${x.toFixed(1)}% ${Math.min(100, y).toFixed(1)}%`);
  }
  for (let i = 0; i < pointsPerEdge; i++) {
    const t = i / pointsPerEdge;
    const x = lo + (rand() - 0.5) * 2.2;
    const y = hi - t * (hi - lo);
    pts.push(`${Math.max(0, x).toFixed(1)}% ${y.toFixed(1)}%`);
  }

  return `polygon(${pts.join(", ")})`;
}

const MaskingTapeStrip: React.FC<{ corner: TapeCorner; color: string }> = ({
  corner,
  color,
}) => {
  const posStyle: React.CSSProperties =
    corner === "topLeft"
      ? { top: -12, left: -24, rotate: "-34deg" }
      : corner === "topRight"
      ? { top: -12, right: -24, rotate: "32deg" }
      : corner === "bottomLeft"
      ? { bottom: -12, left: -24, rotate: "28deg" }
      : corner === "bottomRight"
      ? { bottom: -12, right: -24, rotate: "-30deg" }
      : { top: -18, left: "50%", translate: "-50% 0px", rotate: "-2deg" };

  return (
    <div
      style={{
        position: "absolute",
        width: 122,
        height: 36,
        backgroundColor: color,
        opacity: 0.9,
        clipPath:
          "polygon(4% 0%, 96% 2%, 93% 24%, 99% 50%, 94% 78%, 97% 100%, 2% 98%, 6% 74%, 0% 48%, 5% 22%)",
        boxShadow: "0 4px 10px rgba(0,0,0,0.45)",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0px, transparent 3px, rgba(0,0,0,0.04) 6px)",
        zIndex: 25,
        pointerEvents: "none",
        ...posStyle,
      }}
    />
  );
};

const TornPaperCardInner: React.FC<Omit<TornPaperCardProps, "enterDelay">> = ({
  children,
  width = 820,
  height = 460,
  rotate = -1.5,
  seed = 1,
  paperColor = "#EFE6D5",
  borderThickness = 18,
  tapeCorners = ["topLeft", "bottomRight"],
  tapeColor = "#D6C29F",
  showPin = false,
  pinColor = "#E11D48",
  halftone = false,
  halftoneTint = "warm",
  label,
  labelColor = "#0D0D10",
  enterFrom = "pop",
  wiggle = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entry = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 170, mass: 0.75 },
  });

  const outerPoly = React.useMemo(() => buildTornPolygon(seed, 1.2, 18), [seed]);
  const innerPoly = React.useMemo(() => buildTornPolygon(seed + 99, 1.4, 16), [seed]);

  const stepFrames = Math.max(1, Math.round(fps / 10));
  const step = Math.floor(frame / stepFrames);
  const stepJitterRot = wiggle ? Math.sin(step * 3.3 + seed) * 0.45 : 0;
  const stepJitterY = wiggle ? Math.cos(step * 2.1 + seed) * 2.5 : 0;

  let tx = 0;
  let ty = stepJitterY;
  let sc = 1;
  if (enterFrom === "bottom") ty += interpolate(entry, [0, 1], [320, 0]);
  else if (enterFrom === "top") ty += interpolate(entry, [0, 1], [-320, 0]);
  else if (enterFrom === "left") tx += interpolate(entry, [0, 1], [-480, 0]);
  else if (enterFrom === "right") tx += interpolate(entry, [0, 1], [480, 0]);
  else sc = interpolate(entry, [0, 1], [0.72, 1]);

  const opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  const outerW = width + borderThickness * 2;
  const outerH = height + borderThickness * 2 + (label ? 56 : 0);

  return (
    <div
      style={{
        position: "relative",
        width: outerW,
        height: outerH,
        translate: `${tx}px ${ty}px`,
        scale: sc,
        rotate: `${rotate + stepJitterRot}deg`,
        opacity,
        filter: "drop-shadow(0px 22px 26px rgba(0,0,0,0.85))",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: paperColor,
          clipPath: outerPoly,
          backgroundImage:
            "radial-gradient(rgba(13,13,16,0.06) 1px, transparent 1px), linear-gradient(145deg, rgba(255,255,255,0.28) 0%, rgba(13,13,16,0.08) 100%)",
          backgroundSize: "18px 18px, 100% 100%",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: borderThickness,
          left: borderThickness,
          width,
          height,
          backgroundColor: "#0D0D10",
          clipPath: innerPoly,
          overflow: "hidden",
        }}
      >
        {children}
        {halftone && <HalftoneFilter tint={halftoneTint} />}
      </div>

      {label && (
        <div
          style={{
            position: "absolute",
            bottom: 12,
            left: borderThickness,
            right: borderThickness,
            height: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
          }}
        >
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 38,
              letterSpacing: "4px",
              color: labelColor,
              textTransform: "uppercase",
            }}
          >
            {label}
          </span>
        </div>
      )}

      {tapeCorners.map((c, i) => (
        <MaskingTapeStrip key={i} corner={c} color={tapeColor} />
      ))}

      {showPin && (
        <svg
          width="48"
          height="48"
          viewBox="0 0 48 48"
          style={{
            position: "absolute",
            top: -18,
            left: "50%",
            translate: "-50% 0px",
            zIndex: 30,
            filter: "drop-shadow(3px 6px 5px rgba(0,0,0,0.7))",
          }}
        >
          <circle cx="24" cy="24" r="15" fill={pinColor} stroke="#0D0D10" strokeWidth="2.5" />
          <circle cx="22" cy="20" r="9" fill="#FB7185" opacity="0.65" />
          <circle cx="19" cy="17" r="3.5" fill="#FFFFFF" opacity="0.9" />
        </svg>
      )}
    </div>
  );
};

/**
 * Wraps content inside a jagged torn paper frame. When enterDelay > 0, wraps
 * in a Remotion <Sequence from={enterDelay} layout="none"> so nested <OffthreadVideo>
 * clips start cleanly at local frame 0 (matching trimBefore accurately).
 */
export const TornPaperCard: React.FC<TornPaperCardProps> = ({
  enterDelay = 0,
  ...rest
}) => {
  if (enterDelay > 0) {
    return (
      <Sequence from={enterDelay} layout="none">
        <TornPaperCardInner {...rest} />
      </Sequence>
    );
  }
  return <TornPaperCardInner {...rest} />;
};
