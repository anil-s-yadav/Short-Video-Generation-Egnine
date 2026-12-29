import React from "react";
import { StorybookScene } from "./shared";

/** Scene 04 (416..510, 95f / 3.17s) */
export const Scene04: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/04_bark_scares_wolves.mp4"
    motion="video"
    transitionIn="dissolve"
    durationFrames={95}
  />
);
