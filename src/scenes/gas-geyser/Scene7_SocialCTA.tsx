import React from "react";
import { Share2 } from "lucide-react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import { SceneStage, SocialCTA, TopTitle, WidgetSfx } from "../../engine";

/**
 * Scene 7 — ULTRA-FAST COMMENT & WHATSAPP SHARE CTA (~84.8s..92.2s raw / 451 frames @ 60fps)
 * Feedback fix #9:
 * - Viewers decide in the first 1–2s! So ALL CTA elements fire immediately:
 *   - Polaroids (INSIDE vs OUTSIDE) at frame 2 & 8
 *   - Comment pill at frame 24
 *   - Family WhatsApp Group share notification RIGHT AWAY at frame 48 (under 0.8s!)
 *   - Pulsing "SHARE TO FAMILY GROUP" urgency banner from frame 72 onward so nobody misses sharing!
 */
export const Scene7_SocialCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const urgentPop = spring({
    frame: Math.max(0, frame - 72),
    fps,
    config: { damping: 12, stiffness: 230 },
  });
  const urgentPulse = 1 + 0.035 * Math.sin(Math.max(0, frame - 72) * 0.22);

  return (
    <SceneStage
      mode="room"
      backdropSrc="gas-geyser/bg-bathroom-clear.png"
      lightingPreset="neutral"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.04}
      focusForeground
      blurMaxPx={9}
      transitionIn={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="chime" from={62} durationInFrames={45} volume={0.22} />

      <TopTitle
        top="6.2%"
        setupFontSize={44}
        setupLine="WHERE IS YOURS?"
        punchLine="SHARE WITH FAMILY"
        emotion="reveal"
        delayFrames={2}
      />

      {/* SocialCTA Firing Immediately Under 1.0s! */}
      <div
        style={{
          position: "absolute",
          top: 410,
          left: 36,
          right: 36,
          zIndex: 45,
        }}
      >
        <SocialCTA
          polaroids={{
            startFrame: 2,
            left: {
              label: "INSIDE 🏠",
              tag: "DANGER",
              imageSrc: "gas-geyser/bg-bathroom-clear.png",
              accentColor: "#FF3B30",
            },
            right: {
              label: "OUTSIDE 🌿",
              tag: "SAFE",
              imageSrc: "gas-geyser/bg-balcony-geyser.png",
              accentColor: "#22C55E",
            },
          }}
          commentPill={{
            promptText: "Outside! 👇",
            startFrame: 24,
          }}
          whatsappPopup={{
            groupName: "Family Group ❤️",
            message: "Forwarded to Family Group ❤️",
            timeLabel: "NOW",
            startFrame: 48,
          }}
        />
      </div>

      {/* High-Urgency Pulsing Share Banner Strictly Above Bottom 25% UI Zone */}
      {frame >= 72 && (
        <div
          style={{
            position: "absolute",
            top: 1235,
            left: 90,
            right: 90,
            display: "flex",
            justifyContent: "center",
            transform: `scale(${interpolate(urgentPop, [0, 1], [0.75, 1]) * urgentPulse})`,
            opacity: urgentPop,
            zIndex: 55,
          }}
        >
          <div
            style={{
              width: "100%",
              padding: "20px 32px",
              borderRadius: 999,
              background: "linear-gradient(90deg, #16A34A 0%, #22C55E 100%)",
              border: "4px solid #FFFFFF",
              boxShadow: "0 20px 44px rgba(0,0,0,0.8), 0 0 36px rgba(34,197,94,0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 16,
            }}
          >
            <Share2 size={38} color="#FFFFFF" strokeWidth={3} />
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 38,
                color: "#FFFFFF",
              }}
            >
              FORWARD TO FAMILY NOW ➤
            </span>
          </div>
        </div>
      )}
    </SceneStage>
  );
};
