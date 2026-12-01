import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 7 — Feet-Together Shuffle & Seamless Wire-Spark Loop (2419..2781 / 6.05s -> 0:40.32..0:46.37)
 * - Beat 1 (0..64, 0:40.32..0:41.38): "Toh bachein kaise?" -> Upright `man-curious.png` + GREEN sneaker ground halo + `HOW TO SURVIVE`.
 * - Beat 2 (58..344, 0:41.28..0:46.05): "Dono pair chipkaakar, bina uthaye, chhote kadam ghaseet-te hue 30 feet door niklein."
 *   Clean ping-pong `shuffle.mp4` (4.25s..6.75s ONLY — zero lifted feet!) with gentle Remotion forward shuffle pulse
 *   + `TINY SHUFFLES` -> `30 FEET SAFE`.
 * - Beat 3 (345..362, final 0.30s on "Kyunki—" @ 0.92x + 6f safety pad):
 *   Flashes directly into opening broken sparking wire frame (`sparks.mp4`) with ZERO text clutter so both audio & video loop seamlessly!
 */
export const Scene7_ShuffleLoop: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const beat1Fade = interpolate(frame, [56, 66], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const walkEnter = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 215, mass: 0.78 },
  });
  const feetGlow = 0.82 + 0.18 * Math.sin(frame * 0.25);

  // Subtle 2-3px forward shuffle pulse on clean ping-pong clip
  const shufflePulseY = -Math.abs(Math.sin(frame * 0.34)) * 3;
  const shuffleSlideX = Math.sin(frame * 0.17) * 2.5;

  // Final 0.3s (local 345..362): crisp cross-reveal straight into opening sparks frame!
  const loopWireReveal = interpolate(frame, [344, 353], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="electric-wire/cutouts/bg-rainy-road.png"
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.28}
      driftMode="push-in"
      driftScaleEnd={1.03}
      shakeAtFrame={[60, 198, 345]}
      shakeMagnitude={3}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="uiPop" from={4} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="softWhoosh" from={58} durationInFrames={14} volume={0.18} />
      <WidgetSfx sfx="successDing" from={198} durationInFrames={36} volume={0.2} />
      <WidgetSfx sfx="electricZap" from={345} durationInFrames={18} volume={0.22} />

      <ImpactFlash atFrame={345} durationFrames={12} color="#22D3EE" peakOpacity={0.55} />

      {/* Beat 1 (0..66): Upright feet-together `man-curious` + green sneaker ring + HOW TO SURVIVE */}
      {beat1Fade > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Fade }}>
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.78} tintColor="6, 30, 22" />

          <div
            style={{
              position: "absolute",
              top: "18.2%",
              left: 60,
              right: 136,
              display: "flex",
              justifyContent: "center",
              zIndex: 55,
              pointerEvents: "none",
            }}
          >
            <span
              style={{
                fontFamily: montserratFont,
                fontWeight: 900,
                fontSize: 60,
                color: "#22C55E",
                WebkitTextStroke: "10px #050608",
                paintOrder: "stroke fill",
                textShadow: "0 8px 22px rgba(0,0,0,0.9)",
              }}
            >
              HOW TO SURVIVE
            </span>
          </div>

          {/* Glowing GREEN flat ground halo hugging his closed sneakers */}
          <div
            style={{
              position: "absolute",
              top: 1295,
              left: "47%",
              width: 450,
              height: 98,
              borderRadius: "50%",
              border: "6px solid #22C55E",
              background: "radial-gradient(ellipse, rgba(34,197,94,0.4) 0%, transparent 72%)",
              transform: `translateX(-50%) scale(${feetGlow})`,
              boxShadow: "0 0 38px rgba(34,197,94,0.75)",
              zIndex: 25,
            }}
          />

          <div
            style={{
              position: "absolute",
              bottom: 485,
              left: 0,
              right: 60,
              display: "flex",
              justifyContent: "center",
              transform: `scale(${interpolate(walkEnter, [0, 1], [0.9, 1])})`,
              zIndex: 30,
            }}
          >
            <Img
              src={staticFile("electric-wire/cutouts/man-curious.png")}
              style={{
                width: 760,
                height: 1090,
                objectFit: "contain",
                filter:
                  "drop-shadow(0 0 28px rgba(34,197,94,0.5)) drop-shadow(0 28px 46px rgba(0,0,0,0.88))",
              }}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Beat 2 (58..362): Clean ping-pong feet-glued-together shuffle clip + safety pulse */}
      <WhipCut enterFrame={58} direction="zoom" durationFrames={8}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 58, scale: 1.06, y: 0 },
              { frame: 200, scale: 1.12, y: -12 },
              { frame: 344, scale: 1.18, y: -22 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                transform: `translate(${shuffleSlideX}px, ${shufflePulseY}px)`,
              }}
            >
              <OffthreadVideo
                src={staticFile("electric-wire/clips/shuffle.mp4")}
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </div>
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={38} edgeOpacity={0.7} tintColor="4, 24, 16" />

          {/* Clean single-focus HUD callouts inside mobile safe zone (zero text clutter during final loop) */}
          <WordPunch
            text="TINY SHUFFLES"
            color="#38BDF8"
            fontSize={66}
            enterFrame={70}
            exitFrame={192}
            top="63%"
            style={{ left: 60, right: 136 }}
          />
          <WordPunch
            text="30 FEET SAFE"
            color="#22C55E"
            fontSize={74}
            enterFrame={198}
            exitFrame={334}
            top="63%"
            style={{ left: 60, right: 136 }}
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Final 0.3s ("Kyunki..." + pad): Crisp visual loop back onto opening broken cable sparks */}
      {loopWireReveal > 0.01 && (
        <AbsoluteFill style={{ opacity: loopWireReveal, zIndex: 70 }}>
          <PunchZoom
            transformOrigin="58% 72%"
            keyframes={[
              { frame: 344, scale: 1.12 },
              { frame: 362, scale: 1.0 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("electric-wire/clips/sparks.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.76} />
        </AbsoluteFill>
      )}
    </SceneStage>
  );
};
