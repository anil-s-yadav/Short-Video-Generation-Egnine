import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/zeigarnik_effect_timeline.json";

export const ZeigarnikEffectShort: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => {
  return <DarkPsychologyShort timeline={timelineData as unknown as DarkTimelineSpec} overlayOnly={overlayOnly} />;
};
