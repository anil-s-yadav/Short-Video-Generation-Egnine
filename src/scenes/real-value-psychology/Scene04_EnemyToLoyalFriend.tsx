import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HUD_UI_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[3];
const LOYAL_PUNCH_FRAME = 94; // right on "सबसे वफ़ादार दोस्त" (~16.4s)
const BADGE_FRAME = RV_CUES.scene4BadgeLocalFrame; // right on "'बेंजामिन फ्रैंकलिन इफ़ेक्ट'"

/**
 * Scene 04 — Enemy Turns Loyal Friend (04_enemy_to_loyal_friend.mp4, 1.10x)
 * - 108% mid-scene punch-in on "सबसे वफ़ादार दोस्त" to keep the 6s handshake dynamic
 * - 2D Overlay #1: Pop clean white/gold title badge at top-center (`BENJAMIN FRANKLIN EFFECT`)
 *   with crisp typewriter + sub-bass SFX (`typewriter_sub.wav`) + final push to 115%
 */
export const Scene04_EnemyToLoyalFriend: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isLoyalPunch = frame >= LOYAL_PUNCH_FRAME;
  const showBadge = frame >= BADGE_FRAME;
  const videoScale = showBadge ? 1.15 : isLoyalPunch ? 1.08 : 1.0;

  const rel = Math.max(0, frame - BADGE_FRAME);
  const pop = showBadge ? spring({ frame: rel, fps, config: { damping: 12, stiffness: 320, mass: 0.55 } }) : 0;
  const badgeScale = interpolate(pop, [0, 1], [0.80, 1.0]);
  const badgeTy = interpolate(pop, [0, 1], [-12, 0]);

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.16} />
      <RvSfx file="soft-whoosh.mp3" from={LOYAL_PUNCH_FRAME} durationInFrames={16} volume={0.14} />
      <RvSfx file="typewriter_sub.wav" from={BADGE_FRAME} durationInFrames={36} volume={0.26} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "center 38%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 30%" }}
        />
      </AbsoluteFill>

      {/* Clean White/Gold BENJAMIN FRANKLIN EFFECT Badge at top-center safe zone */}
      {showBadge && (
        <div
          style={{
            position: "absolute",
            top: "18.2%",
            left: 140,
            right: 140,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
            zIndex: 70,
            transform: `translateY(${badgeTy.toFixed(1)}px) scale(${badgeScale.toFixed(4)})`,
          }}
        >
          <div
            style={{
              display: "inline-flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              padding: "14px 28px",
              borderRadius: 18,
              backgroundColor: "rgba(10, 12, 18, 0.92)",
              border: "2.5px solid #FFD700",
              boxShadow: "0 12px 32px rgba(0, 0, 0, 0.82), 0 0 28px rgba(255, 215, 0, 0.35)",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 32,
                letterSpacing: "0.08em",
                color: "#FFFFFF",
                lineHeight: 1.1,
                textAlign: "center",
              }}
            >
              BENJAMIN FRANKLIN
            </span>
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 28,
                letterSpacing: "0.22em",
                color: "#FFD700",
                lineHeight: 1.1,
              }}
            >
              EFFECT
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
