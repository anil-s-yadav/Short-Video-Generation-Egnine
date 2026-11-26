import React from "react";
import { Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRollType } from "../types";

export interface BRollLayerProps {
  src?: string;
  type?: BRollType;
  primaryColor?: string;
}

export const BRollLayer: React.FC<BRollLayerProps> = ({
  src,
  type = "image",
  primaryColor = "#3B82F6",
}) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  // Subtle Ken Burns slow zoom (1.00 -> 1.12)
  const scale = interpolate(frame, [0, durationInFrames], [1.0, 1.12], {
    extrapolateRight: "clamp",
  });

  const panY = interpolate(frame, [0, durationInFrames], [0, -15], {
    extrapolateRight: "clamp",
  });

  const isVideo = type === "video" || (src && (src.endsWith(".mp4") || src.endsWith(".webm") || src.endsWith(".mov")));

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#0B0F19",
      }}
    >
      {/* Visual Media */}
      {src && isVideo ? (
        <OffthreadVideo
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale})`,
          }}
        />
      ) : src ? (
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${scale}) translateY(${panY}px)`,
          }}
        />
      ) : (
        /* Abstract dynamic backdrop if no b-roll media provided */
        <div
          style={{
            width: "100%",
            height: "100%",
            background: `radial-gradient(circle at 30% 40%, ${primaryColor}22 0%, #0B0F19 80%)`,
          }}
        />
      )}

      {/* Cinematic dark contrast overlays */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(180deg, rgba(11,15,25,0.7) 0%, rgba(11,15,25,0.3) 40%, rgba(11,15,25,0.85) 100%)",
        }}
      />
    </div>
  );
};
