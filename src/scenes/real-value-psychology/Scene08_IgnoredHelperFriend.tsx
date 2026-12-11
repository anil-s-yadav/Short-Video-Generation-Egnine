import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { RvSfx } from "./RvSfx";
import { HUD_UI_FONT } from "./fonts";
import { RV_CUES, RV_SCENES } from "./timeline";

const SCENE = RV_SCENES[7];
const SHARE_FRAME = RV_CUES.scene8ShareLocalFrame; // right on "ये उसे ज़रूर भेजना"

/**
 * Scene 08 — Ignored Helper Friend (08_ignored_helper_friend.mp4, 1.15x)
 * - Right on "ये उसे ज़रूर भेजना": 110% focus push cut + sleek minimalist white
 *   Share arrow icon pulsing gently on the right margin toward YouTube's Share button.
 */
export const Scene08_IgnoredHelperFriend: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const showShare = frame >= SHARE_FRAME;
  const videoScale = showShare ? 1.10 : 1.0;

  const rel = Math.max(0, frame - SHARE_FRAME);
  const pop = showShare
    ? spring({ frame: rel, fps, config: { damping: 14, stiffness: 280, mass: 0.6 } })
    : 0;
  const pulse = showShare ? 1 + 0.08 * Math.sin(rel * 0.24) : 1;
  const nudgeX = showShare ? 7 * Math.sin(rel * 0.24) : 0;

  return (
    <SceneStage mode="room" driftMode="push-in" driftScaleEnd={1.0} transitionIn={{ type: "none" }} transitionOut={{ type: "none" }}>
      <RvSfx file="whoosh.wav" from={0} durationInFrames={16} volume={0.15} />
      <RvSfx file="notif-pop.mp3" from={SHARE_FRAME} durationInFrames={24} volume={0.18} />

      <AbsoluteFill style={{ transform: `scale(${videoScale})`, transformOrigin: "36% 44%" }}>
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center center" }}
        />
      </AbsoluteFill>

      {/* 2D Overlay #3: Minimalist white Share arrow shifted ~18% inward from right edge so YouTube UI never covers it */}
      {showShare && (
        <div
          style={{
            position: "absolute",
            right: 195,
            top: "58%",
            transform: `translate(${nudgeX.toFixed(2)}px, -50%) scale(${(pop * pulse).toFixed(4)})`,
            opacity: pop,
            display: "flex",
            alignItems: "center",
            gap: 12,
            pointerEvents: "none",
            zIndex: 72,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
            <div
              style={{
                width: 90,
                height: 90,
                borderRadius: 999,
                backgroundColor: "rgba(10, 12, 18, 0.86)",
                border: "2.5px solid rgba(255, 255, 255, 0.94)",
                boxShadow: "0 10px 26px rgba(0, 0, 0, 0.85), 0 0 24px rgba(255, 255, 255, 0.32)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Clean minimalist curved Share forward arrow */}
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 5L21 11L15 17V13C9.5 13 5.5 14.8 3 19C4.1 13.4 7.7 9 15 9V5Z"
                  fill="#FFFFFF"
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                backgroundColor: "rgba(10, 12, 18, 0.90)",
                border: "1.5px solid rgba(255, 255, 255, 0.65)",
              }}
            >
              <span
                style={{
                  fontFamily: HUD_UI_FONT,
                  fontWeight: 900,
                  fontSize: 20,
                  letterSpacing: "0.08em",
                  color: "#FFFFFF",
                }}
              >
                SHARE
              </span>
            </div>
          </div>

          {/* Sleek pointer chevron aimed rightward directly at YouTube's native Share button */}
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.9))" }}>
            <path
              d="M5 12H19M13 6L19 12L13 18"
              stroke="#FFFFFF"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </SceneStage>
  );
};
