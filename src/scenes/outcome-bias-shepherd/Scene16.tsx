import React from "react";
import { StorybookScene } from "./shared";

/** Scene 16 (2341..2426, 86f / 2.87s) */
export const Scene16: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/16_cta_empty_pen_lantern.png"
    motion="zoom-in"
    transitionIn="dissolve"
    durationFrames={86}
    pill={{ text: "SUBSCRIBE • @raw.dreams", atFrame: 54, variant: "subscribe" }}
    sfx={[{ file: "success-ding.mp3", from: 54, durationInFrames: 26, volume: 0.16 }]}
  />
);
