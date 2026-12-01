import React from "react";
import {
  AbsoluteFill,
  Img,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  ImpactFlash,
  PunchZoom,
  RubberStamp,
  SceneStage,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 6 — The Step Voltage Lightning Strike (1895..2418 frames / 8.73s -> 0:31.58..0:40.32)
 * - Deleted Beat 1 `BIG STEP!` filler completely; opens immediately on lightning-bolt stride!
 * - Beat 1 (0..286): "Lekin bhaagne ka bada kadam rakhte hi ek pair zyada aur doosra kam voltage par aata hai."
 * - Beat 2 (286..523): "Is step voltage se current ek pair se ghuskar shareer se nikal jaata hai."
 *   (Synced with BGM dropout at 36.15s..37.50s + `STEP VOLTAGE` stamp inside safe zone)
 */
export const Scene6_StepVoltage: React.FC = () => {
  const frame = useCurrentFrame();

  // Exact climax on "Is step voltage se..." (~36.35s = local frame 286)
  const zapFrame = 286;
  const inZapClimax = frame >= zapFrame;

  return (
    <SceneStage
      mode="room"
      backdropSrc="electric-wire/cutouts/bg-rainy-road.png"
      lightingPreset={inZapClimax ? "alert-red" : "night"}
      lightingIntensity={inZapClimax ? 0.65 : 0.42}
      driftMode="push-in"
      driftScaleEnd={1.06}
      shakeAtFrame={[288, 294]}
      shakeMagnitude={5}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="uiPop" from={12} durationInFrames={16} volume={0.18} />
      <WidgetSfx sfx="electricZap" from={zapFrame} durationInFrames={26} volume={0.24} />
      <WidgetSfx sfx="stampThud" from={zapFrame + 8} durationInFrames={22} volume={0.24} />

      <ImpactFlash atFrame={zapFrame} durationFrames={16} color="#22D3EE" peakOpacity={0.75} />
      <ImpactFlash atFrame={zapFrame + 6} durationFrames={14} color="#FF3B30" peakOpacity={0.5} />

      <AbsoluteFill>
        <FocalSpotlight
          innerRadiusPct={28}
          edgeOpacity={inZapClimax ? 0.92 : 0.82}
          tintColor={inZapClimax ? "60, 5, 10" : "8, 14, 28"}
        />

        <PunchZoom
          keyframes={[
            { frame: 0, scale: 0.96 },
            { frame: 275, scale: 1.05 },
            { frame: 306, scale: 1.15 },
            { frame: 523, scale: 1.2 },
          ]}
        >
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            {/* Back Foot Ring Badge (6,000 V High) lifted cleanly into mobile Shorts safe zone */}
            <div
              style={{
                position: "absolute",
                bottom: 625,
                left: 72,
                padding: "10px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(127, 29, 29, 0.94)",
                border: "4px solid #FF3B30",
                boxShadow: "0 0 32px rgba(255,59,48,0.65)",
                zIndex: 25,
              }}
            >
              <span style={{ fontFamily: montserratFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF" }}>
                6,000 V
              </span>
            </div>

            {/* Front Foot Ring Badge (2,000 V Low) lifted cleanly + >=12% right margin */}
            <div
              style={{
                position: "absolute",
                bottom: 605,
                right: 145,
                padding: "10px 24px",
                borderRadius: 999,
                backgroundColor: "rgba(14, 116, 144, 0.94)",
                border: "4px solid #38BDF8",
                boxShadow: "0 0 32px rgba(56,189,248,0.65)",
                zIndex: 25,
              }}
            >
              <span style={{ fontFamily: montserratFont, fontWeight: 900, fontSize: 38, color: "#FFFFFF" }}>
                2,000 V
              </span>
            </div>

            {/* Hero Lightning-Stride Cutout lifted cleanly above Shorts UI */}
            <div
              style={{
                position: "absolute",
                bottom: 580,
                left: 0,
                right: 50,
                display: "flex",
                justifyContent: "center",
                zIndex: 30,
              }}
            >
              <Img
                src={staticFile("electric-wire/cutouts/man-lightning.png")}
                style={{
                  width: 820,
                  height: 1090,
                  objectFit: "contain",
                  filter: inZapClimax
                    ? "drop-shadow(0 0 42px rgba(34,211,238,0.9)) drop-shadow(0 28px 50px rgba(0,0,0,0.95))"
                    : "drop-shadow(0 26px 46px rgba(0,0,0,0.9))",
                }}
              />
            </div>
          </div>
        </PunchZoom>

        {!inZapClimax && (
          <WordPunch
            text="4,000 V GAP"
            color="#FFAE00"
            fontSize={68}
            enterFrame={95}
            exitFrame={280}
            top="20.5%"
            style={{ left: 60, right: 136 }}
          />
        )}

        {inZapClimax && (
          <div
            style={{
              position: "absolute",
              top: 930,
              left: "46%",
              transform: "translateX(-50%)",
              zIndex: 55,
            }}
          >
            <RubberStamp
              text="STEP VOLTAGE"
              delayFrames={zapFrame + 2}
              color="#FF3B30"
              rotate={-5}
              fontSize={68}
            />
          </div>
        )}
      </AbsoluteFill>
    </SceneStage>
  );
};
