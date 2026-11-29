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
  SceneStage,
  SplitFlapCounter,
  WhipCut,
  WidgetSfx,
} from "../../engine";

/**
 * Scene 5 — Street Food Black Oil Boiled 10X A Day (25.05s - 29.05s | 240f @ 60fps)
 * Exact LOCAL speech sync:
 *   6..226 : "Aur baahar ke thelon par yahi kaala tel din mein 10 baar ubalta hai."
 */
export const Scene5_StreetTenXBoil: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [78, 92], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      backdropSrc="reheated-cooking-oil/bg-street-stall.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[166]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.04, x: 18 },
              { frame: 92, scale: 1.16, x: -16 },
            ]}
          >
            <Img
              src={staticFile("reheated-cooking-oil/bg-street-stall.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.76} />
        </AbsoluteFill>
      )}

      <WhipCut enterFrame={82} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 82, scale: 1.04 },
              { frame: 170, scale: 1.16 },
              { frame: 239, scale: 1.25 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("reheated-cooking-oil/clips/oil-street-boil.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.75) contrast(1.18)",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={28} edgeOpacity={0.82} tintColor="16, 8, 6" />

          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: "translateY(40px)",
            }}
          >
            <SplitFlapCounter
              fromValue={1}
              toValue={10}
              suffix="X"
              padDigits={2}
              startFrame={92}
              durationFrames={74}
              label="REBOIL"
              accentColor="#FF3B30"
              size="lg"
              sfxVolume={0.18}
            />
          </div>
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={168} durationFrames={14} color="#FF3B30" peakOpacity={0.44} />
      <WidgetSfx sfx="softWhoosh" from={82} durationInFrames={28} volume={0.2} />
    </SceneStage>
  );
};
