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
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 2 — OTC Quick Relief Illusion -> Silent Kidney Destruction (3.93s - 10.30s | 382f @ 60fps)
 * Exact LOCAL speech sync:
 *    5..212 : "Bina parche ke milne wali yeh goliyaan dard toh minton mein gaayab kar deti hain,"
 *  221..374 : "par kidney mein chupchaap tabaahi shuru ho jaati hai."
 */
export const Scene2_ReliefIllusion: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Op = interpolate(frame, [205, 220], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Crimson danger pulse on kidney during destruction reveal
  const redPulse = 0.72 + Math.sin(frame * 0.22) * 0.16;

  return (
    <SceneStage
      mode="room"
      backdropSrc="the-painkiller-trap/bg-bedside-pill.png"
      lightingPreset="dramatic-dim"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[216, 260]}
      shakeMagnitude={5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Beat 1 (0..220): Full-bleed hand popping pill from blister + QUICK RELIEF? */}
      {beat1Op > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Op }}>
          <PunchZoom
            keyframes={[
              { frame: 0, scale: 1.02, y: 0 },
              { frame: 140, scale: 1.15, y: -15 },
              { frame: 220, scale: 1.3, y: -35 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("the-painkiller-trap/clips/hand-pill.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.78} tintColor="8, 16, 24" />
          <WordPunch
            text="FAST RELIEF?"
            color="#38BDF8"
            fontSize={76}
            enterFrame={96}
            exitFrame={204}
            top="70%"
          />
        </AbsoluteFill>
      )}

      {/* Beat 2 (210..382): WhipCut zoom -> Crimson creeping damage over kidney + SILENT DAMAGE */}
      <WhipCut enterFrame={210} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight
            innerRadiusPct={22}
            edgeOpacity={0.92}
            tintColor={`68, 6, 10`}
          />
          <PunchZoom
            keyframes={[
              { frame: 210, scale: 0.9 },
              { frame: 310, scale: 1.12 },
              { frame: 381, scale: 1.2 },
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
                src={staticFile("the-painkiller-trap/cutout-kidney.png")}
                style={{
                  width: 620,
                  height: 790,
                  objectFit: "contain",
                  filter: `drop-shadow(0 0 ${Math.round(58 * redPulse)}px rgba(255,59,48,0.82))`,
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="SILENT DAMAGE"
            color="#FF3B30"
            fontSize={78}
            enterFrame={256}
            top="70%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={214} durationFrames={15} color="#FF3B30" peakOpacity={0.48} />
      <WidgetSfx sfx="uiPop" from={96} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={210} durationInFrames={28} volume={0.2} />
      <WidgetSfx sfx="stampThud" from={256} durationInFrames={30} volume={0.22} />
    </SceneStage>
  );
};
