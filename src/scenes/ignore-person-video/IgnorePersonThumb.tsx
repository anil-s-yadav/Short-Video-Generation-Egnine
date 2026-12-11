import React from "react";
import { ViralThumbnail } from "../../engine";
import { HINDI_CAPTION_FONT, HUD_UI_FONT } from "./fonts";

/**
 * High-CTR 9:16 (1080x1920) Thumbnail Still for IgnorePersonShort.
 * Features the crimson-lit neon silhouette staring at a glowing red phone (Clip 01),
 * bold yellow/white Devanagari shock headline above the head, target reticle + CTR arrow
 * aimed straight at the glowing phone, and curiosity-gap bottom payoff bar.
 */
export const IgnorePersonThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="ignore-person-video/clips/01_hook_ignore_test.mp4"
      clipStartFrom={1}
      mediaScale={1.04}
      mediaTransformOrigin="center 46%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.25) brightness(1.06)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      liveBadge="DARK PSYCHOLOGY • 90% TRAP"
      headline="इग्नोर का असली सच!"
      headlineAccent="इग्नोर"
      headlineFontSize={96}
      stampText="🚫 'Kya hua?' मत पूछना!"
      bottomHook="CHUP RAHO → GAME PALAT! ♟️"
      spotlight={{
        x: 416,
        y: 924,
        radius: 118,
        color: "#FFD700",
        label: "MIND TEST!",
      }}
      arrow={{
        x1: 915,
        y1: 1260,
        cx: 790,
        cy: 1120,
        x2: 530,
        y2: 965,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={HINDI_CAPTION_FONT}
      uiFont={HUD_UI_FONT}
      topOffsetPx={52}
      bottomOffsetPx={170}
    />
  );
};
