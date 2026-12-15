import React from "react";
import { PSYCH_HINDI_FONT, PSYCH_UI_FONT, ViralThumbnail } from "../../engine";

/**
 * YouTube Home-Screen & Shorts-Shelf safe 9:16 thumbnail (single Hindi headline only).
 * Highlights the hidden crimson barbed-wire chains behind the deceptive golden halo
 * cleanly below YouTube's top crop & above the bottom white mobile title bar.
 */
export const HaloEffectThumb: React.FC = () => {
  return (
    <ViralThumbnail
      clipSrc="halo-effect/clips/01_hook_halo_and_chains.mp4"
      clipStartFrom={0}
      mediaScale={1.0}
      mediaTransformOrigin="center 40%"
      mediaObjectPosition="center center"
      mediaFilter="contrast(1.18) saturate(1.24) brightness(1.04)"
      accentColor="#FF2A2A"
      highlightColor="#FFD700"
      headline="मीठी बातों का धोखा!"
      headlineAccent="धोखा!"
      headlineFontSize={90}
      spotlight={{
        x: 765,
        y: 905,
        radius: 115,
        color: "#FFD700",
      }}
      arrow={{
        x1: 910,
        y1: 1265,
        cx: 865,
        cy: 1110,
        x2: 805,
        y2: 995,
        color: "#FF2A2A",
        strokeWidth: 14,
      }}
      displayFont={PSYCH_HINDI_FONT}
      uiFont={PSYCH_UI_FONT}
      topOffsetPx={248}
    />
  );
};
