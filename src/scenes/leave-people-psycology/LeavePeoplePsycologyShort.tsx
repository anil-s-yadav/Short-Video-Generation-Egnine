import React from "react";
import { DarkPsychologyShort, type DarkTimelineSpec } from "../../engine";
import timelineData from "../../data/leave_people_psycology_timeline.json";
import { LeavePeopleAudioTrack } from "./audioTrack";

/**
 * LeavePeoplePsycologyShort — Short #3: Sunk Cost Fallacy (1080x1920, 30fps).
 * Hard cuts only, monochrome + crimson/gold palette, 22% dark vignette,
 * safe-zone 2D motion overlays, kinetic Devanagari captions at Y=66%, and 0ms loop.
 */
export const LeavePeoplePsycologyShort: React.FC<{ overlayOnly?: boolean }> = ({
  overlayOnly = false,
}) => {
  return (
    <DarkPsychologyShort
      timeline={timelineData as unknown as DarkTimelineSpec}
      overlayOnly={overlayOnly}
      customAudio={<LeavePeopleAudioTrack />}
    />
  );
};
