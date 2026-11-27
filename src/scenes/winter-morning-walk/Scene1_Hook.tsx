import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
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
  WordPunch,
} from "../../engine";

/**
 * Scene 1 — Hook & The "Fresh Air" Illusion (0.00s - 9.26s | 556 frames @ 60fps)
 * Clean editing-first rhythm: full-bleed jogger zoom -> whip cut into deep-breath close-up -> crimson GALAT hit.
 */
export const Scene1_Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const galatActive = frame >= 506;
  const beat1ExitOp = interpolate(frame, [240, 252], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gentle breathing expansion inside close-up portal
  const breathZoom =
    frame < 506
      ? interpolate(frame, [248, 430, 505], [1.02, 1.18, 1.24], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1.32;

  const portalSpring = spring({
    frame: Math.max(0, frame - 246),
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.78 },
  });

  const hookExitOp = interpolate(frame, [205, 224], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="winter-morning-walk/bg-park-sunny.png"
      endBackdropSrc="winter-morning-walk/bg-park-smog.png"
      crossfadeFrames={[190, 320]}
      lightingPreset="dramatic-dim"
      lightingIntensity={0.4}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[510, 514]}
      shakeMagnitude={5}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Brief single-line hook (exits cleanly once beat 1 closes so Beat 2 breathes) */}
      {frame <= 228 && (
        <div style={{ opacity: hookExitOp }}>
          <TopTitle
            punchLine="MORNING WALK?"
            emotion="danger"
            setupFontSize={46}
            top="6.8%"
            delayFrames={2}
          />
        </div>
      )}

      {/* Shot 1 (0..252): Full-bleed morning jogger with speed-ramped push-in zoom */}
      {beat1ExitOp > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1ExitOp }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.0, y: 0 },
              { frame: 170, scale: 1.13, y: -18 },
              { frame: 235, scale: 1.26, y: -34 },
              { frame: 252, scale: 1.44, y: -48 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("winter-morning-walk/clips/jogger.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 32%",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.78} />
          <WordPunch
            text="6:00 AM"
            color="#38BDF8"
            fontSize={54}
            enterFrame={22}
            exitFrame={210}
            top="71%"
          />
        </AbsoluteFill>
      )}

      {/* Shot 2 (244..556): Whip-zoom into deep-breathing close-up -> hard crimson GALAT slam */}
      <WhipCut enterFrame={244} direction="zoom" durationFrames={12}>
        <AbsoluteFill>
          <FocalSpotlight
            innerRadiusPct={26}
            edgeOpacity={galatActive ? 0.9 : 0.72}
            tintColor={galatActive ? "55, 6, 8" : "6, 12, 22"}
          />

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(-40px) scale(${interpolate(
                portalSpring,
                [0, 1],
                [0.82, 1]
              )})`,
            }}
          >
            <div
              style={{
                width: 680,
                height: 680,
                borderRadius: "50%",
                overflow: "hidden",
                boxShadow: galatActive
                  ? "0 0 90px rgba(255,59,48,0.68), 0 32px 80px rgba(0,0,0,0.85)"
                  : "0 0 70px rgba(56,189,248,0.36), 0 32px 80px rgba(0,0,0,0.8)",
                backgroundColor: "#F8FAFC",
              }}
            >
              {!galatActive ? (
                <OffthreadVideo
                  src={staticFile("winter-morning-walk/clips/man-happy.mp4")}
                  muted
                  playbackRate={0.9}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 18%",
                    transform: `scale(${breathZoom})`,
                  }}
                />
              ) : (
                <OffthreadVideo
                  src={staticFile("winter-morning-walk/clips/man-pain.mp4")}
                  muted
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    objectPosition: "center 18%",
                    transform: `scale(${breathZoom})`,
                    filter: "contrast(1.14) saturate(1.18)",
                  }}
                />
              )}
            </div>
          </div>

          <WordPunch
            text="FRESH AIR?"
            color="#22C55E"
            fontSize={72}
            enterFrame={426}
            exitFrame={498}
            top="70%"
          />

          <RubberStamp
            text="GALAT!"
            delayFrames={510}
            color="#FF3B30"
            fillColor="rgba(16, 6, 8, 0.9)"
            rotate={-9}
            fontSize={98}
            sfxVolume={0.25}
            style={{
              position: "absolute",
              top: 1120,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={508} durationFrames={14} color="#FF3B30" peakOpacity={0.5} />

      <WidgetSfx sfx="softWhoosh" from={244} durationInFrames={32} volume={0.2} />
      <WidgetSfx sfx="uiPop" from={426} durationInFrames={25} volume={0.18} />
    </SceneStage>
  );
};
