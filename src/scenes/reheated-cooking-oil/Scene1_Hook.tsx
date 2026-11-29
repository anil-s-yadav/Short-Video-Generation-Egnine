import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  RubberStamp,
  SceneStage,
  TopTitle,
  WhipCut,
  WidgetSfx,
} from "../../engine";

/**
 * Scene 1 — Hook (0.00s - 4.93s | 296 frames @ 60fps)
 * Exact 1.0x sync:
 *   0..162 : "Kadhai ka bacha hua tel dobara garam karte hi,"
 * 162..288 : "dil ke liye dheema zeher ban jaata hai."
 */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [148, 162], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const hookExit = interpolate(frame, [120, 140], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const heartLub = 1 + Math.max(0, Math.sin(frame * 0.28)) * 0.065;

  return (
    <SceneStage
      mode="room"
      backdropSrc="reheated-cooking-oil/bg-hot-kadhai.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[218]}
      shakeMagnitude={5}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {frame <= 144 && (
        <div style={{ opacity: hookExit }}>
          <TopTitle
            punchLine="REHEATED OIL?"
            emotion="danger"
            setupFontSize={46}
            top="6.8%"
            delayFrames={2}
          />
        </div>
      )}

      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.0, y: 0 },
              { frame: 105, scale: 1.14, y: -18 },
              { frame: 162, scale: 1.32, y: -38 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("reheated-cooking-oil/clips/oil-flame-heat.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.76} tintColor="24, 10, 6" />
        </AbsoluteFill>
      )}

      <WhipCut enterFrame={152} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={24} edgeOpacity={0.88} tintColor="60, 6, 10" />
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(-45px) scale(${heartLub})`,
            }}
          >
            <Img
              src={staticFile("reheated-cooking-oil/cutout-heart.png")}
              style={{
                width: 620,
                height: 760,
                objectFit: "contain",
                filter: "drop-shadow(0 0 60px rgba(255,59,48,0.68))",
              }}
            />
          </div>

          <RubberStamp
            text="SLOW POISON"
            delayFrames={216}
            color="#FF3B30"
            fillColor="rgba(14, 6, 8, 0.92)"
            rotate={-8}
            fontSize={74}
            sfxVolume={0.24}
            style={{
              position: "absolute",
              top: 1125,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={216} durationFrames={14} color="#FF3B30" peakOpacity={0.46} />
      <WidgetSfx sfx="softWhoosh" from={152} durationInFrames={28} volume={0.2} />
    </SceneStage>
  );
};
