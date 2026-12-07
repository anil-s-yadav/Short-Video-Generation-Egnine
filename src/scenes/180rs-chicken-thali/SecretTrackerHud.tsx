import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { HINDI_FONT_FAMILY } from "./fonts";

/**
 * Mobile Shorts Safe Zone:
 * - Top >= 18% (346px), keeps cards strictly within 346px..644px during food scenes (Scenes 3-7)
 * - Right margin >= 148px (~13.7%) clears YouTube Shorts action buttons cleanly
 */
const HUD_LEFT = 48;
const HUD_RIGHT = 156;

interface SecretRowState {
  id: 1 | 2 | 3;
  status: "locked" | "active" | "done";
  text: string;
  accentColor: string;
  bgColor: string;
}

const getRowsForGlobalFrame = (gFrame: number): {
  showTeaseHeader: boolean;
  rows: SecretRowState[];
} => {
  // Global frame windows @ 60fps:
  // Scene 2 Tease reveal: 469..591
  // Scene 3 (#1 fixed chicken): 592..814
  // Scene 4 (#1 ₹15 rassa): 815..963
  // Scene 5 (#2 thick bhakri): 964..1125
  // Scene 6 (#2 raised katori -25%): 1126..1362
  // Scene 7 (#3 ₹25 drink / ₹6 cost / ₹19 profit): 1363..1788

  if (gFrame < 592) {
    return {
      showTeaseHeader: true,
      rows: [
        {
          id: 1,
          status: "locked",
          text: "चिकन फिक्स • ₹15 रस्सा",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.90)",
        },
        {
          id: 2,
          status: "locked",
          text: "मोटी भाकरी • -25% ग्रेवी",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.90)",
        },
        {
          id: 3,
          status: "locked",
          text: "₹25 गिलास = ₹19 मुनाफा",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.90)",
        },
      ],
    };
  }

  if (gFrame < 964) {
    let text1 = "चिकन फिक्स (एक्स्ट्रा ❌)";
    let accent1 = "#F97316";
    let bg1 = "rgba(124, 45, 18, 0.95)";

    if (gFrame >= 710 && gFrame < 895) {
      text1 = "रस्सा + भाकरी अनलिमिटेड";
      accent1 = "#2DD4BF";
      bg1 = "rgba(15, 76, 72, 0.95)";
    } else if (gFrame >= 895) {
      text1 = "1L गाढ़ा रस्सा = सिर्फ ₹15!";
      accent1 = "#FACC15";
      bg1 = "rgba(153, 27, 27, 0.96)";
    }

    return {
      showTeaseHeader: false,
      rows: [
        { id: 1, status: "active", text: text1, accentColor: accent1, bgColor: bg1 },
        {
          id: 2,
          status: "locked",
          text: "मोटी भाकरी • -25% ग्रेवी",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.88)",
        },
        {
          id: 3,
          status: "locked",
          text: "₹25 गिलास = ₹19 मुनाफा",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.88)",
        },
      ],
    };
  }

  if (gFrame < 1363) {
    let text2 = "मोटी भाकरी = पेट जल्दी फुल!";
    let accent2 = "#FACC15";
    let bg2 = "rgba(146, 64, 14, 0.96)";

    if (gFrame >= 1126 && gFrame < 1270) {
      text2 = "उभरी कटोरी = खोखला तला!";
      accent2 = "#FB923C";
      bg2 = "rgba(124, 45, 18, 0.96)";
    } else if (gFrame >= 1270) {
      text2 = "कटोरी ट्रिक: -25% ग्रेवी!";
      accent2 = "#FCA5A5";
      bg2 = "rgba(185, 28, 28, 0.96)";
    }

    return {
      showTeaseHeader: false,
      rows: [
        {
          id: 1,
          status: "done",
          text: "चिकन फिक्स • ₹15 रस्सा",
          accentColor: "#34D399",
          bgColor: "rgba(6, 40, 30, 0.92)",
        },
        { id: 2, status: "active", text: text2, accentColor: accent2, bgColor: bg2 },
        {
          id: 3,
          status: "locked",
          text: "₹25 गिलास = ₹19 मुनाफा",
          accentColor: "#F59E0B",
          bgColor: "rgba(10, 14, 24, 0.88)",
        },
      ],
    };
  }

  let text3 = "₹25 छाछ या सोलकढ़ी गिलास";
  let accent3 = "#F9A8D4";
  let bg3 = "rgba(131, 24, 67, 0.95)";

  if (gFrame >= 1575 && gFrame < 1676) {
    text3 = "₹25 गिलास • लागत सिर्फ ₹6!";
    accent3 = "#FACC15";
    bg3 = "rgba(133, 77, 14, 0.96)";
  } else if (gFrame >= 1676) {
    text3 = "सीधा ₹19 शुद्ध मुनाफा! 💸";
    accent3 = "#6EE7B7";
    bg3 = "rgba(5, 120, 86, 0.97)";
  }

  return {
    showTeaseHeader: false,
    rows: [
      {
        id: 1,
        status: "done",
        text: "चिकन फिक्स • ₹15 रस्सा",
        accentColor: "#34D399",
        bgColor: "rgba(6, 40, 30, 0.92)",
      },
      {
        id: 2,
        status: "done",
        text: "मोटी भाकरी • -25% ग्रेवी",
        accentColor: "#34D399",
        bgColor: "rgba(6, 40, 30, 0.92)",
      },
      { id: 3, status: "active", text: text3, accentColor: accent3, bgColor: bg3 },
    ],
  };
};

/**
 * Phone-first, big-font 3-Secret Progressive Checklist (Scenes 2-7).
 * - Unlocks secrets #1 -> #2 -> #3 one by one while keeping upcoming secrets clearly blurred with lock icons
 * - 40-44px bold Devanagari font inside 92px-tall pills so every character is effortlessly readable on phones
 */
export const SecretTrackerHud: React.FC = () => {
  const frame = useCurrentFrame(); // global frame 0..2011
  const { fps } = useVideoConfig();

  // Visible strictly from Scene 2 reveal (469) through end of Scene 7 (1788)
  if (frame < 469 || frame >= 1789) return null;

  const enterScale = spring({
    frame: frame - 469,
    fps,
    config: { damping: 14, stiffness: 260, mass: 0.7 },
  });

  const outOpacity = interpolate(frame, [1776, 1788], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Smooth slide up from Scene 2 tease position (y=430) to food-safe dock (y=346 = 18% top) at frame 592
  const topY = interpolate(frame, [584, 600], [410, 346], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const headerOpacity = interpolate(frame, [576, 590], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const { showTeaseHeader, rows } = getRowsForGlobalFrame(frame);

  return (
    <div
      style={{
        position: "absolute",
        top: topY,
        left: HUD_LEFT,
        right: HUD_RIGHT,
        display: "flex",
        flexDirection: "column",
        gap: 12,
        zIndex: 70,
        pointerEvents: "none",
        opacity:
          interpolate(frame, [469, 476], [0, 1], { extrapolateRight: "clamp" }) *
          outOpacity,
        transform: `scale(${interpolate(enterScale, [0, 1], [0.9, 1])})`,
        transformOrigin: "top center",
      }}
    >
      {showTeaseHeader && headerOpacity > 0.02 && (
        <div
          style={{
            alignSelf: "center",
            marginBottom: 8,
            backgroundColor: "rgba(180, 83, 9, 0.96)",
            border: "3.5px solid #FDE047",
            borderRadius: 18,
            padding: "10px 34px",
            boxShadow: "0 12px 32px rgba(245, 158, 11, 0.55), 0 8px 22px rgba(0,0,0,0.85)",
            opacity: headerOpacity,
          }}
        >
          <span
            style={{
              display: "inline-block",
              fontFamily: HINDI_FONT_FAMILY,
              fontWeight: 900,
              fontSize: 54,
              lineHeight: 1.24,
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            3 किचन सीक्रेट 🔥
          </span>
        </div>
      )}

      {rows.map((row) => {
        const isLocked = row.status === "locked";
        const isActive = row.status === "active";
        const isDone = row.status === "done";

        const unlockPop =
          row.id === 1 && frame >= 592 && frame < 612
            ? spring({ frame: frame - 592, fps, config: { damping: 12, stiffness: 280 } })
            : row.id === 2 && frame >= 964 && frame < 984
            ? spring({ frame: frame - 964, fps, config: { damping: 12, stiffness: 280 } })
            : row.id === 3 && frame >= 1363 && frame < 1383
            ? spring({ frame: frame - 1363, fps, config: { damping: 12, stiffness: 280 } })
            : 1;

        const rowScale = isActive
          ? interpolate(unlockPop, [0, 1], [0.92, 1.025])
          : isLocked
          ? 0.985
          : 1;

        return (
          <div
            key={row.id}
            style={{
              height: isActive ? 94 : 88,
              borderRadius: 20,
              backgroundColor: row.bgColor,
              border: isActive
                ? `3.5px solid ${row.accentColor}`
                : isDone
                ? `2.5px solid ${row.accentColor}`
                : "2px solid rgba(250, 204, 21, 0.45)",
              padding: "0 20px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              boxShadow: isActive
                ? `0 10px 30px rgba(0, 0, 0, 0.85), 0 0 24px ${row.accentColor}66`
                : "0 8px 20px rgba(0, 0, 0, 0.72)",
              transform: `scale(${rowScale})`,
              transformOrigin: "center center",
              overflow: "hidden",
            }}
          >
            {/* Unblurred Left Number / Lock Pill */}
            <div
              style={{
                minWidth: isLocked ? 96 : 68,
                height: 58,
                borderRadius: 14,
                backgroundColor: isActive
                  ? "#FACC15"
                  : isDone
                  ? "#10B981"
                  : "rgba(250, 204, 21, 0.20)",
                border: isLocked ? "2px solid #FACC15" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
                padding: "0 10px",
              }}
            >
              <span
                style={{
                  fontFamily: HINDI_FONT_FAMILY,
                  fontWeight: 900,
                  fontSize: isLocked ? 34 : 38,
                  lineHeight: 1,
                  color: isActive ? "#04060B" : isDone ? "#FFFFFF" : "#FDE047",
                  whiteSpace: "nowrap",
                }}
              >
                {isLocked ? `🔒 ${row.id}` : isDone ? `${row.id} ✓` : `#${row.id}`}
              </span>
            </div>

            {/* Big Readable Devanagari Text (clearly blurred while locked) */}
            <span
              style={{
                display: "inline-block",
                fontFamily: HINDI_FONT_FAMILY,
                fontWeight: 900,
                fontSize: isActive ? 42 : isDone ? 39 : 40,
                lineHeight: 1.24,
                color: isLocked ? "rgba(255, 255, 255, 0.84)" : "#FFFFFF",
                filter: isLocked ? "blur(10px)" : "none",
                textShadow: isLocked ? "none" : "0 3px 10px rgba(0, 0, 0, 0.88)",
                WebkitTextStroke: isLocked ? "0px transparent" : "1.5px rgba(4, 6, 12, 0.38)",
                paintOrder: "stroke fill",
                whiteSpace: "nowrap",
                userSelect: "none",
              }}
            >
              {row.text}
            </span>
          </div>
        );
      })}
    </div>
  );
};
