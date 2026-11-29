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
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 2 — Samose / Poori (with punch text!) -> Clean Oil -> Chemical Dhamaka (4.93s - 11.93s | 420f @ 60fps)
 * Exact LOCAL speech sync:
 *   12..82  : "Garma-garam samose hon" -> SAMOSA text
 *   82..152 : "ya ghar ki poori," -> GHAR KI POORI text
 *  171..264 : "tel dekhne mein saaf lagta hai," -> SAAF?
 *  278..410 : "par andar chemical dhamaka ho chuka hai." -> DHAMAKA!
 */
export const Scene2_IllusionVsBlast: React.FC = () => {
  const frame = useCurrentFrame();

  const blastShockScale = interpolate(frame, [280, 380], [0.65, 1.55], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const blastShockOp = interpolate(frame, [280, 308, 395, 419], [0, 0.65, 0.25, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="reheated-cooking-oil/bg-clean-pan.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.06}
      focusForeground
      blurMaxPx={9}
      shakeAtFrame={[280, 336]}
      shakeMagnitude={5.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Beat 1 (0..86): Crispy Samosas + SAMOSA text */}
      <WhipCut enterFrame={0} exitFrame={78} direction="zoom" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.78} />
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.9, y: 15 },
              { frame: 78, scale: 1.14, y: -15 },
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
                src={staticFile("reheated-cooking-oil/cutout-samosa.png")}
                style={{
                  width: 880,
                  height: 680,
                  objectFit: "contain",
                  filter: "drop-shadow(0 28px 50px rgba(0,0,0,0.8))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="SAMOSA"
            color="#FFAE00"
            fontSize={86}
            enterFrame={10}
            exitFrame={74}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Beat 2 (76..166): WhipCut -> Golden Pooris + GHAR KI POORI text */}
      <WhipCut enterFrame={76} exitFrame={158} direction="left" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.78} />
          <PunchZoom
            keyframes={[
              { frame: 76, scale: 0.94 },
              { frame: 158, scale: 1.16 },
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
                src={staticFile("reheated-cooking-oil/cutout-pooris.png")}
                style={{
                  width: 820,
                  height: 540,
                  objectFit: "contain",
                  filter: "drop-shadow(0 28px 50px rgba(0,0,0,0.82))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="GHAR KI POORI"
            color="#FFAE00"
            fontSize={74}
            enterFrame={84}
            exitFrame={154}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Beat 3 (156..280): Golden Clear Oil Bowl + SAAF? */}
      <WhipCut enterFrame={156} exitFrame={272} direction="zoom" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.8} tintColor="10, 18, 28" />
          <PunchZoom
            keyframes={[
              { frame: 156, scale: 0.92 },
              { frame: 272, scale: 1.12 },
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
                src={staticFile("reheated-cooking-oil/cutout-clean-oil-bowl.png")}
                style={{
                  width: 780,
                  height: 660,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 42px rgba(255,205,70,0.38))",
                }}
              />
            </div>
          </PunchZoom>
          <WordPunch
            text="SAAF?"
            color="#38BDF8"
            fontSize={76}
            enterFrame={178}
            exitFrame={266}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Beat 4 (272..420): Chemical Blast! Shattering Molecule + DHAMAKA! */}
      <WhipCut enterFrame={272} direction="zoom" durationFrames={9}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.9} tintColor="68, 8, 12" />

          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "47%",
              width: 560,
              height: 560,
              borderRadius: "50%",
              border: "8px solid #FF3B30",
              transform: `translate(-50%, -50%) scale(${blastShockScale})`,
              opacity: blastShockOp,
              boxShadow: "0 0 55px rgba(255,59,48,0.8)",
              pointerEvents: "none",
            }}
          />

          <PunchZoom
            keyframes={[
              { frame: 272, scale: 0.88, rotateDeg: -4 },
              { frame: 350, scale: 1.14, rotateDeg: 2 },
              { frame: 419, scale: 1.24, rotateDeg: 5 },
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
                src={staticFile("reheated-cooking-oil/cutout-molecule.png")}
                style={{
                  width: 680,
                  height: 940,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 56px rgba(255,59,48,0.68))",
                  WebkitMaskImage:
                    "radial-gradient(ellipse 88% 90% at 54% 48%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 97%)",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="DHAMAKA!"
            color="#FF3B30"
            fontSize={88}
            enterFrame={330}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={278} durationFrames={16} color="#FFFFFF" peakOpacity={0.55} />
      <ImpactFlash atFrame={334} durationFrames={14} color="#FF3B30" peakOpacity={0.45} />

      <WidgetSfx sfx="uiPop" from={10} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={76} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={156} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="stampThud" from={278} durationInFrames={35} volume={0.24} />
    </SceneStage>
  );
};
