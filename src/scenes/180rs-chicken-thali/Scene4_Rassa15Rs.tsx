import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WidgetSfx,
} from "../../engine";

/**
 * Beat 4 — Secret #1 Cost Reveal: ₹15 Per Liter Rassa (Frames 815..963 / 0:13.58–0:16.07 @ 60fps)
 * Row #1 highlights `1L गाढ़ा रस्सा = सिर्फ ₹15!` while #2 & #3 stay blurred.
 */
export const Scene4_Rassa15Rs: React.FC = () => {
  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 80, intensity: 4, durationFrames: 4 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="softWhoosh" from={0} durationInFrames={18} volume={0.15} />
      <WidgetSfx sfx="successDing" from={82} durationInFrames={26} volume={0.19} />
      <WidgetSfx sfx="stampThud" from={84} durationInFrames={20} volume={0.2} />

      <ImpactFlash atFrame={82} durationFrames={9} color="#FACC15" peakOpacity={0.26} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="55% 60%"
          keyframes={[
            { frame: 0, scale: 1.04 },
            { frame: 82, scale: 1.09 },
            { frame: 148, scale: 1.14 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("180rs-chicken-thali/clips/04_secret1_rassa_15rs.mp4")}
            playbackRate={1.24}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>

        {/* Smooth top scrim guarantees razor-sharp SecretTrackerHud legibility above ladle */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(6, 8, 12, 0.90) 0%, rgba(6, 8, 12, 0.72) 28%, rgba(6, 8, 12, 0.0) 44%)",
            pointerEvents: "none",
            zIndex: 20,
          }}
        />
        <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.68} tintColor="14, 8, 6" />
      </AbsoluteFill>
    </SceneStage>
  );
};
