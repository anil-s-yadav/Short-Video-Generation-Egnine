import { loadFont as loadNotoDevanagari } from "@remotion/google-fonts/NotoSansDevanagari";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

/**
 * Heavyweight Devanagari + crisp numeric sans pair loaded synchronously with
 * strict weight/subset filters so Remotion never hits Google Fonts rate limits
 * and Hindi matras render sharply across headless Chromium & Studio.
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
