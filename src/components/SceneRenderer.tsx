import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { CaptionsConfig, SceneItem, ThemeConfig } from "../types";
import { BRollLayer } from "./BRollLayer";
import { DynamicCaptions } from "./DynamicCaptions";
import { MotionGraphics } from "./MotionGraphics";

export interface SceneRendererProps {
  scene: SceneItem;
  theme: ThemeConfig;
  captionsConfig: CaptionsConfig;
  playTransitionSfx?: boolean;
}

export const SceneRenderer: React.FC<SceneRendererProps> = ({
  scene,
  theme,
  captionsConfig,
  playTransitionSfx = true,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.backgroundColor,
        fontFamily: theme.fontFamily || "Montserrat, sans-serif",
      }}
    >
      {/* Background B-Roll Layer (from public/clips/ or public/current/broll/) */}
      <BRollLayer
        src={scene.broll}
        type={scene.brollType}
        primaryColor={theme.primaryColor}
      />

      {/* Center Motion Graphics & Headings */}
      <AbsoluteFill
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <MotionGraphics
          mode={scene.mode}
          iconName={scene.icon}
          title={scene.title}
          subtitle={scene.subtitle}
          bullets={scene.bullets}
          primaryColor={theme.primaryColor}
          accentColor={theme.accentColor}
          stat={scene.stat}
          compare={scene.compare}
          timelineSteps={scene.timelineSteps}
          stampText={scene.stampText}
        />
      </AbsoluteFill>

      {/* Dynamic Voiceover Captions */}
      <DynamicCaptions
        text={scene.text}
        wordTimings={scene.captions}
        captionsConfig={captionsConfig}
      />

      {/* Subtle Whoosh sound effect at the start of each scene transition */}
      {playTransitionSfx && (
        <Audio
          src={staticFile("sfx/whoosh.mp3")}
          volume={0.35}
        />
      )}
    </AbsoluteFill>
  );
};
