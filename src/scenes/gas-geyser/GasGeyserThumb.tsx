import React from "react";
import { AlertTriangle } from "lucide-react";
import { Img, staticFile } from "remotion";
import { montserratFont } from "../../components/paper/fonts";

/**
 * GasGeyserThumb — High-CTR 9:16 (1080x1920) viral documentary poster for GasGeyserShort.
 * Built with chunky Montserrat 900 typography, dramatic crimson rim glow,
 * transparent prop cutouts (prop-gas-geyser + prop-person-dizzy), and Hinglish hook.
 */
export const GasGeyserThumb: React.FC = () => {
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
      {/* 1. Full-Bleed Moody Steamy Bathroom Backdrop */}
      <Img
        src={staticFile("gas-geyser/bg-bathroom-steamy.png")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.04)",
          filter: "brightness(0.46) contrast(1.25) saturate(1.15)",
        }}
      />

      {/* 2. Top & Bottom Spotlight Vignettes + Crimson Rim Lighting */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 38% 58%, rgba(255, 59, 48, 0.42) 0%, rgba(127, 29, 29, 0.25) 38%, rgba(4, 6, 12, 0.92) 86%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 620,
          background:
            "linear-gradient(to bottom, rgba(4, 6, 12, 0.96) 0%, rgba(4, 6, 12, 0.65) 58%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 540,
          background:
            "linear-gradient(to top, rgba(4, 6, 12, 0.98) 0%, rgba(4, 6, 12, 0.72) 55%, transparent 100%)",
        }}
      />

      {/* Subtle Tech Grid Lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(255, 59, 48, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 59, 48, 0.08) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          pointerEvents: "none",
        }}
      />

      {/* 3. Top Channel Pill */}
      <div
        style={{
          position: "absolute",
          top: 86,
          left: 56,
          display: "inline-flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 24px",
          borderRadius: 999,
          backgroundColor: "rgba(15, 23, 42, 0.85)",
          border: "2px solid rgba(255,255,255,0.22)",
          boxShadow: "0 10px 24px rgba(0,0,0,0.8)",
          zIndex: 40,
        }}
      >
        <div
          style={{
            width: 16,
            height: 16,
            borderRadius: "50%",
            backgroundColor: "#22C55E",
            boxShadow: "0 0 18px #22C55E",
          }}
        />
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 28,
            color: "#FFFFFF",
            letterSpacing: "1.5px",
          }}
        >
          NOVEL FACTS
        </span>
      </div>

      {/* 4. Top High-CTR Headline Stack */}
      <div
        style={{
          position: "absolute",
          top: 168,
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
            fontSize: 88,
            lineHeight: 1.0,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "10px #05070D",
            paintOrder: "stroke fill",
            textShadow: "0 12px 30px rgba(0,0,0,0.95)",
          }}
        >
          10 MINUTES =
        </div>

        <div
          style={{
            marginTop: 2,
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 144,
            lineHeight: 0.94,
            color: "#FACC15",
            textAlign: "center",
            WebkitTextStroke: "14px #05070D",
            paintOrder: "stroke fill",
            filter: "drop-shadow(0 0 36px rgba(250, 204, 21, 0.65)) drop-shadow(0 16px 34px rgba(0,0,0,0.95))",
          }}
        >
          BEHOSH?!
        </div>

        {/* Slanted Crimson Stamp Banner */}
        <div
          style={{
            marginTop: 22,
            transform: "rotate(-2.8deg)",
            backgroundColor: "#DC2626",
            border: "6px solid #FFFFFF",
            borderRadius: 20,
            padding: "14px 44px",
            boxShadow: "0 0 54px rgba(239, 68, 68, 0.9), 0 22px 46px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 58,
              color: "#FFFFFF",
              letterSpacing: "1px",
            }}
          >
            GAS GEYSER TRAP
          </span>
        </div>
      </div>

      {/* 5. Visual Hero Layer: Glowing Geyser Left + Dizzy Victim Right */}
      {/* Glowing Crimson Halo Behind Geyser */}
      <div
        style={{
          position: "absolute",
          top: 560,
          left: -40,
          width: 680,
          height: 760,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255, 59, 48, 0.72) 0%, rgba(255, 59, 48, 0.22) 48%, transparent 72%)",
          zIndex: 18,
          pointerEvents: "none",
        }}
      />

      {/* Transparent Gas Geyser Cutout (Left-Center) */}
      <Img
        src={staticFile("gas-geyser/prop-gas-geyser.png")}
        style={{
          position: "absolute",
          left: 18,
          top: 630,
          width: 495,
          height: 870,
          objectFit: "contain",
          transform: "rotate(-3deg)",
          filter: "drop-shadow(0 0 36px rgba(255, 59, 48, 0.75)) drop-shadow(0 28px 50px rgba(0,0,0,0.95))",
          zIndex: 24,
        }}
      />

      {/* Crimson-Amber Incomplete Burn Glow Over Geyser Flame Window */}
      <div
        style={{
          position: "absolute",
          left: 220,
          top: 1030,
          width: 96,
          height: 96,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(255, 87, 34, 0.85) 0%, rgba(255, 59, 48, 0.45) 55%, transparent 78%)",
          mixBlendMode: "screen",
          pointerEvents: "none",
          zIndex: 26,
        }}
      />

      {/* Toxic Red CO Circle Emblem */}
      <div
        style={{
          position: "absolute",
          top: 635,
          left: 345,
          width: 210,
          height: 210,
          borderRadius: "50%",
          background: "radial-gradient(circle, #991B1B 0%, #450A0A 75%)",
          border: "8px solid #FFAE00",
          boxShadow: "0 0 48px rgba(255, 59, 48, 0.9), 0 18px 36px rgba(0,0,0,0.9)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: "rotate(10deg)",
          zIndex: 35,
        }}
      >
        <AlertTriangle size={40} color="#FFAE00" strokeWidth={3} />
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 78,
            lineHeight: 0.95,
            color: "#FFFFFF",
          }}
        >
          CO
        </span>
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 22,
            color: "#FFAE00",
          }}
        >
          POISON
        </span>
      </div>

      {/* Large Dizzy Victim Portrait Overlapping Foreground Right */}
      <Img
        src={staticFile("gas-geyser/prop-person-dizzy.png")}
        style={{
          position: "absolute",
          right: -75,
          top: 560,
          width: 780,
          height: 1220,
          objectFit: "contain",
          objectPosition: "bottom center",
          WebkitMaskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, black 80%, transparent 100%)",
          filter: "drop-shadow(-18px 0 38px rgba(0,0,0,0.92)) contrast(1.12)",
          zIndex: 30,
        }}
      />

      {/* 6. Bold Single-Line Bottom Curiosity Hook Strip */}
      <div
        style={{
          position: "absolute",
          bottom: 92,
          left: 44,
          right: 44,
          padding: "24px 28px",
          borderRadius: 24,
          backgroundColor: "rgba(9, 13, 24, 0.94)",
          border: "4px solid #FF3B30",
          boxShadow: "0 24px 54px rgba(0,0,0,0.95), 0 0 36px rgba(255,59,48,0.42)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 45,
        }}
      >
        <span
          style={{
            fontFamily: montserratFont,
            fontWeight: 900,
            fontSize: 38,
            whiteSpace: "nowrap",
            color: "#FFFFFF",
            textAlign: "center",
          }}
        >
          NO SMOKE  •  NO SMELL  •  SILENT DEATH
        </span>
      </div>
    </div>
  );
};
