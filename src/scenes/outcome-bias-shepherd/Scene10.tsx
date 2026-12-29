import React from "react";
import { StorybookScene } from "./shared";

/** Scene 10 (1410..1601, 192f / 6.40s) */
export const Scene10: React.FC = () => (
  <StorybookScene
    clip="outcome-bias-shepherd/clips/10_winter_fog_pack_returns.mp4"
    motion="video"
    transitionIn="hard"
    durationFrames={192}
    sfx={[{ file: "sub_boom.wav", from: 0, durationInFrames: 40, volume: 0.2 }, { file: "whoosh.wav", from: 0, durationInFrames: 16, volume: 0.14 }]}
  />
);
