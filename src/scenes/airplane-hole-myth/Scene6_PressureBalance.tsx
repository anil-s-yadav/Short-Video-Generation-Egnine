import React from "react";
import {
  AbsoluteFill,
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
  WidgetSfx,
} from "../../engine";
import { HindiHudBadge } from "./HindiHud";

/**
 * Beat 6 — Cabin Pressure Equalization -> Outer Pane Load (Frames 636..789 / 0:21.20–0:26.33 @ 30fps)
 * "ये अंदर प्रेशर बराबर करके सारा दबाव सबसे मज़बूत बाहरी शीशे पर डाल देता है।"
 */
export const Scene6_PressureBalance: React.FC = () => {
  const frame = useCurrentFrame();

  const pointerAlpha = interpolate(frame, [92, 99], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[{ frame: 94, intensity: 4, durationFrames: 3 }]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="airHiss" from={8} durationInFrames={36} volume={0.14} />
      <WidgetSfx sfx="uiPop" from={14} durationInFrames={14} volume={0.16} />
      <WidgetSfx sfx="stampThud" from={94} durationInFrames={18} volume={0.23} />

      <ImpactFlash atFrame={94} durationFrames={8} color="#38BDF8" peakOpacity={0.34} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="34% 48%"
          keyframes={[
            { frame: 0, scale: 1.04 },
            { frame: 90, scale: 1.07 },
            { frame: 153, scale: 1.11 },
          ]}
        >
          <div style={{ position: "relative", width: 1080, height: 1920 }}>
            <OffthreadVideo
              src={staticFile("airplane-hole-myth/clips/clip4-pressure.mp4")}
              playbackRate={1.26}
              muted
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />

            {pointerAlpha > 0.01 && (
              <svg
                width={1080}
                height={1920}
                viewBox="0 0 1080 1920"
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  zIndex: 45,
                  opacity: pointerAlpha,
                }}
              >
                <line
                  x1={420}
                  y1={490}
                  x2={330}
                  y2={720}
                  stroke="#FACC15"
                  strokeWidth={3.5}
                  strokeDasharray="9 6"
                  strokeLinecap="round"
                />
                <circle cx={330} cy={720} r={9} fill="#FACC15" />
              </svg>
            )}
          </div>
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={44} edgeOpacity={0.56} tintColor="6, 14, 30" />
      </AbsoluteFill>

      <HindiHudBadge
        text="प्रेशर बराबर"
        enterFrame={14}
        exitFrame={86}
        top="20%"
        variant="pill"
        color="#22D3EE"
        bgColor="rgba(6, 15, 30, 0.92)"
        borderColor="#22D3EE"
        glowColor="rgba(34, 211, 238, 0.65)"
        fontSize={52}
      />

      <HindiHudBadge
        text="सबसे मज़बूत परत"
        enterFrame={92}
        top="20%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(12, 34, 72, 0.94)"
        borderColor="#FACC15"
        glowColor="rgba(56, 189, 248, 0.72)"
        fontSize={50}
      />
    </SceneStage>
  );
};
