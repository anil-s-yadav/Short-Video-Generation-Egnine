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
 * Scene 6 — 3 Practical Survival Rules (47.83s - 60.56s | 764 frames @ 60fps)
 * One clean focal visual per sub-beat driven by WhipCuts & PunchZooms:
 *  - "3 RULES" pop -> Giant Phone AQI 268 -> Whip cut to Yoga clip -> Solar flare clears cooker lid -> Cloth X vs N95 hero.
 */
export const Scene6_ThreeRules: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const aqiScreenNum = Math.round(
    interpolate(frame, [78, 172], [140, 268], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    })
  );

  // Rule 2 Sunlight flare shattering cooker lid
  const sunFlare = interpolate(frame, [300, 428], [0.2, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lidCrack = spring({
    frame: Math.max(0, frame - 428),
    fps,
    config: { damping: 12, stiffness: 185, mass: 0.8 },
  });
  const lidLiftY = interpolate(lidCrack, [0, 1], [0, -340]);
  const lidTilt = interpolate(lidCrack, [0, 1], [0, -22]);
  const lidOpacity = interpolate(lidCrack, [0, 0.55, 1], [1, 0.85, 0]);

  return (
    <SceneStage
      mode="room"
      backdropSrc="winter-morning-walk/bg-home-workout.png"
      endBackdropSrc="winter-morning-walk/bg-park-sunny.png"
      crossfadeFrames={[275, 385]}
      lightingPreset="morning-sunbeam"
      lightingIntensity={0.45}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[430, 668]}
      shakeMagnitude={4.5}
      transitionIn={{ type: "dissolve", frames: 8 }}
      transitionOut={{ type: "dissolve", frames: 8 }}
    >
      {/* Intro Snap (0..72): Big bold "3 RULES" punch */}
      <WordPunch
        text="3 RULES"
        color="#38BDF8"
        fontSize={106}
        enterFrame={6}
        exitFrame={66}
        top="44%"
      />

      {/* Rule 1A (68..188): Giant Centered Phone with Aligned 268 AQI Screen */}
      <WhipCut enterFrame={68} exitFrame={182} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={30} edgeOpacity={0.82} />
          <PunchZoom
            keyframes={[
              { frame: 68, scale: 0.92, y: 40 },
              { frame: 135, scale: 1.06, y: 10 },
              { frame: 182, scale: 1.18, y: -15 },
            ]}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "center",
                paddingBottom: 140,
                WebkitMaskImage:
                  "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 98%)",
              }}
            >
              <div style={{ position: "relative", width: 560, height: 1070 }}>
                <Img
                  src={staticFile("winter-morning-walk/prop-aqi-phone.png")}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "fill",
                    filter: "drop-shadow(0 28px 56px rgba(0,0,0,0.8))",
                  }}
                />
                {/* Exact flush OLED overlay */}
                <div
                  style={{
                    position: "absolute",
                    left: "14.0%",
                    top: "1.8%",
                    width: "57.2%",
                    height: "62.2%",
                    borderRadius: 28,
                    background:
                      "linear-gradient(180deg, #2D0912 0%, #14080E 65%, #090C15 100%)",
                    border: "2px solid rgba(255,59,48,0.7)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "28px 18px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      color: "#CBD5E1",
                      fontSize: 15,
                      fontWeight: 800,
                      fontFamily: "Montserrat, sans-serif",
                    }}
                  >
                    <span>6:00 AM</span>
                    <span>AQI APP</span>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div
                      style={{
                        color: aqiScreenNum >= 200 ? "#FF3B30" : "#FFAE00",
                        fontSize: 106,
                        fontWeight: 900,
                        lineHeight: 0.95,
                        fontFamily: "Montserrat, sans-serif",
                        textShadow: "0 0 28px rgba(255,59,48,0.65)",
                      }}
                    >
                      {aqiScreenNum}
                    </div>
                    <div
                      style={{
                        color: "#FFFFFF",
                        fontSize: 22,
                        fontWeight: 900,
                        marginTop: 8,
                        fontFamily: "Montserrat, sans-serif",
                      }}
                    >
                      AQI
                    </div>
                  </div>
                  <div
                    style={{
                      backgroundColor:
                        aqiScreenNum >= 200 ? "#FF3B30" : "#FFAE00",
                      color: "#FFFFFF",
                      fontSize: 21,
                      fontWeight: 900,
                      padding: "12px 16px",
                      borderRadius: 14,
                      width: "100%",
                      textAlign: "center",
                      fontFamily: "Montserrat, sans-serif",
                    }}
                  >
                    {aqiScreenNum >= 200 ? "⚠ STAY HOME" : "CHECK"}
                  </div>
                </div>
              </div>
            </div>
          </PunchZoom>
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 1B (180..288): Full-Bleed Indoor Workout Clip */}
      <WhipCut enterFrame={180} exitFrame={280} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 180, scale: 1.04 },
              { frame: 280, scale: 1.18 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("winter-morning-walk/clips/yoga-indoor.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 32%",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={32} edgeOpacity={0.74} tintColor="6, 20, 14" />
          <WordPunch
            text="200+ = INDOORS"
            color="#22C55E"
            fontSize={72}
            enterFrame={192}
            exitFrame={276}
            top="69%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 2 (278..548): Full-Screen Sunny Park + Cooker Lid Shattered by Sunlight */}
      <WhipCut enterFrame={278} exitFrame={538} direction="zoom" durationFrames={12}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 278, scale: 1.02 },
              { frame: 430, scale: 1.12 },
              { frame: 538, scale: 1.24 },
            ]}
          >
            <Img
              src={staticFile("winter-morning-walk/bg-park-sunny.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 48%",
              }}
            />
          </PunchZoom>

          {/* Golden solar flare expanding across top-right */}
          <div
            style={{
              position: "absolute",
              top: -140,
              right: -140,
              width: 920,
              height: 920,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(255,235,145,0.92) 0%, rgba(255,174,0,0.4) 48%, rgba(255,174,0,0) 75%)",
              opacity: sunFlare,
              mixBlendMode: "screen",
              pointerEvents: "none",
            }}
          />

          <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.68} />

          {/* Horizontal Cooker Lid gets blown upward off the park by sunrise heat */}
          {lidOpacity > 0.01 && (
            <div
              style={{
                position: "absolute",
                top: 460 + lidLiftY,
                left: "50%",
                transform: `translateX(-50%) rotate(${-90 + lidTilt}deg)`,
                width: 330,
                height: 780,
                opacity: lidOpacity,
                pointerEvents: "none",
                filter: "drop-shadow(-24px 0 40px rgba(0,0,0,0.8))",
              }}
            >
              <Img
                src={staticFile("winter-morning-walk/cutout-cooker-lid.png")}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
            </div>
          )}

          <WordPunch
            text="WALK IN SUN"
            color="#FFAE00"
            fontSize={78}
            enterFrame={335}
            exitFrame={532}
            top="69%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 3A (536..674): Huge Cloth Mask Crossed Out */}
      <WhipCut enterFrame={536} exitFrame={664} direction="left" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="36, 8, 12" />
          <PunchZoom
            keyframes={[
              { frame: 536, scale: 0.94 },
              { frame: 666, scale: 1.12 },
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
              <Img
                src={staticFile("winter-morning-walk/cutout-cloth-mask.png")}
                style={{
                  width: 470,
                  height: 720,
                  objectFit: "contain",
                  filter: "grayscale(0.35) brightness(0.9) drop-shadow(0 28px 46px rgba(0,0,0,0.85))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="NO CLOTH"
            color="#FF3B30"
            fontSize={80}
            enterFrame={578}
            exitFrame={660}
            top="69%"
          />
        </AbsoluteFill>
      </WhipCut>

      {/* Rule 3B (662..764): Whip Zoom Pop onto Luminous N95 Mask Hero */}
      <WhipCut enterFrame={662} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <FocalSpotlight innerRadiusPct={26} edgeOpacity={0.86} tintColor="6, 28, 22" />
          <PunchZoom
            keyframes={[
              { frame: 662, scale: 0.88 },
              { frame: 763, scale: 1.12 },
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
              <Img
                src={staticFile("winter-morning-walk/prop-n95-mask.png")}
                style={{
                  width: 820,
                  height: 820,
                  objectFit: "contain",
                  filter: "drop-shadow(0 0 56px rgba(34,197,94,0.62))",
                }}
              />
            </div>
          </PunchZoom>

          <WordPunch
            text="N95 MASK"
            color="#22C55E"
            fontSize={86}
            enterFrame={676}
            top="69%"
          />
        </AbsoluteFill>
      </WhipCut>

      <ImpactFlash atFrame={428} durationFrames={16} color="#FFAE00" peakOpacity={0.5} />
      <ImpactFlash atFrame={668} durationFrames={14} color="#22C55E" peakOpacity={0.42} />

      <WidgetSfx sfx="uiPop" from={8} durationInFrames={25} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={68} durationInFrames={30} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={180} durationInFrames={30} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={278} durationInFrames={32} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={536} durationInFrames={30} volume={0.18} />
      <WidgetSfx sfx="successDing" from={672} durationInFrames={35} volume={0.22} />
    </SceneStage>
  );
};
