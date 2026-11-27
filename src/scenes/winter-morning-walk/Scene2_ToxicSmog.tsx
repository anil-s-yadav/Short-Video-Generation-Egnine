import React from "react";
import {
  AbsoluteFill,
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
  SplitFlapCounter,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 2 — AQI 300+ & Toxic Smog Reveal (9.26s - 15.93s | 400 frames @ 60fps)
 * Single focal subject per beat: huge zooming 342+ AQI flip counter -> whip cut into full-screen crimson smog.
 */
export const Scene2_ToxicSmog: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Exit = interpolate(frame, [205, 222], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Progressive crimson smog intensification across full screen in Beat 2
  const dangerMix = interpolate(frame, [220, 340], [0.15, 0.72], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="winter-morning-walk/bg-park-smog.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.75}
      driftMode="pan-left"
      driftScaleEnd={1.06}
      focusWindow={[20, 200]}
      blurMaxPx={5}
      shakeAtFrame={[168, 328]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Beat 1 (0..222): Single massive centered 342+ AQI Split-Flap Counter */}
      {beat1Exit > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Exit }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.92 },
              { frame: 150, scale: 1.06 },
              { frame: 200, scale: 1.22 },
            ]}
          >
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-40px)",
              }}
            >
              <SplitFlapCounter
                fromValue={95}
                toValue={342}
                suffix="+"
                padDigits={3}
                startFrame={38}
                durationFrames={118}
                label="AQI"
                accentColor="#FF3B30"
                size="lg"
                sfxVolume={0.18}
              />
            </div>
          </PunchZoom>
        </AbsoluteFill>
      )}

      {/* Beat 2 (210..400): Whip cut into full-screen swirling smog clip + concise punch words */}
      <WhipCut enterFrame={210} direction="left" durationFrames={12}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 210, scale: 1.04 },
              { frame: 325, scale: 1.15 },
              { frame: 399, scale: 1.24 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("winter-morning-walk/clips/smog-settling.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "contrast(1.18) saturate(0.85)",
              }}
            />
          </PunchZoom>

          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(180deg, rgba(16,8,12,0.5) 0%, rgba(120,14,18,${dangerMix}) 60%, rgba(6,8,14,0.88) 100%)`,
              pointerEvents: "none",
            }}
          />
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.78} />

          <WordPunch
            text="KOHRA NAHI"
            color="#FFFFFF"
            fontSize={58}
            enterFrame={240}
            exitFrame={318}
            top="68%"
          />

          <WordPunch
            text="TOXIC SMOG!"
            color="#FF3B30"
            fontSize={82}
            enterFrame={326}
            top="67%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={166} durationFrames={12} color="#FF3B30" peakOpacity={0.35} />
      <ImpactFlash atFrame={326} durationFrames={14} color="#FF3B30" peakOpacity={0.45} />

      <WidgetSfx sfx="softWhoosh" from={210} durationInFrames={32} volume={0.2} />
      <WidgetSfx sfx="uiPop" from={326} durationInFrames={25} volume={0.18} />
    </SceneStage>
  );
};
