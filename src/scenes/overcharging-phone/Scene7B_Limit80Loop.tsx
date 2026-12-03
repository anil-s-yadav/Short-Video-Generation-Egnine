import React from "react";
import {
  AbsoluteFill,
  OffthreadVideo,
  Sequence,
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
 * Beat 7B — 80% Limit Toggle Solution & Seamless Loop (Frames 925..1094 / 0:30.83–0:36.48 @ 30fps)
 * "सेटिंग्स में 80% चार्जिंग लिमिट ऑन कर लें— जिससे ये कभी 100% चार्ज होगा ही नहीं, [0.15s] क्योंकि [0.10s tail]"
 */
export const Scene7B_Limit80Loop: React.FC = () => {
  const frame = useCurrentFrame();

  // Smooth final 5-frame micro-dissolve + scale match reaching 1.0 on frame 168
  const loopBlend = interpolate(frame, [163, 168], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <SceneStage
      mode="room"
      driftMode="push-in"
      driftScaleEnd={1.0}
      shakeAtFrame={[
        { frame: 56, intensity: 3, durationFrames: 2 },
        { frame: 152, intensity: 2, durationFrames: 2 },
      ]}
      transitionIn={{ type: "none" }}
      transitionOut={{ type: "none" }}
    >
      <WidgetSfx sfx="mouseClick" from={54} durationInFrames={10} volume={0.21} />
      <WidgetSfx sfx="chime" from={62} durationInFrames={26} volume={0.18} />
      <WidgetSfx sfx="successDing" from={70} durationInFrames={28} volume={0.18} />
      <WidgetSfx sfx="softWhoosh" from={160} durationInFrames={10} volume={0.16} />

      <ImpactFlash atFrame={56} durationFrames={8} color="#22C55E" peakOpacity={0.32} />

      <AbsoluteFill>
        <PunchZoom
          transformOrigin="50% 52%"
          keyframes={[
            { frame: 0, scale: 1.0 },
            { frame: 56, scale: 1.04 },
            { frame: 162, scale: 1.08 },
          ]}
        >
          <OffthreadVideo
            src={staticFile("overcharging-phone/clips/clip7-toggle.mp4")}
            startFrom={12}
            playbackRate={1.0}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </PunchZoom>
        <FocalSpotlight innerRadiusPct={42} edgeOpacity={0.56} tintColor="6, 28, 18" />
      </AbsoluteFill>

      {/* Final 5-frame loop seam morph back toward Frame-0 bedside phone framing */}
      {loopBlend > 0.01 && (
        <Sequence from={164} layout="none">
          <AbsoluteFill style={{ opacity: loopBlend, zIndex: 55 }}>
            <PunchZoom
              transformOrigin="50% 60%"
              keyframes={[
                { frame: 0, scale: 1.09 },
                { frame: 5, scale: 1.04 },
              ]}
            >
              <OffthreadVideo
                src={staticFile("overcharging-phone/clips/clip1-hook.mp4")}
                muted
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            </PunchZoom>
            <FocalSpotlight innerRadiusPct={40} edgeOpacity={0.62} tintColor="18, 8, 8" />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Pops right when finger taps switch green on "ऑन कर लें" -> clears cleanly before 0.15s loop gap */}
      <HindiHudBadge
        text="80% लिमिट ON ✓"
        enterFrame={54}
        exitFrame={144}
        top="18.2%"
        variant="pill"
        color="#FFFFFF"
        bgColor="rgba(6, 78, 59, 0.96)"
        borderColor="#4ADE80"
        glowColor="rgba(34, 197, 94, 0.8)"
        fontSize={58}
      />

      {/* Standalone clean "क्योंकि..." flash synced right to final word (frames 152..165) */}
      <HindiHudBadge
        text="क्योंकि..."
        enterFrame={152}
        exitFrame={163}
        instantFrame0
        top="35%"
        variant="punch"
        color="#FACC15"
        glowColor="rgba(250, 204, 21, 0.85)"
        fontSize={86}
      />
    </SceneStage>
  );
};
