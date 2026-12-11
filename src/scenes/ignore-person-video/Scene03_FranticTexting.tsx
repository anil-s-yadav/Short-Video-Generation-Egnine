import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { SceneStage } from "../../engine";
import { IgnoreSfx } from "./IgnoreSfx";
import { HUD_UI_FONT } from "./fonts";
import { IGNORE_PERSON_CUES, IGNORE_PERSON_SCENES } from "./timeline";

const SCENE = IGNORE_PERSON_SCENES[2];
const B1_FRAME = IGNORE_PERSON_CUES.scene3Bubble1LocalFrame;
const B2_FRAME = IGNORE_PERSON_CUES.scene3Bubble2LocalFrame;
const B3_FRAME = IGNORE_PERSON_CUES.scene3Bubble3LocalFrame;
const SEEN_FRAME = Math.min(SCENE.durationFrames - 40, B3_FRAME + 32);

interface ChatBubbleProps {
  text: string;
  startFrame: number;
  widthPx: number;
}

const DarkChatBubble: React.FC<ChatBubbleProps> = ({ text, startFrame, widthPx }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < startFrame) return null;

  const rel = frame - startFrame;
  const pop = spring({ frame: rel, fps, config: { damping: 12, stiffness: 320, mass: 0.5 } });
  const scale = interpolate(pop, [0, 1], [0.76, 1.0]);
  const ty = interpolate(pop, [0, 1], [14, 0]);

  return (
    <div
      style={{
        alignSelf: "flex-end",
        maxWidth: widthPx,
        padding: "16px 24px",
        borderRadius: "24px 24px 6px 24px",
        backgroundColor: "rgba(18, 22, 32, 0.94)",
        border: "2px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 10px 26px rgba(0, 0, 0, 0.72), 0 0 18px rgba(255, 42, 42, 0.18)",
        transform: `translateY(${ty.toFixed(1)}px) scale(${scale.toFixed(4)})`,
        transformOrigin: "right center",
      }}
    >
      <span
        style={{
          fontFamily: HUD_UI_FONT,
          fontWeight: 800,
          fontSize: 32,
          color: "#F8FAFC",
          letterSpacing: "0.01em",
        }}
      >
        {text}
      </span>
    </div>
  );
};

/**
 * Scene 03 — Frantic Texting Trap (03_frantic_texting_trap.mp4, 1.25x)
 * - 3 dark-mode chat bubbles popping up in sync ("Kya hua?", "Reply toh karo", "Meri galti?") + 3 message-pop SFX
 * - Bold red "Seen" badge locking anxiety underneath Bubble 3
 * - 2.5s rule: instant 110% punch-in cut at Bubble 3 arrival (frame 117)
 */
export const Scene03_FranticTexting: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const videoScale = frame >= B3_FRAME ? 1.10 : 1.0;

  const showSeen = frame >= SEEN_FRAME;
  const seenRel = Math.max(0, frame - SEEN_FRAME);
  const seenPop = showSeen
    ? spring({ frame: seenRel, fps, config: { damping: 14, stiffness: 300, mass: 0.5 } })
    : 0;
  const seenScale = interpolate(seenPop, [0, 1], [0.8, 1.0]);

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <IgnoreSfx file="whoosh.wav" from={0} durationInFrames={14} volume={0.16} />
      <IgnoreSfx file="pop.mp3" from={B1_FRAME} durationInFrames={20} volume={0.24} />
      <IgnoreSfx file="pop.mp3" from={B2_FRAME} durationInFrames={20} volume={0.24} />
      <IgnoreSfx file="pop.mp3" from={B3_FRAME} durationInFrames={20} volume={0.24} />

      <AbsoluteFill
        style={{
          transform: `scale(${videoScale})`,
          transformOrigin: "62% 52%",
        }}
      >
        <OffthreadVideo
          src={staticFile(SCENE.clip)}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center center",
          }}
        />
      </AbsoluteFill>

      {/* 3 Dark-mode chat bubbles + red Seen label inside mobile safe zone (Y >= 18.2%, Right >= 145px) */}
      <div
        style={{
          position: "absolute",
          top: "18.2%",
          left: 140,
          right: 148,
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 14,
          zIndex: 70,
          pointerEvents: "none",
        }}
      >
        <DarkChatBubble text="Kya hua?" startFrame={B1_FRAME} widthPx={340} />
        <DarkChatBubble text="Reply toh karo" startFrame={B2_FRAME} widthPx={420} />
        <DarkChatBubble text="Meri galti?" startFrame={B3_FRAME} widthPx={360} />

        {showSeen && (
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 16px",
              borderRadius: 999,
              backgroundColor: "rgba(255, 42, 42, 0.22)",
              border: "2px solid #FF2A2A",
              boxShadow: "0 6px 20px rgba(0, 0, 0, 0.72), 0 0 18px rgba(255, 42, 42, 0.45)",
              transform: `scale(${seenScale.toFixed(4)})`,
              transformOrigin: "right center",
            }}
          >
            <span
              style={{
                fontFamily: HUD_UI_FONT,
                fontWeight: 900,
                fontSize: 22,
                color: "#FF2A2A",
                letterSpacing: "0.06em",
              }}
            >
              ✓✓ Seen
            </span>
          </div>
        )}
      </div>
    </SceneStage>
  );
};
