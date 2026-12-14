import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/caught_lie_timeline.json";

export const CaughtLieShort: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => {
  return <DarkPsychologyShort timeline={timelineData as unknown as DarkTimelineSpec} overlayOnly={overlayOnly} />;
};
