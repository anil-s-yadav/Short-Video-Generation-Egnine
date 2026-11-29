import React from "react";
import {
  AbsoluteFill,
  Img,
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
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 4 — Damaged Arteries, Cholesterol Plaque & Blocked Heart (18.45s - 25.05s | 396f @ 60fps)
 * Exact LOCAL speech sync:
 *    7..122 : "Yeh seedhe nason ko damage karte hain,"
 *  134..217 : "bad cholesterol jamate hain,"
 *  226..379 : "aur chupchaap dil ki nasein block karne lagte hain."
 */
export const Scene4_ArteryBlockage: React.FC = () => {
  const frame = useCurrentFrame();

  const stressBeat = 1 + Math.max(0, Math.sin(frame * 0.24)) * 0.07;
  const beat1Exit = interpolate(frame, [218, 232], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 45%, #2E0910 0%, #0E0A14 60%, #040509 100%)"
      macroGridColor="rgba(255, 59, 48, 0.07)"
      macroParticles
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[132, 294]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {beat1Exit > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Exit }}>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.88} tintColor="48, 8, 12" />
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.92, x: -20, y: 20 },
              { frame: 118, scale: 1.08, x: 0, y: 0 },
              { frame: 230, scale: 1.26, x: 25, y: -30 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-40px)",
              }}
            >
              <Img
                src={staticFile("reheated-cooking-oil/cutout-plaque-artery.png")}
                style={{
                  width: 820,
                  height: 920,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 50px rgba(255,140,40,0.48))",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 88% 88% at 54% 54%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 97%)",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="ARTERY DAMAGE"
            color="#FF3B30"
            fontSize={72}
            enterFrame={10}
            exitFrame={122}
            top="70%"
          />

          <WordPunch
            text="PLAQUE BUILDUP"
            color="#FFAE00"
            fontSize={72}
            enterFrame={132}
            exitFrame={220}
            top="70%"
          />
        </AbsoluteFill>
      )}

      <WhipCut enterFrame={222} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={22} edgeOpacity={0.92} tintColor="72, 6, 10" />
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(-40px) scale(${stressBeat})`,
            }}
          >
            <Img
              src={staticFile("reheated-cooking-oil/cutout-heart.png")}
              style={{
                width: 640,
                height: 820,
                objectFit: "contain",
                filter: "drop-shadow(0 0 65px rgba(255,59,48,0.72))",
              }}
            />
          </div>

          <RubberStamp
            text="BLOCKED!"
            delayFrames={294}
            color="#FF3B30"
            fillColor="rgba(14, 6, 8, 0.92)"
            rotate={-8}
            fontSize={84}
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

      <ImpactFlash atFrame={132} durationFrames={12} color="#FFAE00" peakOpacity={0.34} />
      <ImpactFlash atFrame={294} durationFrames={15} color="#FF3B30" peakOpacity={0.48} />

      <WidgetSfx sfx="uiPop" from={132} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="heartbeatLow" from={224} durationInFrames={45} volume={0.22} />
      <WidgetSfx sfx="heartbeatLow" from={330} durationInFrames={45} volume={0.22} />
    </SceneStage>
  );
};
