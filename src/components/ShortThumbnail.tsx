import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import * as Icons from "lucide-react";
import { VideoProjectConfig } from "../types";

export const ShortThumbnail: React.FC<VideoProjectConfig> = ({
  title = "THE BIG TRAP",
  topic = "GTA 6 WARNING",
  theme,
  scenes,
}) => {
  const heroImage = scenes?.[0]?.broll || "gta-pc-trap/gta6_clip.mp4";
  const primary = theme?.primaryColor || "#3B82F6";
  const accent = theme?.accentColor || "#F59E0B";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0B0F19",
        fontFamily: theme?.fontFamily || "Montserrat, sans-serif",
        overflow: "hidden",
      }}
    >
      {/* Background Graphic / Image */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: `radial-gradient(circle at 50% 35%, #1E1B4B 0%, #070A12 100%)`,
        }}
      />

      {/* Hero Badge / Central Glow */}
      <div
        style={{
          position: "absolute",
          top: "28%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 500,
          height: 500,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${accent}44 0%, transparent 70%)`,
          filter: "blur(40px)",
        }}
      />

      {/* Central Attention Icon */}
      <div
        style={{
          position: "absolute",
          top: "28%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 220,
          height: 220,
          borderRadius: "50%",
          background: `linear-gradient(135deg, ${primary}, ${accent})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 0 80px ${accent}88`,
          border: "6px solid #FFFFFF",
        }}
      >
        <Icons.AlertTriangle size={120} color="#FFFFFF" strokeWidth={2.5} />
      </div>

      {/* Top Topic Tag */}
      <div
        style={{
          position: "absolute",
          top: 140,
          left: "50%",
          transform: "translateX(-50%)",
          background: "#EF4444",
          color: "#FFFFFF",
          padding: "16px 48px",
          borderRadius: 40,
          fontSize: 42,
          fontWeight: 900,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          boxShadow: "0 10px 30px rgba(239, 68, 68, 0.6)",
        }}
      >
        {topic}
      </div>

      {/* Main Massive Title */}
      <div
        style={{
          position: "absolute",
          bottom: 260,
          left: 0,
          width: "100%",
          padding: "0 60px",
          textAlign: "center",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <h1
          style={{
            fontSize: 92,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.1,
            margin: 0,
            textTransform: "uppercase",
            textShadow: "0 10px 40px rgba(0,0,0,0.9)",
            letterSpacing: "-0.02em",
          }}
        >
          {title}
        </h1>

        <div
          style={{
            display: "inline-block",
            alignSelf: "center",
            background: `linear-gradient(90deg, ${accent}, #EF4444)`,
            color: "#000000",
            padding: "14px 40px",
            borderRadius: 20,
            fontSize: 48,
            fontWeight: 900,
            textTransform: "uppercase",
            boxShadow: "0 15px 40px rgba(0,0,0,0.7)",
          }}
        >
          DO NOT BUY YET!
        </div>
      </div>

      {/* Cinematic Border Vignette */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          boxShadow: "inset 0 0 150px rgba(0,0,0,0.9)",
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};
