import React from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { PlaySquare } from "lucide-react";

export interface VisualOverlaysProps {
  title?: string;
  topic?: string;
  accentColor?: string;
  showProgressBar?: boolean;
  showWatermark?: boolean;
  isShort?: boolean;
}

export const VisualOverlays: React.FC<VisualOverlaysProps> = ({
  topic,
  accentColor = "#F59E0B",
  showProgressBar = true,
  showWatermark = true,
  isShort = true,
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Progress percentage (0% to 100%)
  const progressPercent = interpolate(
    frame,
    [0, durationInFrames],
    [0, 100],
    { extrapolateRight: "clamp" }
  );

  // Safe Zone Coordinates for YouTube Shorts (1080x1920):
  // - Top Safe Margin for watermarks: 150px (to clear mobile top-left controls)
  // - Right Safe Margin: 210px (to clear YouTube Like/Comment/Share column)
  const watermarkTop = isShort ? 150 : 40;
  const topSafeOffset = isShort ? 295 : 40;
  const rightSafeOffset = isShort ? 210 : 50;
  const leftSafeOffset = isShort ? 48 : 50;

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {/* 1. TOP PROGRESS BAR */}
      {showProgressBar && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: isShort ? 8 : 6,
            background: "rgba(255, 255, 255, 0.15)",
            zIndex: 60,
          }}
        >
          <div
            style={{
              width: `${progressPercent}%`,
              height: "100%",
              background: `linear-gradient(90deg, #3B82F6, ${accentColor})`,
              boxShadow: `0 0 16px ${accentColor}`,
            }}
          />
        </div>
      )}

      {/* 2. TOP SAFE ZONE PILL */}
      {topic && (
        <div
          style={{
            position: "absolute",
            top: topSafeOffset,
            left: leftSafeOffset,
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(15, 23, 42, 0.8)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(12px)",
            padding: "8px 20px",
            borderRadius: 30,
            boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: accentColor,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          <span
            style={{
              color: "#FFFFFF",
              fontSize: isShort ? 20 : 18,
              fontWeight: 800,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
            }}
          >
            {topic}
          </span>
        </div>
      )}

      {/* 3. CHANNEL WATERMARK (Moved to top: 150px with dark drop shadow) */}
      {showWatermark && (
        <div
          style={{
            position: "absolute",
            top: watermarkTop,
            left: 60,
            display: "flex",
            alignItems: "center",
            gap: 10,
            filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.85))",
          }}
        >
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: "#FF9F1C",
              boxShadow: "0 0 12px #FF9F1C",
            }}
          />
          <span
            style={{
              color: "#FFFFFF",
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: "3px",
              textTransform: "uppercase",
              textShadow: "0 2px 10px rgba(0,0,0,0.95)",
              fontFamily: "sans-serif",
            }}
          >
            NOVEL FACTS
          </span>
        </div>
      )}
    </div>
  );
};
