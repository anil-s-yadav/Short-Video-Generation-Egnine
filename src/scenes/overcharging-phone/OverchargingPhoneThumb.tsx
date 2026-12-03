import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { HINDI_DISPLAY_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Hindi Thumbnail for OverchargingPhoneShort.
 */
export const OverchargingPhoneThumb: React.FC = () => {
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
      <OffthreadVideo
        src={staticFile("overcharging-phone/clips/clip1-hook.mp4")}
        startFrom={84}
        muted
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.06)",
          filter: "contrast(1.12) saturate(1.15)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 56%, rgba(239, 68, 68, 0.16) 0%, rgba(4, 7, 14, 0.9) 86%)",
        }}
      />

      {/* Top Hindi Viral Hook */}
      <div
        style={{
          position: "absolute",
          top: 225,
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
            fontSize: 92,
            lineHeight: 1.2,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "14px #04060B",
            paintOrder: "stroke fill",
            textShadow: "0 12px 30px rgba(0,0,0,0.95)",
          }}
        >
          रात भर चार्ज = ख़तरा?!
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
              fontSize: 68,
              lineHeight: 1.24,
              color: "#FFFFFF",
            }}
          >
            100% का असली सच!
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
          border: "4px solid #4ADE80",
          boxShadow: "0 20px 50px rgba(0,0,0,0.95), 0 0 28px rgba(74,222,128,0.45)",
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
            color: "#4ADE80",
            whiteSpace: "nowrap",
          }}
        >
          80% लिमिट  •  बैटरी सेफ्टी साइंस
        </span>
      </div>
    </div>
  );
};
