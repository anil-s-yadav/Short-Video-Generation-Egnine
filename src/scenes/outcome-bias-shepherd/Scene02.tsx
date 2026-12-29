import React from "react";
import { StorybookScene } from "./shared";

/** Scene 02 (205..299, 95f / 3.17s) */
export const Scene02: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/02_peaceful_flock_past.png"
    motion="zoom-in"
    transitionIn="dissolve"
    durationFrames={95}
    sfx={[{ file: "soft-whoosh.mp3", from: 0, durationInFrames: 20, volume: 0.12 }]}
  />
);
