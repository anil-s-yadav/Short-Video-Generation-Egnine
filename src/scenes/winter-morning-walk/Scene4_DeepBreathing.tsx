import React from "react";
import {
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 4 — Deep Breathing = 4X Poison Intake (29.91s - 35.05s | 308 frames @ 60fps)
 * Raw editing energy: full-bleed coughing clip with breathing-synced PunchZoom pumps & red tunnel-vision vignette.
 * Zero side-by-side stat cards or 10-icon bars.
 */
export const Scene4_DeepBreathing: React.FC = () => {
  const frame = useCurrentFrame();

  const tunnelDarkness = interpolate(frame, [20, 260], [0.58, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="winter-morning-walk/bg-park-smog.png"
      lightingPreset="alert-red"
      lightingIntensity={0.4}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[144, 218]}
      shakeMagnitude={4}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Full-bleed video driven by aggressive inhale-synced PunchZoom surges */}
      <PunchZoom
        keyframes={[
          { frame: 0, scale: 1.04, y: 0 },
          { frame: 65, scale: 1.16, y: -25 },
          { frame: 112, scale: 1.1, y: -12 },
          { frame: 168, scale: 1.24, y: -42 },
          { frame: 235, scale: 1.19, y: -32 },
          { frame: 307, scale: 1.32, y: -56 },
        ]}
      >
        <OffthreadVideo
          src={staticFile("winter-morning-walk/clips/man-coughing.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 24%",
            filter: "contrast(1.12) saturate(0.95)",
          }}
        />
      </PunchZoom>

      {/* Hypoxic crimson radial vignette closing in */}
      <FocalSpotlight
        centerY="44%"
        innerRadiusPct={24}
        edgeOpacity={tunnelDarkness}
        tintColor="72, 6, 10"
      />

      {/* Single razor-short 2-word punch when "kai guna zyada zeher" hits */}
      <WordPunch
        text="4X POISON"
        color="#FF3B30"
        fontSize={86}
        enterFrame={136}
        top="68%"
      />

      <ImpactFlash atFrame={140} durationFrames={14} color="#FF3B30" peakOpacity={0.42} />
      <WidgetSfx sfx="uiPop" from={138} durationInFrames={30} volume={0.2} />
    </SceneStage>
  );
};
