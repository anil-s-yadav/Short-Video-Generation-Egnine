import React from "react";
import { StorybookScene } from "./shared";

/** Scene 13 (1900..2066, 167f / 5.57s) */
export const Scene13: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/13_cybersecurity_breach.mp4"
    motion="video"
    transitionIn="dissolve"
    durationFrames={167}
    pill={{ text: "रियल लाइफ उदाहरण", atFrame: 58, variant: "red" }}
    sfx={[{ file: "soft-whoosh.mp3", from: 0, durationInFrames: 20, volume: 0.12 }, { file: "ui-pop.mp3", from: 58, durationInFrames: 12, volume: 0.14 }]}
  />
);
