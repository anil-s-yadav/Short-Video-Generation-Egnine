import React from "react";
import { Img, staticFile } from "remotion";
import { HINDI_DISPLAY_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Hindi Thumbnail for AirplaneBleedHoleShort.
 */
export const AirplaneBleedHoleThumb: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#04070E",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <Img
        src={staticFile("airplane-hole-myth/clips/scene4-3layers.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.12)",
          filter: "contrast(1.12) saturate(1.15)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 48% 58%, rgba(34, 211, 238, 0.28) 0%, rgba(220, 38, 38, 0.22) 48%, rgba(4, 7, 14, 0.92) 88%)",
        }}
      />

      {/* Glowing pinhole target callout aligned directly onto scaled 1.12x pinhole */}
      <div
        style={{
          position: "absolute",
          left: 468,
          top: 1468,
          width: 92,
          height: 92,
          borderRadius: "50%",
          border: "6px solid #22D3EE",
          boxShadow: "0 0 36px #22D3EE, inset 0 0 22px rgba(34,211,238,0.5)",
          transform: "translate(-50%, -50%)",
          zIndex: 35,
        }}
      />

      {/* Viral Hook Hindi Header */}
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 44,
          right: 44,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          zIndex: 40,
        }}
      >
        <div
          style={{
            fontFamily: HINDI_DISPLAY_FONT,
            fontWeight: 900,
            fontSize: 94,
            lineHeight: 1.18,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "14px #04060B",
            paintOrder: "stroke fill",
            textShadow: "0 12px 30px rgba(0,0,0,0.95)",
          }}
        >
          यह छोटा छेद न हो तो?!
        </div>

        <div
          style={{
            transform: "rotate(-2deg)",
            backgroundColor: "#DC2626",
            border: "5px solid #FFFFFF",
            borderRadius: 20,
            padding: "14px 44px",
            boxShadow: "0 0 48px rgba(239, 68, 68, 0.9), 0 18px 40px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_DISPLAY_FONT,
              fontWeight: 900,
              fontSize: 64,
              lineHeight: 1.24,
              color: "#FFFFFF",
            }}
          >
            शीशा फट सकता है!
          </span>
        </div>
      </div>

      {/* Crisp bottom hook */}
      <div
        style={{
          position: "absolute",
          bottom: 130,
          left: 56,
          right: 56,
          padding: "20px 28px",
          borderRadius: 22,
          backgroundColor: "rgba(6, 12, 24, 0.94)",
          border: "4px solid #22D3EE",
          boxShadow: "0 20px 50px rgba(0,0,0,0.95), 0 0 28px rgba(34,211,238,0.45)",
          display: "flex",
          justifyContent: "center",
          zIndex: 45,
        }}
      >
        <span
          style={{
            fontFamily: HINDI_DISPLAY_FONT,
            fontWeight: 900,
            fontSize: 42,
            lineHeight: 1.25,
            color: "#FACC15",
            whiteSpace: "nowrap",
          }}
        >
          3 परतें  •  असली सेफ्टी साइंस
        </span>
      </div>
    </div>
  );
};
