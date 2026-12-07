import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Thumbnail for ChickenThaliShort.
 * Features the steaming Chicken Thali & smiling owner behind giant phone-legible Hindi hooks.
 */
export const ChickenThaliThumb: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#06080D",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <OffthreadVideo
        src={staticFile("180rs-chicken-thali/clips/01_hook_owner_thali.mp4")}
        startFrom={0}
        muted
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.06)",
          filter: "contrast(1.12) saturate(1.16)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(4, 6, 12, 0.88) 0%, rgba(4, 6, 12, 0.35) 36%, rgba(4, 6, 12, 0.14) 68%, rgba(4, 6, 12, 0.86) 100%)",
        }}
      />

      {/* Top Hindi Viral Hook */}
      <div
        style={{
          position: "absolute",
          top: 205,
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
            fontFamily: HINDI_FONT_FAMILY,
            fontWeight: 900,
            fontSize: 96,
            lineHeight: 1.18,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "14px #04060B",
            paintOrder: "stroke fill",
            textShadow: "0 12px 32px rgba(0,0,0,0.95)",
          }}
        >
          ₹180 में अनलिमिटेड?!
        </div>

        <div
          style={{
            transform: "rotate(-2deg)",
            backgroundColor: "#DC2626",
            border: "5px solid #FFFFFF",
            borderRadius: 22,
            padding: "14px 44px",
            boxShadow: "0 0 48px rgba(239, 68, 68, 0.88), 0 18px 40px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_FONT_FAMILY,
              fontWeight: 900,
              fontSize: 68,
              lineHeight: 1.24,
              color: "#FFFFFF",
            }}
          >
            3 किचन सीक्रेट! 🔥
          </span>
        </div>
      </div>

      {/* Bottom Profit Punch */}
      <div
        style={{
          position: "absolute",
          bottom: 135,
          left: 44,
          right: 44,
          display: "flex",
          justifyContent: "center",
          zIndex: 40,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(5, 150, 105, 0.96)",
            border: "4px solid #A7F3D0",
            borderRadius: 20,
            padding: "14px 40px",
            boxShadow: "0 14px 36px rgba(0,0,0,0.9)",
          }}
        >
          <span
            style={{
              fontFamily: HINDI_FONT_FAMILY,
              fontWeight: 900,
              fontSize: 58,
              lineHeight: 1.24,
              color: "#FFFFFF",
            }}
          >
            ₹80 शुद्ध मुनाफा / थाली!
          </span>
        </div>
      </div>
    </div>
  );
};
