import React from "react";
import { StorybookScene } from "./shared";

/** Scene 11 (1602..1746, 145f / 4.83s) */
export const Scene11: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/11_outcome_bias_shield.mp4"
    motion="video"
    transitionIn="hard"
    durationFrames={145}
    pill={{ text: "OUTCOME BIAS", atFrame: 103, variant: "gold-cyan" }}
    sfx={[{ file: "stamp-thud.mp3", from: 0, durationInFrames: 18, volume: 0.22 }, { file: "ui-pop.mp3", from: 103, durationInFrames: 12, volume: 0.15 }]}
  />
);
