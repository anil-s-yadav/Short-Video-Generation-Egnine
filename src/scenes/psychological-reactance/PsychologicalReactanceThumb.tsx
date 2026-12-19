import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Uses frame 0 so both the wide-open golden doorway and the figure pushing the
 * red-electrified locked gate read instantaneously.
 */
export const PsychologicalReactanceThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="psychological-reactance/clips/01_hook_forbidden_gate.mp4"
      clipStartFrom={0}
      mediaScale={1.0}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="मना किया = चाहिए!"
      headlineAccent="चाहिए!"
      headlineFontSize={94}
      spotlight={{
        x: 895,
        y: 695,
        radius: 105,
        color: "#FFD700",
      }}
      arrow={{
        x1: 600,
        y1: 1120,
        cx: 705,
        cy: 905,
        x2: 805,
        y2: 765,
        color: "#FF2A2A",
        strokeWidth: 12,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
