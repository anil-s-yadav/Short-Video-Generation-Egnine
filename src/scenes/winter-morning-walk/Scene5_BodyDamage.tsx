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
  MagnifierLens,
  PunchZoom,
  RubberStamp,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 5 — PM 2.5 Microscopic -> Lungs -> Blood -> Heart -> Cigarette (35.05s - 47.83s | 767 frames @ 60fps)
 * Clean editing-first sequence: ONE giant focal element per beat, rapid WhipCuts between organs, zero stacked text boxes.
 */
export const Scene5_BodyDamage: React.FC = () => {
  const frame = useCurrentFrame();

  const act1Exit = interpolate(frame, [324, 342], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Realistic cardiac lub-dub pulse on heart beat
  const heartPulse = 1 + Math.max(0, Math.sin(frame * 0.34)) * 0.085;

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 45%, #1E0910 0%, #0A0D16 58%, #04060B 100%)"
      macroGridColor="rgba(255, 59, 48, 0.06)"
      macroParticles
      driftMode="float"
      driftScaleEnd={1.04}
      shakeAtFrame={[506, 674]}
      shakeMagnitude={5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* ACT 1 (0..342): Borderless Hair vs PM2.5 + Gliding Optical Magnifier */}
      {act1Exit > 0.01 && (
        <AbsoluteFill style={{ opacity: act1Exit }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.96 },
              { frame: 200, scale: 1.04 },
              { frame: 340, scale: 1.15 },
            ]}
          >
            <div
              style={{
                position: "absolute",
                top: 390,
                left: 60,
                width: 960,
                height: 660,
              }}
            >
              <MagnifierLens
                width={960}
                height={660}
                lensSize={260}
                zoom={1.75}
                startFrame={14}
                durationFrames={215}
                ringColor="#FF3B30"
                path={[
                  { x: 220, y: 310 },
                  { x: 520, y: 270 },
                  { x: 700, y: 310 },
                  { x: 640, y: 350 },
                ]}
              >
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "40px 60px",
                  }}
                >
                  {/* Golden Hair Reference Cylinder */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 18,
                    }}
                  >
                    <div
                      style={{
                        width: 126,
                        height: 390,
                        borderRadius: 64,
                        background:
                          "linear-gradient(90deg, #92400E 0%, #FBBF24 45%, #78350F 100%)",
                        boxShadow: "0 0 36px rgba(251, 191, 36, 0.35)",
                      }}
                    />
                    <span
                      style={{
                        color: "#FDE68A",
                        fontSize: 28,
                        fontWeight: 900,
                        fontFamily: "Montserrat, sans-serif",
                      }}
                    >
                      HAIR
                    </span>
                  </div>

                  {/* Huge Floating PM2.5 Particle */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <Img
                      src={staticFile("winter-morning-walk/prop-pm25-particle.png")}
                      style={{
                        width: 440,
                        height: 440,
                        objectFit: "contain",
                        filter: "drop-shadow(0 0 42px rgba(255,59,48,0.65))",
                      }}
                    />
                    <span
                      style={{
                        color: "#FF3B30",
                        fontSize: 30,
                        fontWeight: 900,
                        fontFamily: "Montserrat, sans-serif",
                      }}
                    >
                      PM 2.5
                    </span>
                  </div>
                </div>
              </MagnifierLens>
            </div>
          </PunchZoom>

          <WordPunch
            text="30x SMALLER"
            color="#FF3B30"
            fontSize={76}
            enterFrame={108}
            exitFrame={324}
            top="69%"
          />
        </AbsoluteFill>
      )}

      {/* ACT 2A (336..426): Full-Stage Glowing Lungs Whip-Zoom */}
      <WhipCut enterFrame={336} exitFrame={420} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.8} tintColor="10, 18, 34" />
          <PunchZoom
            keyframes={[
              { frame: 336, scale: 0.94 },
              { frame: 422, scale: 1.18 },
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
                src={staticFile("winter-morning-walk/prop-lungs-alveoli.png")}
                style={{
                  width: 680,
                  height: 760,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 55px rgba(56,189,248,0.52))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="1. LUNGS"
            color="#38BDF8"
            fontSize={74}
            enterFrame={346}
            exitFrame={416}
            top="71%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* ACT 2B (418..506): Full-Stage Bloodstream Whip-Left Cut */}
      <WhipCut enterFrame={418} exitFrame={500} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.84} tintColor="48, 12, 8" />
          <PunchZoom
            keyframes={[
              { frame: 418, scale: 0.96, x: 45 },
              { frame: 504, scale: 1.16, x: -35 },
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
                src={staticFile("winter-morning-walk/prop-bloodstream-3d.png")}
                style={{
                  width: 860,
                  height: 580,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 52px rgba(255,140,40,0.62))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="2. BLOOD"
            color="#FFAE00"
            fontSize={76}
            enterFrame={428}
            exitFrame={496}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* ACT 2C (498..586): Full-Stage Beating Heart Impact Cut */}
      <WhipCut enterFrame={498} exitFrame={578} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={24} edgeOpacity={0.86} tintColor="72, 6, 10" />
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translateY(-40px) scale(${heartPulse})`,
            }}
          >
            <Img
              src={staticFile("winter-morning-walk/prop-heart-3d.png")}
              style={{
                width: 660,
                height: 760,
                objectFit: "contain",
                filter: "drop-shadow(0 0 64px rgba(255,59,48,0.72))",
              }}
            />
          </div>
          <WordPunch
            text="3. HEART"
            color="#FF3B30"
            fontSize={80}
            enterFrame={508}
            exitFrame={574}
            top="71%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* ACT 3 (576..767): Giant Prohibition Cigarette -> LUNG DAMAGE Stamp */}
      <WhipCut enterFrame={576} direction="up" durationFrames={11}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="48, 6, 10" />
          <PunchZoom
            keyframes={[
              { frame: 576, scale: 0.9 },
              { frame: 672, scale: 1.06 },
              { frame: 766, scale: 1.15 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: "translateY(-50px)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: 660,
                  height: 660,
                  borderRadius: "50%",
                  border: "16px solid #FF3B30",
                  boxShadow:
                    "0 0 80px rgba(255,59,48,0.52), 0 32px 72px rgba(0,0,0,0.85)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={staticFile("winter-morning-walk/cutout-cigarette.png")}
                  style={{
                    width: 360,
                    height: 620,
                    objectFit: "contain",
                    transform: "rotate(-26deg)",
                    filter: "drop-shadow(0 20px 40px rgba(0,0,0,0.85))",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    width: 640,
                    height: 18,
                    backgroundColor: "#FF3B30",
                    transform: "rotate(42deg)",
                    boxShadow: "0 0 28px rgba(255,59,48,0.9)",
                  }}
                />
              </div>
            </div>
          </PunchZoom>

          <RubberStamp
            text="LUNG DAMAGE"
            delayFrames={672}
            color="#FF3B30"
            fillColor="rgba(14, 6, 8, 0.92)"
            rotate={-8}
            fontSize={74}
            sfxVolume={0.24}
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

      <ImpactFlash atFrame={504} durationFrames={12} color="#FF3B30" peakOpacity={0.38} />
      <ImpactFlash atFrame={672} durationFrames={15} color="#FF3B30" peakOpacity={0.48} />

      <WidgetSfx sfx="uiPop" from={108} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={336} durationInFrames={30} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={418} durationInFrames={30} volume={0.18} />
      <WidgetSfx sfx="heartbeatLow" from={500} durationInFrames={45} volume={0.22} />
      <WidgetSfx sfx="softWhoosh" from={576} durationInFrames={30} volume={0.2} />
    </SceneStage>
  );
};
