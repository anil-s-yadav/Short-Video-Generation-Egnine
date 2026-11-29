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
 * Scene 3 — NSAID Blocks Prostaglandins -> Vessel Must Stay Open (10.30s - 17.87s | 454f @ 60fps)
 * Exact LOCAL speech sync:
 *   11..187 : "Yeh NSAID painkillers prostaglandins ko block karte hain,"
 *  204..445 : "jo dard toh rokte hain, par yahi chemical kidney ki khoon ki nali ko khula bhi rakhte hain."
 */
export const Scene3_VesselPinch: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [186, 200], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 45%, #231018 0%, #0C0F18 58%, #040509 100%)"
      macroGridColor="rgba(255, 174, 0, 0.07)"
      macroParticles
      driftMode="push-in"
      driftScaleEnd={1.05}
      shakeAtFrame={[196]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Beat 1 (0..200): Clean floating Blister Pack zooming in -> NSAID BLOCKS */}
      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.86} tintColor="20, 12, 18" />
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 0.9, rotateDeg: -4 },
              { frame: 115, scale: 1.08, rotateDeg: 2 },
              { frame: 200, scale: 1.2, rotateDeg: 4 },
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
                src={staticFile("the-painkiller-trap/cutout-blister.png")}
                style={{
                  width: 660,
                  height: 860,
                  objectFit: "contain",
                  filter: "drop-shadow(0 28px 54px rgba(0,0,0,0.86)) drop-shadow(0 0 36px rgba(255,174,0,0.28))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="NSAID BLOCKS"
            color="#FFAE00"
            fontSize={76}
            enterFrame={18}
            exitFrame={182}
            top="70%"
          />
        </AbsoluteFill>
      )}

      {/* Beat 2 (190..454): WhipCut left -> Clean 3D Pinched Kidney Blood Vessel + BLOOD VESSEL */}
      <WhipCut enterFrame={190} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.88} tintColor="48, 8, 12" />
          <PunchZoom
            keyframes={[
              { frame: 190, scale: 0.94, x: -30 },
              { frame: 320, scale: 1.12, x: 0 },
              { frame: 453, scale: 1.24, x: 20 },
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
                  filter: "drop-shadow(0 0 54px rgba(255,59,48,0.58))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="BLOOD VESSEL"
            color="#FF3B30"
            fontSize={76}
            enterFrame={305}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={194} durationFrames={12} color="#FFAE00" peakOpacity={0.35} />
      <WidgetSfx sfx="uiPop" from={18} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={190} durationInFrames={30} volume={0.2} />
    </SceneStage>
  );
};
