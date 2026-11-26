import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";
import { loadFont as loadCourierPrime } from "@remotion/google-fonts/CourierPrime";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadSpecialElite } from "@remotion/google-fonts/SpecialElite";

export const { fontFamily: antonFont } = loadAnton("normal", {
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: bebasFont } = loadBebas("normal", {
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: montserratFont } = loadMontserrat("normal", {
  weights: ["700", "800", "900"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: courierFont } = loadCourierPrime("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});

export const { fontFamily: eliteFont } = loadSpecialElite("normal", {
  subsets: ["latin"],
  ignoreTooManyRequestsWarning: true,
});
