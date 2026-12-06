import React from "react";
import { AbsoluteFill } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";

export const ChickenThaliThumb: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 42%, #7C2D12 0%, #1C0D08 46%, #05080F 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "160px 80px 260px",
        gap: 28,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(10, 18, 28, 0.84)",
          border: "3px solid #FACC15",
          borderRadius: 999,
          padding: "12px 42px",
          boxShadow: "0 14px 36px rgba(0,0,0,0.65)",
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontFamily: HINDI_FONT_FAMILY,
            fontWeight: 900,
            fontSize: 54,
            lineHeight: 1.35,
            color: "#FACC15",
          }}
        >
          ₹180 UNLIMITED?!
        </span>
      </div>

      <div
        style={{
          fontFamily: HINDI_FONT_FAMILY,
          fontWeight: 900,
          fontSize: 88,
          lineHeight: 1.3,
          textAlign: "center",
          color: "#FFFFFF",
          WebkitTextStroke: "14px #05080F",
          paintOrder: "stroke fill",
          textShadow: "0 12px 32px rgba(0, 0, 0, 0.9)",
        }}
      >
        3 किचन सीक्रेट
      </div>

      <div
        style={{
          backgroundColor: "rgba(34, 197, 94, 0.94)",
          border: "3px solid #FFFFFF",
          borderRadius: 20,
          padding: "10px 38px",
          boxShadow: "0 14px 32px rgba(0,0,0,0.6)",
        }}
      >
        <span
          style={{
            display: "inline-block",
            fontFamily: HINDI_FONT_FAMILY,
            fontWeight: 900,
            fontSize: 52,
            lineHeight: 1.35,
            color: "#04140B",
          }}
        >
          ₹80 मुनाफा / ग्राहक
        </span>
      </div>
    </AbsoluteFill>
  );
};
