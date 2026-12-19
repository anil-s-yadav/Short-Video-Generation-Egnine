import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/psychological_reactance_timeline.json";

export const PsychologicalReactanceShort: React.FC<{ overlayOnly?: boolean }> = ({
  overlayOnly = false,
}) => {
  return (
    <DarkPsychologyShort
      timeline={timelineData as unknown as DarkTimelineSpec}
      overlayOnly={overlayOnly}
    />
  );
};
