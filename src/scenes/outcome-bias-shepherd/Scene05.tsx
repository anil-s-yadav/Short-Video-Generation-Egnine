import React from "react";
import { StorybookScene } from "./shared";

/** Scene 05 (511..766, 256f / 8.53s) */
export const Scene05: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/05_shepherd_greed_coins.png"
    motion="zoom-in"
    transitionIn="dissolve"
    durationFrames={256}
    pill={{ text: "असली गलती", atFrame: 50, variant: "red" }}
    sfx={[{ file: "soft-whoosh.mp3", from: 0, durationInFrames: 20, volume: 0.12 }, { file: "ui-pop.mp3", from: 50, durationInFrames: 12, volume: 0.14 }]}
  />
);
