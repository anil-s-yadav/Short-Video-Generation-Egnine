import React from "react";
import { StorybookScene } from "./shared";

/** Scene 14 (2067..2244, 178f / 5.93s) */
export const Scene14: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/14_silent_protectors_life.png"
    motion="zoom-out"
    transitionIn="dissolve"
    durationFrames={178}
    sfx={[{ file: "soft-whoosh.mp3", from: 0, durationInFrames: 20, volume: 0.12 }]}
  />
);
