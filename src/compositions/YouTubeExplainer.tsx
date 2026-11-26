import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { VideoProjectConfig } from "../types";
import { AudioLayer } from "../components/AudioLayer";
import { SceneRenderer } from "../components/SceneRenderer";
import { VisualOverlays } from "../components/VisualOverlays";

export const TRANSITION_DURATION_FRAMES = 15;

export const calculateTotalFrames = (
  scenes: VideoProjectConfig["scenes"],
  fps: number
): number => {
  if (!scenes || scenes.length === 0) return 30 * fps;

  const totalRawFrames = scenes.reduce(
    (acc, s) => acc + Math.round(s.durationInSeconds * fps),
    0
  );

  // Transitions subtract overlapping frames
  const transitionOverlap = Math.max(0, scenes.length - 1) * TRANSITION_DURATION_FRAMES;
  return Math.max(fps, totalRawFrames - transitionOverlap);
};

export const YouTubeExplainer: React.FC<VideoProjectConfig> = ({
  title,
  topic,
  fps,
  theme,
  audio,
  captions,
  scenes,
  seamlessLoop = false,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.backgroundColor,
        fontFamily: theme.fontFamily || "Montserrat, sans-serif",
      }}
    >
      {/* Visual Scenes Timeline */}
      <TransitionSeries>
        {scenes.map((scene, index) => {
          const sceneDurationInFrames = Math.round(scene.durationInSeconds * fps);
          const isLast = index === scenes.length - 1;
          const nextScene = !isLast ? scenes[index + 1] : null;

          return (
            <React.Fragment key={scene.id || index}>
              <TransitionSeries.Sequence
                durationInFrames={sceneDurationInFrames}
              >
                <SceneRenderer
                  scene={scene}
                  theme={theme}
                  captionsConfig={captions}
                />
              </TransitionSeries.Sequence>

              {!isLast && (
                <TransitionSeries.Transition
                  presentation={
                    nextScene?.transition === "slide"
                      ? slide({ direction: "from-right" })
                      : fade()
                  }
                  timing={linearTiming({
                    durationInFrames: TRANSITION_DURATION_FRAMES,
                  })}
                />
              )}
            </React.Fragment>
          );
        })}
      </TransitionSeries>

      {/* Persistent Channel & Progress Overlays */}
      <VisualOverlays
        title={title}
        topic={topic}
        accentColor={theme.accentColor}
        isShort={false}
      />

      {/* Voiceover and Background Audio */}
      <AudioLayer audio={audio} seamlessLoop={seamlessLoop} />
    </AbsoluteFill>
  );
};
