import React from "react";
import { StorybookScene } from "./shared";

/** Scene 09 (1317..1409, 93f / 3.10s) */
export const Scene09: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/09_dog_sold_away.mp4"
    motion="video"
    transitionIn="dissolve"
    durationFrames={93}
    sfx={[{ file: "soft-whoosh.mp3", from: 0, durationInFrames: 20, volume: 0.12 }]}
  />
);
