import { loadFont as loadNotoDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

/**
 * Heavyweight Devanagari + geometric numeric font pair with strict
 * weight/subset filters for crisp mobile Shorts rendering.
 */
export const { fontFamily: hindiFont } = loadNotoDevanagari("normal", {
  weights: ["700", "800", "900"],
  subsets: ["devanagari", "latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: numFont } = loadMontserrat("normal", {
  weights: ["800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const HINDI_DISPLAY_FONT = `${hindiFont}, ${numFont}, sans-serif`;
