import React from "react";
import { ViralThumbnail } from "../../engine";
import { HINDI_CAPTION_FONT, HUD_UI_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Thumbnail Still for RealValuePsychologyShort.
 * Uses the vivid Red/Gold Cognitive Dissonance Split Brain (Scene 05) with bold Hindi hook,
 * target reticle aimed on the glowing fissure, curved CTR arrow, and lower stakes bar.
 */
export const RealValuePsychologyThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="real-value-psychology/clips/05_cognitive_dissonance_clash.mp4"
      clipStartFrom={1}
      mediaScale={1.06}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.20) saturate(1.26) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      liveBadge="BENJAMIN FRANKLIN EFFECT"
      headline="मदद करो नहीं, मदद माँगो!"
      headlineAccent="मदद माँगो!"
      headlineFontSize={88}
      stampText="❌ उल्टा खेल • 99% फँसते हैं"
      bottomHook="दुश्मन भी दोस्त बनेगा? 🧠⚡"
      spotlight={{
        x: 540,
        y: 860,
        radius: 130,
        color: "#FFD700",
        label: "MIND FLIP!",
      }}
      arrow={{
        x1: 915,
        y1: 1275,
        cx: 790,
        cy: 1110,
        x2: 645,
        y2: 925,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={HINDI_CAPTION_FONT}
      uiFont={HUD_UI_FONT}
      topOffsetPx={64}
      bottomOffsetPx={170}
    />
  );
};
