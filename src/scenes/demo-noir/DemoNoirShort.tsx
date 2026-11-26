import React from "react";
import { Series } from "remotion";
import { SeamlessLoopBridge } from "../../components/RetentionPolish";
import {
  DEMONOIR_SCENE1_FRAMES,
  DEMONOIR_SCENE2_FRAMES,
  DEMONOIR_SCENE3_FRAMES,
  DEMONOIR_TOTAL_FRAMES,
} from "./captionsConfig";
import { Scene1_Hook } from "./Scene1_Hook";
import { Scene2_Breakdown } from "./Scene2_Breakdown";
import { Scene3_VerdictLoop } from "./Scene3_VerdictLoop";

export const DemoNoirShort: React.FC = () => {
  return (
    <SeamlessLoopBridge totalFrames={DEMONOIR_TOTAL_FRAMES}>
      <div style={{ width: 1080, height: 1920, backgroundColor: "#05070B", position: "relative" }}>
        <Series>
          <Series.Sequence durationInFrames={DEMONOIR_SCENE1_FRAMES}>
            <Scene1_Hook />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DEMONOIR_SCENE2_FRAMES}>
            <Scene2_Breakdown />
          </Series.Sequence>
          <Series.Sequence durationInFrames={DEMONOIR_SCENE3_FRAMES}>
            <Scene3_VerdictLoop />
          </Series.Sequence>
        </Series>
      </div>
    </SeamlessLoopBridge>
  );
};
