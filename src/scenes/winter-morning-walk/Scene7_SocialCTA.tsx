import React from "react";
import {
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  SocialCTA,
  WidgetSfx,
} from "../../engine";

/**
 * Scene 7 — Family Protection & Clean Social CTA (60.56s - 67.35s | 407 frames @ 60fps)
 * Clean pacing: Warm zooming senior couple portrait -> clean fade into SocialCTA pills (no crowded duplicate cards).
 */
export const Scene7_SocialCTA: React.FC = () => {
  const frame = useCurrentFrame();

  const familyOp = interpolate(frame, [142, 162], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="surface"
      backdropSrc="winter-morning-walk/bg-park-sunny.png"
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.4}
      driftMode="pull-out"
      driftScaleEnd={1.04}
      surfaceGradient="linear-gradient(180deg, #0D1726 0%, #05080F 100%)"
      surfaceBorderColor="rgba(56, 189, 248, 0.42)"
      surfaceHeightPx={440}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "none" }}
    >
      {/* Beat 1 (0..162): Clean borderless senior couple zooming warmly */}
      {familyOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: familyOp,
            pointerEvents: "none",
          }}
        >
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.72} />
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.96, y: 20 },
              { frame: 158, scale: 1.12, y: -15 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingTop: 120,
              }}
            >
              <Img
                src={staticFile("winter-morning-walk/cutout-senior-couple.png")}
                style={{
                  width: 780,
                  height: 920,
                  objectFit: "contain",
                  filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.75))",
                }}
              />
            </div>
          </PunchZoom>
        </div>
      )}

      {/* Beat 2 (155..407): Clean uncluttered WhatsApp + Comment + Follow action deck */}
      <SocialCTA
        whatsappPopup={{
          groupName: "Family Health Group ❤️",
          message: "10 AM dhoop + N95 mein hi walk karein!",
          timeLabel: "Just now",
          startFrame: 160,
        }}
        commentPill={{
          promptText: "Apne shehar ka AQI comment karein ↓",
          startFrame: 222,
        }}
        followPill={{
          handle: "@NovelFacts",
          startFrame: 278,
          clickDelayFrames: 36,
        }}
        sfxVolume={0.18}
        style={{
          position: "absolute",
          top: 520,
          left: 44,
          right: 44,
          height: 820,
        }}
      />

      <WidgetSfx sfx="uiPop" from={10} durationInFrames={25} volume={0.16} />
    </SceneStage>
  );
};
