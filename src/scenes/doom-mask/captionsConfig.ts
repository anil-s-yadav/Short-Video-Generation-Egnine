import { CaptionsConfig } from "../../types";

export const DOOM_CAPTIONS_CONFIG: CaptionsConfig = {
  enabled: true,
  highlightColor: "#F59E0B",
  textColor: "#FFFFFF",
  backgroundColor: "transparent",
  fontSize: 48,
  position: "bottom",
  safeZoneBottom: 440,
  maxWidth: 820,
};

export const DOOM_TRAILER_SRC = "doom-mask/Avengers-Doomsday-trailer.mp4";
export const DOOM_TOTAL_FRAMES = 5260; // 87.667s @ 60fps (87.17s VO + 0.50s tail)
