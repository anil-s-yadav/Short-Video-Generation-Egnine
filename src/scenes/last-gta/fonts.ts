import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";

export const { fontFamily: antonFont } = loadAnton("normal", {
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});
export const { fontFamily: bebasFont } = loadBebas("normal", {
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});
export const { fontFamily: montserratFont } = loadMontserrat("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});
