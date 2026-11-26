import React from "react";
import { Img, staticFile } from "remotion";
import { antonFont, bebasFont, montserratFont } from "../components/paper/fonts";

/**
 * DoomMaskThumb — High-CTR 9:16 (1080x1920) cinema-poster thumbnail for DoomMaskShort.
 * Pairs AI-generated dark titanium mask & $100 bills poster art with razor-sharp
 * condensed typography and investigative paper-stamp badges.
 */
export const DoomMaskThumb: React.FC = () => {
  return (
    <div
      style={{
        width: 1080,
        height: 1920,
        backgroundColor: "#06080A",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 1. Full-Bleed AI-Generated 9:16 Cinema Poster Artwork */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          scale: 1.02,
          filter: "contrast(1.18) saturate(1.22) brightness(0.95)",
        }}
      >
        <Img
          src={staticFile("doom-mask/thumb-bg.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>

      {/* 2. Top & Bottom Moody Spotlight Vignettes for Maximum Text Pop */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 520,
          background:
            "linear-gradient(to bottom, rgba(5,7,10,0.92) 0%, rgba(5,7,10,0.55) 55%, transparent 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 680,
          background:
            "linear-gradient(to top, rgba(5,7,10,0.96) 0%, rgba(5,7,10,0.68) 58%, transparent 100%)",
        }}
      />

      {/* 3. Subtle Channel Mark (Safe-Zone Top-Left) */}
      <div
        style={{
          position: "absolute",
          top: 96,
          left: 56,
          display: "flex",
          alignItems: "center",
          gap: 12,
          zIndex: 20,
          filter: "drop-shadow(0 3px 10px rgba(0,0,0,0.95))",
        }}
      >
        <div
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            backgroundColor: "#10B981",
            boxShadow: "0 0 18px #10B981",
          }}
        />
        <span
          style={{
            fontFamily: bebasFont,
            fontSize: 34,
            letterSpacing: "4px",
            color: "#EFE6D5",
            textTransform: "uppercase",
          }}
        >
          NOVEL FACTS // CASE DOOM
        </span>
      </div>

      {/* 4. Top Poster Title Stack (Leaves Face & Glowing Eyes Uncovered) */}
      <div
        style={{
          position: "absolute",
          top: 155,
          left: 40,
          right: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          zIndex: 30,
        }}
      >
        <div
          style={{
            fontFamily: antonFont,
            fontSize: 196,
            lineHeight: 0.88,
            letterSpacing: "3px",
            color: "#FACC15",
            textTransform: "uppercase",
            textAlign: "center",
            WebkitTextStroke: "10px #06080A",
            paintOrder: "stroke fill",
            textShadow:
              "0 0 55px rgba(250, 204, 21, 0.78), 0 14px 36px rgba(0,0,0,0.98)",
          }}
        >
          $100M MASK
        </div>

        {/* Tilted High-Contrast Crimson Stamp Badge */}
        <div
          style={{
            marginTop: 18,
            rotate: "-3.5deg",
            backgroundColor: "rgba(225, 29, 72, 0.96)",
            border: "6px solid #EFE6D5",
            padding: "10px 44px",
            boxShadow:
              "0 0 55px rgba(225, 29, 72, 0.85), 0 20px 42px rgba(0,0,0,0.95)",
          }}
        >
          <span
            style={{
              fontFamily: antonFont,
              fontSize: 72,
              letterSpacing: "4px",
              color: "#FFFFFF",
              textTransform: "uppercase",
              textShadow: "0 4px 14px rgba(0,0,0,0.95)",
            }}
          >
            NEVER COMES OFF?!
          </span>
        </div>
      </div>

      {/* 5. Bottom Investigative Hook Card (Clear of Mask & Eyes) */}
      <div
        style={{
          position: "absolute",
          bottom: 145,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          zIndex: 30,
        }}
      >
        {/* Torn-Style Sealed Warning Strip */}
        <div
          style={{
            rotate: "2.5deg",
            backgroundColor: "#0D1512",
            border: "3px solid #10B981",
            padding: "8px 34px",
            boxShadow: "0 0 36px rgba(16, 185, 129, 0.55), 0 12px 24px rgba(0,0,0,0.9)",
          }}
        >
          <span
            style={{
              fontFamily: bebasFont,
              fontSize: 44,
              letterSpacing: "5px",
              color: "#34D399",
              textTransform: "uppercase",
            }}
          >
            0% FACE REVEAL IN DOOMSDAY
          </span>
        </div>

        {/* Primary Curiosity Question Box */}
        <div
          style={{
            width: "100%",
            backgroundColor: "rgba(9, 12, 16, 0.92)",
            border: "5px solid #F59E0B",
            padding: "24px 30px",
            textAlign: "center",
            boxShadow:
              "0 0 60px rgba(245, 158, 11, 0.55), 0 22px 45px rgba(0,0,0,0.98)",
          }}
        >
          <div
            style={{
              fontFamily: antonFont,
              fontSize: 78,
              lineHeight: 1.0,
              letterSpacing: "2px",
              color: "#FFFFFF",
              textTransform: "uppercase",
              WebkitTextStroke: "4px #06080A",
              paintOrder: "stroke fill",
            }}
          >
            WHY WON&apos;T RDJ REMOVE IT?
          </div>
          <div
            style={{
              fontFamily: montserratFont,
              fontWeight: 900,
              fontSize: 28,
              color: "#FACC15",
              letterSpacing: "4px",
              marginTop: 10,
              textTransform: "uppercase",
            }}
          >
            MARVEL&apos;S GENIUS SECRET EXPLAINED
          </div>
        </div>
      </div>
    </div>
  );
};
