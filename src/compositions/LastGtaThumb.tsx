import React from "react";
import { Img, staticFile } from "remotion";
import { antonFont, bebasFont, montserratFont } from "../scenes/last-gta/fonts";

export const LastGtaThumb: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#05070E",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 1. Full-Bleed AI-Generated Super-Engaging Cinema Poster Background */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: "scale(1.02)",
          transformOrigin: "center center",
          filter: "contrast(1.22) saturate(1.28) brightness(0.88)",
        }}
      >
        <Img
          src={staticFile("last-gta/generated-thumb-bg.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* 2. Heavy Cinema Poster Vignette & Neon Rim Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.6) 75%, rgba(0,0,0,0.92) 100%)",
        }}
      />
      {/* Top & Bottom Cinematic Shadow Gradients */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 500,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 600,
          background: "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)",
        }}
      />

      {/* 3. Safe-Zone Channel Mark at Top (top: 150px) */}
      <div
        style={{
          position: "absolute",
          top: 150,
          left: 60,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 20,
          filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.9))",
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: "#FF9F1C",
            boxShadow: "0 0 16px #FF9F1C",
          }}
        />
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 34,
            letterSpacing: "4px",
            color: "#FFFFFF",
            textTransform: "uppercase",
            textShadow: "0 2px 10px rgba(0,0,0,0.95)",
          }}
        >
          NOVEL FACTS SPECIAL
        </span>
      </div>

      {/* 4. Center Poster Titles (Super Attractive & High-Retention) */}
      <div
        style={{
          position: "absolute",
          top: 280,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 30,
        }}
      >
        {/* HUGE GLOWING GOLD CONDENSED "GTA 6" */}
        <div
          style={{
            fontFamily: antonFont,
            fontSize: 230,
            lineHeight: 0.85,
            letterSpacing: "4px",
            color: "#FACC15",
            textTransform: "uppercase",
            textAlign: "center",
            textShadow:
              "0 0 60px rgba(250, 204, 21, 0.9), 0 0 120px rgba(234, 179, 8, 0.6), 0 15px 40px rgba(0,0,0,0.95)",
            WebkitTextStroke: "6px #000000",
            paintOrder: "stroke fill",
          }}
        >
          GTA 6
        </div>

        {/* TILTED CRIMSON SLAM BANNER: "THE LAST GTA?" */}
        <div
          style={{
            marginTop: 35,
            transform: "rotate(-6deg)",
            backgroundColor: "rgba(220, 38, 38, 0.95)",
            border: "8px solid #FEE2E2",
            borderRadius: 22,
            padding: "16px 54px",
            boxShadow:
              "0 0 70px rgba(239, 68, 68, 0.95), 0 25px 50px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              fontFamily: antonFont,
              fontSize: 92,
              letterSpacing: "5px",
              color: "#FFFFFF",
              textTransform: "uppercase",
              textShadow: "0 4px 15px rgba(0,0,0,0.95)",
            }}
          >
            THE LAST GTA?
          </span>
        </div>

        {/* CRACKED / FADED "GTA 7 · 2040?" */}
        <div
          style={{
            marginTop: 70,
            display: "flex",
            alignItems: "center",
            gap: 20,
            backgroundColor: "rgba(15, 23, 42, 0.88)",
            border: "3px dashed #38BDF8",
            borderRadius: 18,
            padding: "14px 48px",
            boxShadow: "0 0 40px rgba(56, 189, 248, 0.5)",
          }}
        >
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 66,
              letterSpacing: "6px",
              color: "#38BDF8",
              textTransform: "uppercase",
              textShadow: "0 0 25px #38BDF8",
            }}
          >
            GTA 7 · 2040?
          </span>
        </div>
      </div>

      {/* 5. Bottom Cinema Distressed Banner: "END OF AN ERA?" */}
      <div
        style={{
          position: "absolute",
          bottom: 180,
          left: 50,
          right: 50,
          display: "flex",
          justifyContent: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.9)",
            border: "4px solid #FF9F1C",
            borderRadius: 20,
            padding: "20px 30px",
            textAlign: "center",
            boxShadow: "0 0 55px rgba(255, 159, 28, 0.7), 0 15px 35px rgba(0,0,0,0.9)",
          }}
        >
          <div
            style={{
              fontFamily: bebasFont,
              fontSize: 68,
              letterSpacing: "8px",
              color: "#FF9F1C",
              textTransform: "uppercase",
              textShadow: "0 0 30px rgba(255, 159, 28, 0.9)",
            }}
          >
            END OF AN ERA?
          </div>
          <div
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 26,
              color: "#F8FAFC",
              letterSpacing: "3px",
              marginTop: 6,
              textTransform: "uppercase",
              textShadow: "0 2px 8px rgba(0,0,0,0.9)",
            }}
          >
            THE 13-YEAR TRAP EXPLAINED
          </div>
        </div>
      </div>
    </div>
  );
};
