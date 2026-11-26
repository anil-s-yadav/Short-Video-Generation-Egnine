import React from "react";
import { AbsoluteFill } from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { VideoProjectConfig } from "../types";
import { AudioLayer } from "../components/AudioLayer";
import { SceneRenderer } from "../components/SceneRenderer";
import { VisualOverlays } from "../components/VisualOverlays";
import { TRANSITION_DURATION_FRAMES } from "./YouTubeExplainer";

export const YouTubeShort: React.FC<VideoProjectConfig> = ({
  title,
  topic,
  fps,
  theme,
  audio,
  captions,
  scenes,
  seamlessLoop = true,
}) => {
  // Enforce YouTube Shorts Safe Zone for captions: bottom ~450px, maxWidth 840px
  const mobileCaptions = {
    ...captions,
    fontSize: captions.fontSize || 46,
    safeZoneBottom: 450,
    maxWidth: 840,
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.backgroundColor,
        fontFamily: theme.fontFamily || "Montserrat, sans-serif",
      }}
    >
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
                  captionsConfig={mobileCaptions}
                />
              </TransitionSeries.Sequence>

              {!isLast && (
                <TransitionSeries.Transition
                  presentation={
                    nextScene?.transition === "slide"
                      ? slide({ direction: "from-bottom" })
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

      {/* Top Progress bar and safe-zone header overlays */}
      <VisualOverlays
        title={title}
        topic={topic}
        accentColor={theme.accentColor}
        showWatermark={true}
        isShort={true}
      />

      {/* Audio Layer with seamless loop support */}
      <AudioLayer audio={audio} seamlessLoop={seamlessLoop} />
    </AbsoluteFill>
  );
};
