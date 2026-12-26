import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

export const LeavePeoplePsycologyThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="leave-people-psycology/clips/01_hook_unable_to_leave.mp4"
      clipStartFrom={18}
      mediaScale={1.06}
      mediaFilter="contrast(1.18) saturate(1.22) brightness(1.04)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="छोड़ नहीं पाते?"
      headlineAccent="नहीं पाते?"
      headlineFontSize={96}
      stampText="🚫 प्यार नहीं TRAP!"
      spotlight={{ x: 355, y: 760, radius: 135, color: "#FFD700", label: "SUNK COST" }}
      arrow={{ x1: 870, y1: 1120, cx: 705, cy: 960, x2: 500, y2: 810, color: "#FF2A2A", strokeWidth: 14 }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
