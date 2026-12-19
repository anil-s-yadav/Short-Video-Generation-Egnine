import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/intermittent_reinforcement_timeline.json";

export const IntermittentReinforcementShort: React.FC<{ overlayOnly?: boolean }> = ({
  overlayOnly = false,
}) => {
  return (
    <DarkPsychologyShort
      timeline={timelineData as unknown as DarkTimelineSpec}
      overlayOnly={overlayOnly}
    />
  );
};
