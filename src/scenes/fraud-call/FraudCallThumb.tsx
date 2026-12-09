import React from "react";
import { OffthreadVideo, staticFile } from "remotion";
import { HINDI_CAPTION_FONT, HUD_UI_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Thumbnail Still for FraudCallShort.
 */
export const FraudCallThumb: React.FC = () => {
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
        src={staticFile("fraud-call/clips/01_frame0_trap_call.mp4")}
        startFrom={36}
        muted
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: "scale(1.08)",
          transformOrigin: "center 42%",
          filter: "contrast(1.12) saturate(1.15)",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(4, 6, 12, 0.88) 0%, rgba(4, 6, 12, 0.30) 36%, rgba(4, 6, 12, 0.16) 66%, rgba(4, 6, 12, 0.88) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 230,
          left: 56,
          right: 56,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
          zIndex: 40,
        }}
      >
        <div
          style={{
            fontFamily: HINDI_CAPTION_FONT,
            fontWeight: 900,
            fontSize: 94,
            lineHeight: 1.24,
            color: "#FFFFFF",
            textAlign: "center",
            WebkitTextStroke: "14px #04060B",
            paintOrder: "stroke fill",
            textShadow: "0 12px 32px rgba(0, 0, 0, 0.95)",
          }}
        >
          &apos;हेलो&apos; मत बोलना!
        </div>

        <div
          style={{
            transform: "rotate(-3deg)",
            backgroundColor: "rgba(220, 38, 38, 0.95)",
            border: "5px solid #FACC15",
            borderRadius: 20,
            padding: "12px 42px",
            boxShadow: "0 0 42px rgba(255, 59, 48, 0.8), 0 16px 36px rgba(0,0,0,0.92)",
          }}
        >
          <span
            style={{
              fontFamily: HUD_UI_FONT,
              fontWeight: 900,
              fontSize: 58,
              letterSpacing: "2px",
              color: "#FFFFFF",
            }}
          >
            3 SEC SILENT CALL TRAP
          </span>
        </div>
      </div>
    </div>
  );
};
