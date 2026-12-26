import React from "react";
import {
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { antonFont, montserratFont } from "../paper/fonts";

export type ShareOutroStageProps =
  | {
      variant: "family_chat";
      /** Frame-0 thumbnail PNG/JPG public-relative path (or full URL) sent in the chat */
      thumbnailSrc: string;
      groupName?: string;
      messageText: string;
      timestamp?: string;
      ctaLabel?: string;
      entranceFrame?: number;
      zIndex?: number;
    }
  | {
      variant: "binary_poll";
      promptTitle?: string;
      optionA: string;
      optionB: string;
      accentA?: string;
      accentB?: string;
      entranceFrame?: number;
      zIndex?: number;
    };

const resolveSrc = (s: string): string =>
  /^(https?:|data:|blob:)/i.test(s) ? s : staticFile(s);

/**
 * ShareOutroStage — High-converting closer stages:
 *  - `family_chat`: Dark-mode `FAMILY` chat mockup sending the Short's Frame-0 visual
 *  - `binary_poll`: Stacked split-screen 2-option comment bait
 */
export const ShareOutroStage: React.FC<ShareOutroStageProps> = (props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entranceFrame = props.entranceFrame ?? 0;
  const zIndex = props.zIndex ?? 68;

  if (frame < entranceFrame) return null;
  const rel = frame - entranceFrame;

  if (props.variant === "family_chat") {
    const phonePop = spring({
      frame: rel,
      fps,
      config: { damping: 16, stiffness: 150, mass: 0.78 },
    });
    const bubblePop = spring({
      frame: Math.max(0, rel - 10),
      fps,
      config: { damping: 14, stiffness: 185, mass: 0.65 },
    });
    const showTicks = rel >= 22;

    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingLeft: 90,
          paddingRight: 90,
          pointerEvents: "none",
          zIndex,
        }}
      >
        <div
          style={{
            width: 780,
            borderRadius: 42,
            backgroundColor: "#0B141A",
            border: "4px solid #2A3942",
            overflow: "hidden",
            boxShadow:
              "0 36px 80px rgba(0, 0, 0, 0.72), 0 0 0 2px rgba(255,255,255,0.06)",
            transform: `translateY(${interpolate(phonePop, [0, 1], [120, 0]).toFixed(2)}px) scale(${interpolate(phonePop, [0, 1], [0.9, 1]).toFixed(4)})`,
            opacity: interpolate(rel, [0, 6], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
          }}
        >
          {/* Chat header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "24px 30px",
              backgroundColor: "#1F2C34",
              borderBottom: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#FFFFFF",
                fontFamily: `${montserratFont}, sans-serif`,
                fontWeight: 900,
                fontSize: 28,
              }}
            >
              F
            </div>
            <div>
              <div
                style={{
                  fontFamily: `${montserratFont}, sans-serif`,
                  fontWeight: 900,
                  fontSize: 32,
                  color: "#E9EDEF",
                }}
              >
                {props.groupName ?? "FAMILY"}
              </div>
              <div
                style={{
                  fontFamily: `${montserratFont}, sans-serif`,
                  fontWeight: 700,
                  fontSize: 20,
                  color: "#8696A0",
                }}
              >
                Maa, Papa, Didi, Bhai
              </div>
            </div>
          </div>

          {/* Chat body */}
          <div
            style={{
              padding: "36px 28px 42px",
              display: "flex",
              justifyContent: "flex-end",
              background:
                "radial-gradient(circle at 20% 20%, rgba(16, 185, 129, 0.06), transparent 55%), #0B141A",
            }}
          >
            <div
              style={{
                width: 560,
                borderRadius: "22px 6px 22px 22px",
                backgroundColor: "#005C4B",
                padding: 16,
                boxShadow: "0 14px 30px rgba(0, 0, 0, 0.45)",
                transform: `scale(${interpolate(bubblePop, [0, 1], [0.8, 1]).toFixed(4)})`,
                transformOrigin: "right top",
                opacity: interpolate(rel - 8, [0, 5], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            >
              <div
                style={{
                  width: "100%",
                  height: 360,
                  borderRadius: 14,
                  overflow: "hidden",
                  backgroundColor: "#071014",
                }}
              >
                <Img
                  src={resolveSrc(props.thumbnailSrc)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center center",
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: 14,
                  paddingLeft: 6,
                  paddingRight: 6,
                  fontFamily: `${montserratFont}, sans-serif`,
                  fontWeight: 700,
                  fontSize: 28,
                  lineHeight: 1.3,
                  color: "#E9EDEF",
                }}
              >
                {props.messageText}
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: "flex",
                  justifyContent: "flex-end",
                  alignItems: "center",
                  gap: 8,
                  fontFamily: `${montserratFont}, sans-serif`,
                  fontWeight: 700,
                  fontSize: 19,
                  color: "rgba(233, 237, 239, 0.72)",
                }}
              >
                <span>{props.timestamp ?? "9:14 PM"}</span>
                <span style={{ color: showTicks ? "#53BDEB" : "#9CA3AF", fontSize: 22 }}>
                  ✓✓
                </span>
              </div>
            </div>
          </div>
        </div>

        {props.ctaLabel && (
          <div
            style={{
              marginTop: 34,
              padding: "14px 34px",
              borderRadius: 999,
              backgroundColor: "rgba(16, 185, 129, 0.94)",
              color: "#062319",
              fontFamily: `${montserratFont}, sans-serif`,
              fontWeight: 900,
              fontSize: 30,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              boxShadow: "0 12px 30px rgba(0, 0, 0, 0.55)",
            }}
          >
            {props.ctaLabel}
          </div>
        )}
      </div>
    );
  }

  // variant === "binary_poll"
  const accentA = props.accentA ?? "#F59E0B";
  const accentB = props.accentB ?? "#06B6D4";
  const topPop = spring({
    frame: rel,
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.65 },
  });
  const botPop = spring({
    frame: Math.max(0, rel - 6),
    fps,
    config: { damping: 14, stiffness: 175, mass: 0.65 },
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 30,
        paddingLeft: 96,
        paddingRight: 136,
        pointerEvents: "none",
        zIndex,
      }}
    >
      {props.promptTitle && (
        <div
          style={{
            fontFamily: `${montserratFont}, sans-serif`,
            fontWeight: 900,
            fontSize: 32,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#FFFFFF",
            textShadow: "0 4px 16px rgba(0,0,0,0.85)",
            textAlign: "center",
            marginBottom: 8,
          }}
        >
          {props.promptTitle}
        </div>
      )}

      <div
        style={{
          width: "100%",
          padding: "56px 40px",
          borderRadius: 28,
          background: `linear-gradient(135deg, ${accentA}EE 0%, ${accentA}AA 100%)`,
          border: "4px solid rgba(255, 255, 255, 0.72)",
          boxShadow: "0 24px 52px rgba(0,0,0,0.55)",
          textAlign: "center",
          transform: `translateX(${interpolate(topPop, [0, 1], [-120, 0]).toFixed(2)}px)`,
          opacity: interpolate(rel, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: `${antonFont}, Impact, sans-serif`,
            fontSize: 66,
            lineHeight: 1.04,
            color: "#0A0D10",
            textTransform: "uppercase",
          }}
        >
          A: {props.optionA}
        </div>
      </div>

      <div
        style={{
          width: 92,
          height: 92,
          borderRadius: "50%",
          backgroundColor: "#0B0D12",
          border: "4px solid #FFFFFF",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: `${antonFont}, Impact, sans-serif`,
          fontSize: 40,
          color: "#FFFFFF",
          boxShadow: "0 12px 28px rgba(0,0,0,0.65)",
          marginTop: -56,
          marginBottom: -56,
          zIndex: 5,
        }}
      >
        VS
      </div>

      <div
        style={{
          width: "100%",
          padding: "56px 40px",
          borderRadius: 28,
          background: `linear-gradient(135deg, ${accentB}EE 0%, ${accentB}AA 100%)`,
          border: "4px solid rgba(255, 255, 255, 0.72)",
          boxShadow: "0 24px 52px rgba(0,0,0,0.55)",
          textAlign: "center",
          transform: `translateX(${interpolate(botPop, [0, 1], [120, 0]).toFixed(2)}px)`,
          opacity: interpolate(rel - 5, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        <div
          style={{
            fontFamily: `${antonFont}, Impact, sans-serif`,
            fontSize: 66,
            lineHeight: 1.04,
            color: "#061116",
            textTransform: "uppercase",
          }}
        >
          B: {props.optionB}
        </div>
      </div>
    </div>
  );
};
