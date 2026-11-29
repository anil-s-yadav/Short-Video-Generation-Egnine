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
 * Scene 4 — Blood Supply Shrunk -> Filters Dying -> Zero Early Symptoms (17.87s - 27.58s | 583f @ 60fps)
 * Exact LOCAL speech sync:
 *   12..229 : "Iske band hote hi kidney ke filters tak jaane wali supply sikud jaati hai."
 *  248..432 : "Oxygen ke bina laakhon filters chupchaap marne lagte hain,"
 *  453..574 : "aur shuruat mein koi lakshan bhi nahi dikhta."
 */
export const Scene4_FiltersDying: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [224, 238], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 45%, #280B12 0%, #0C0E16 58%, #040509 100%)"
      macroGridColor="rgba(255, 59, 48, 0.06)"
      macroParticles
      driftMode="push-in"
      driftScaleEnd={1.05}
      shakeAtFrame={[238, 466]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Beat 1 (0..238): Extreme tight punch zoom onto pinched vessel narrowing -> SUPPLY CUT */}
      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <FocalSpotlight innerRadiusPct={24} edgeOpacity={0.9} tintColor="60, 8, 12" />
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.05, x: 0 },
              { frame: 120, scale: 1.28, x: 10 },
              { frame: 238, scale: 1.44, x: 18 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-45px)",
              }}
            >
              <Img
                src={staticFile("the-painkiller-trap/cutout-pinched-vessel.png")}
                style={{
                  width: 900,
                  height: 460,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 58px rgba(255,59,48,0.68))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="SUPPLY CUT"
            color="#FF3B30"
            fontSize={82}
            enterFrame={98}
            exitFrame={224}
            top="70%"
          />
        </AbsoluteFill>
      )}

      {/* Beat 2 (228..446): WhipCut zoom -> Degenerated Grey vs Healthy Red Nephron Filter + FILTERS DYING */}
      <WhipCut enterFrame={228} exitFrame={438} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.88} tintColor="28, 10, 14" />
          <PunchZoom
            keyframes={[
              { frame: 228, scale: 0.92, x: -20 },
              { frame: 350, scale: 1.12, x: 45 },
              { frame: 440, scale: 1.22, x: 65 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-45px)",
              }}
            >
              <Img
                src={staticFile("the-painkiller-trap/cutout-nephron-filter.png")}
                style={{
                  width: 720,
                  height: 920,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 48px rgba(255,59,48,0.48))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="FILTERS DYING"
            color="#FF3B30"
            fontSize={76}
            enterFrame={310}
            exitFrame={432}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Beat 3 (436..583): WhipCut left -> Moody Bedside Painkiller Pack + NO SYMPTOMS stamp */}
      <WhipCut enterFrame={436} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 436, scale: 1.02 },
              { frame: 582, scale: 1.18 },
            ]}
          >
            <Img
              src={staticFile("the-painkiller-trap/bg-bedside-pill.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
                filter: "brightness(0.76) saturate(0.7)",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.84} tintColor="10, 12, 18" />

          <RubberStamp
            text="NO SYMPTOMS"
            delayFrames={468}
            color="#FFAE00"
            fillColor="rgba(12, 12, 18, 0.92)"
            rotate={-7}
            fontSize={70}
            sfxVolume={0.22}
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

      <ImpactFlash atFrame={232} durationFrames={13} color="#FF3B30" peakOpacity={0.4} />
      <ImpactFlash atFrame={468} durationFrames={12} color="#FFAE00" peakOpacity={0.34} />

      <WidgetSfx sfx="uiPop" from={98} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={228} durationInFrames={28} volume={0.2} />
      <WidgetSfx sfx="heartbeatLow" from={312} durationInFrames={45} volume={0.22} />
      <WidgetSfx sfx="softWhoosh" from={436} durationInFrames={28} volume={0.18} />
    </SceneStage>
  );
};
