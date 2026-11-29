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
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 3 — High Heat Molecule Breakdown -> Trans Fat & Aldehydes (11.93s - 18.45s | 391f @ 60fps)
 * Exact LOCAL speech sync:
 *    4..168 : "Baar-baar tez aanch par tel ke molecules tootkar"
 *  180..380 : "trans fat aur aldehydes jaise toxic chemicals bana dete hain."
 */
export const Scene3_ToxicBreakdown: React.FC = () => {
  const frame = useCurrentFrame();

  const tremorX = frame < 180 ? Math.sin(frame * 1.4) * 4.5 : 0;
  const tremorY = frame < 180 ? Math.cos(frame * 1.9) * 3.5 : 0;

  const beat1Dim = interpolate(frame, [172, 212], [1, 0.35], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 50% 48%, #2B0D0E 0%, #100D16 58%, #05070B 100%)"
      macroGridColor="rgba(255, 174, 0, 0.08)"
      macroParticles
      driftMode="float"
      driftScaleEnd={1.05}
      shakeAtFrame={[178, 304]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      <AbsoluteFill style={{ opacity: 0.28, pointerEvents: "none" }}>
        <OffthreadVideo
          src={staticFile("reheated-cooking-oil/clips/oil-flame-heat.mp4")}
          muted
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(6px) brightness(0.65)",
          }}
        />
      </AbsoluteFill>

      <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="36, 8, 8" />

      <AbsoluteFill style={{ opacity: beat1Dim }}>
        <PunchZoom
          keyframes={[
            { frame: 0, scale: 0.94 },
            { frame: 170, scale: 1.16 },
            { frame: 390, scale: 1.24 },
          ]}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `translate(${tremorX}px, ${-35 + tremorY}px)`,
            }}
          >
            <Img
              src={staticFile("reheated-cooking-oil/cutout-molecule.png")}
              style={{
                width: 690,
                height: 980,
                objectFit: "contain",
                filter: "drop-shadow(0 0 54px rgba(255,59,48,0.62))",
                WebkitMaskImage:
                  "radial-gradient(ellipse 88% 90% at 54% 48%, rgba(0,0,0,1) 66%, rgba(0,0,0,0) 97%)",
              }}
            />
          </div>
        </PunchZoom>
      </AbsoluteFill>

      <WordPunch
        text="HIGH HEAT"
        color="#FFAE00"
        fontSize={76}
        enterFrame={10}
        exitFrame={168}
        top="70%"
      />

      <WhipCut enterFrame={174} direction="up" durationFrames={10}>
        <AbsoluteFill>
          <WordPunch
            text="TRANS FAT"
            color="#FF3B30"
            fontSize={88}
            enterFrame={178}
            exitFrame={240}
            top="48%"
          />

          <WordPunch
            text="ALDEHYDES"
            color="#FFAE00"
            fontSize={84}
            enterFrame={246}
            exitFrame={316}
            top="48%"
          />

          <RubberStamp
            text="TOXIC"
            subText="POISONOUS"
            delayFrames={302}
            color="#FF3B30"
            fillColor="rgba(16, 6, 8, 0.92)"
            rotate={-8}
            fontSize={88}
            sfxVolume={0.24}
            style={{
              position: "absolute",
              top: 1080,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
            }}
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={178} durationFrames={12} color="#FFAE00" peakOpacity={0.36} />
      <ImpactFlash atFrame={302} durationFrames={14} color="#FF3B30" peakOpacity={0.44} />

      <WidgetSfx sfx="uiPop" from={178} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="uiPop" from={246} durationInFrames={25} volume={0.18} />
    </SceneStage>
  );
};
