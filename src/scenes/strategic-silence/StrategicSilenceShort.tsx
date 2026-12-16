import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/strategic_silence_timeline.json";

export const StrategicSilenceShort: React.FC<{ overlayOnly?: boolean }> = ({
  overlayOnly = false,
}) => {
  return (
    <DarkPsychologyShort
      timeline={timelineData as unknown as DarkTimelineSpec}
      overlayOnly={overlayOnly}
    />
  );
};
