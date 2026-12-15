import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/jyada_safai_mat_do_timeline.json";

export const JyadaSafaiMatDoShort: React.FC<{ overlayOnly?: boolean }> = ({ overlayOnly = false }) => {
  return <DarkPsychologyShort timeline={timelineData as unknown as DarkTimelineSpec} overlayOnly={overlayOnly} />;
};
