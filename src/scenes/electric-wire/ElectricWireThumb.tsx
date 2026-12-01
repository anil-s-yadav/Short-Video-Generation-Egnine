import React from "react";
import { Zap } from "lucide-react";
import { Img, staticFile } from "remotion";
import { montserratFont } from "../../components/paper/fonts";

/**
 * ElectricWireThumb — High-CTR 9:16 (1080x1920) documentary poster for ElectricWireShort.
 */
export const ElectricWireThumb: React.FC = () => {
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
      {/* 1. Moody Rainy Night Street Backdrop */}
      <Img
        src={staticFile("electric-wire/cutouts/bg-rainy-road.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "brightness(0.55) contrast(1.2)",
        }}
      />

      {/* Crimson + Electric Cyan Rim Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 56%, rgba(34, 211, 238, 0.38) 0%, rgba(255, 59, 48, 0.25) 45%, rgba(4, 7, 14, 0.94) 86%)",
        }}
      />

      {/* Top Brand Pill */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 56,
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.88)",
          border: "2px solid rgba(34,211,238,0.45)",
          zIndex: 40,
        }}
      >
        <Zap size={24} color="#22D3EE" fill="#22D3EE" />
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 28,
            color: "#FFFFFF",
          }}
        >
          NOVEL FACTS
        </span>
      </div>

      {/* Top Viral Hook Headline */}
      <div
        style={{
          position: "absolute",
          top: 175,
          left: 36,
          right: 36,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 40,
        }}
      >
        <div
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 92,
            lineHeight: 1.0,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "10px #04060B",
            paintOrder: "stroke fill",
          }}
        >
          RUN = SHOCK?!
        </div>
        <div
          style={{
            marginTop: 14,
            transform: "rotate(-2.5deg)",
            backgroundColor: "#DC2626",
            border: "6px solid #FFFFFF",
            borderRadius: 20,
            padding: "12px 46px",
            boxShadow: "0 0 54px rgba(239, 68, 68, 0.9), 0 22px 46px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 66,
              color: "#FFFFFF",
            }}
          >
            STEP VOLTAGE
          </span>
        </div>
      </div>

      {/* Hero Lightning Runner Foreground Cutout */}
      <Img
        src={staticFile("electric-wire/cutouts/man-lightning.png")}
        style={{
          position: "absolute",
          top: 470,
          left: "50%",
          transform: "translateX(-50%)",
          width: 900,
          height: 1220,
          objectFit: "contain",
          filter: "drop-shadow(0 0 48px rgba(34,211,238,0.85)) drop-shadow(0 28px 50px rgba(0,0,0,0.95))",
          zIndex: 30,
        }}
      />

      {/* Clean Single-Line Bottom Strip */}
      <div
        style={{
          position: "absolute",
          bottom: 92,
          left: 48,
          right: 48,
          padding: "22px 28px",
          borderRadius: 24,
          backgroundColor: "rgba(6, 12, 22, 0.94)",
          border: "4px solid #22D3EE",
          boxShadow: "0 24px 54px rgba(0,0,0,0.95), 0 0 32px rgba(34,211,238,0.4)",
          display: "flex",
          justifyContent: "center",
          zIndex: 45,
        }}
      >
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 40,
            whiteSpace: "nowrap",
            color: "#FFFFFF",
          }}
        >
          11,000V RAIN WIRE  •  DO THIS INSTEAD
        </span>
      </div>
    </div>
  );
};
