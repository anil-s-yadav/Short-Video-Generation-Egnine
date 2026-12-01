import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { montserratFont } from "../../components/paper/fonts";
import {
  FocalSpotlight,
  PunchZoom,
  SceneStage,
  WhipCut,
  WidgetSfx,
  WordPunch,
} from "../../engine";

/**
 * Scene 5 — Voltage Difference Physics & Extended Sparrow Analogy (1396..1894 frames / 8.32s)
 * - Beat 1 (0..216, 23.27..26.87s): "Kyunki current tabhi behta hai jab do points ke voltage mein farq ho."
 *   Minimalist `6,000 V = 6,000 V` -> `4,000 V GAP` comparison inside mobile safe zone.
 * - Beat 2 (210..498, 26.77..31.58s): "Bilkul ek taar par baithi chidiya ki tarah, jiske dono pair ek hi voltage par hote hain."
 *   Extended full-bleed `sparrow.mp4` with slow dynamic 1.0 -> 1.12 zoom + `SAME VOLTAGE`.
 */
export const Scene5_BirdPhysics: React.FC = () => {
  const frame = useCurrentFrame();

  const beat1Fade = interpolate(frame, [206, 218], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const showGap = frame >= 105 && frame < 218;

  return (
    <SceneStage
      mode="macro"
      macroGradient="radial-gradient(circle at 46% 42%, #0F233A 0%, #07111F 60%, #03070D 100%)"
      macroGridColor="rgba(56, 189, 248, 0.09)"
      lightingPreset="neutral"
      lightingIntensity={0.25}
      driftMode="float"
      driftScaleEnd={1.04}
      transitionIn={{ type: "dissolve", frames: 6 }}
      transitionOut={{ type: "dissolve", frames: 6 }}
    >
      <WidgetSfx sfx="uiPop" from={105} durationInFrames={16} volume={0.16} />
      <WidgetSfx sfx="softWhoosh" from={210} durationInFrames={16} volume={0.18} />

      {/* Beat 1 (0..218): Clean Circuit Potential Comparison */}
      {beat1Fade > 0.01 && (
        <AbsoluteFill style={{ opacity: beat1Fade }}>
          <div
            style={{
              position: "absolute",
              top: 520,
              left: 44,
              right: 136,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 56,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 28 }}>
              <div
                style={{
                  width: 224,
                  height: 224,
                  borderRadius: "50%",
                  backgroundColor: "rgba(14, 116, 144, 0.25)",
                  border: "6px solid #22D3EE",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 36px rgba(34,211,238,0.4)",
                }}
              >
                <span style={{ fontFamily: montserratFont, fontWeight: 900, fontSize: 48, color: "#FFFFFF" }}>
                  6,000 V
                </span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 155,
                    height: 12,
                    borderRadius: 999,
                    backgroundColor: showGap ? "#FF3B30" : "#22D3EE",
                    boxShadow: showGap ? "0 0 24px #FF3B30" : "0 0 18px #22D3EE",
                  }}
                />
                <span
                  style={{
                    fontFamily: montserratFont,
                    fontWeight: 900,
                    fontSize: 28,
                    color: showGap ? "#FF3B30" : "#22D3EE",
                  }}
                >
                  {showGap ? "4,000 V GAP \u26A1" : "0V DIFF"}
                </span>
              </div>

              <div
                style={{
                  width: 224,
                  height: 224,
                  borderRadius: "50%",
                  backgroundColor: showGap ? "rgba(127, 29, 29, 0.32)" : "rgba(14, 116, 144, 0.25)",
                  border: `6px solid ${showGap ? "#FF3B30" : "#22D3EE"}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: showGap ? "0 0 36px rgba(255,59,48,0.5)" : "0 0 36px rgba(34,211,238,0.4)",
                }}
              >
                <span style={{ fontFamily: montserratFont, fontWeight: 900, fontSize: 48, color: "#FFFFFF" }}>
                  {showGap ? "2,000 V" : "6,000 V"}
                </span>
              </div>
            </div>
          </div>

          <WordPunch
            text="6,000 V = 6,000 V"
            color="#22D3EE"
            fontSize={58}
            enterFrame={16}
            exitFrame={100}
            top="63%"
            style={{ left: 60, right: 136 }}
          />
          <WordPunch
            text="4,000 V GAP"
            color="#FF3B30"
            fontSize={66}
            enterFrame={108}
            exitFrame={208}
            top="63%"
            style={{ left: 60, right: 136 }}
          />
        </AbsoluteFill>
      )}

      {/* Beat 2 (210..498): Extended Sparrow clip covering ALL of "jiske dono pair ek hi voltage par hote hain" */}
      <WhipCut enterFrame={210} direction="zoom" durationFrames={10}>
        <AbsoluteFill>
          <PunchZoom
            keyframes={[
              { frame: 210, scale: 1.0, y: 0 },
              { frame: 360, scale: 1.07, y: -15 },
              { frame: 498, scale: 1.13, y: -28 },
            ]}
          >
            <OffthreadVideo
              src={staticFile("electric-wire/clips/sparrow.mp4")}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </PunchZoom>
          <FocalSpotlight innerRadiusPct={34} edgeOpacity={0.78} />
          <WordPunch
            text="SAME VOLTAGE"
            color="#22C55E"
            fontSize={68}
            enterFrame={248}
            top="64%"
            style={{ left: 60, right: 136 }}
          />
        </AbsoluteFill>
      </WhipCut>
    </SceneStage>
  );
};
