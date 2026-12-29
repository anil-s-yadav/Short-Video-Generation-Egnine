import React from "react";
import { StorybookScene } from "./shared";

/** Scene 03 (300..415, 116f / 3.87s) */
export const Scene03: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/03_loyal_dog_patrol.mp4"
    motion="video"
    transitionIn="dissolve"
    durationFrames={116}
  />
);
