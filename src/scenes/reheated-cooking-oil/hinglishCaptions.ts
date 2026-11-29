import type { HinglishPhraseSegment, HinglishWordTiming } from "../../engine";

interface PhraseSpec {
  startFrame: number;
  endFrame: number;
  text: string;
  highlightWords?: string[];
}

const buildWords = (
  text: string,
  startFrame: number,
  endFrame: number,
  highlights: string[] = []
): HinglishWordTiming[] => {
  const rawTokens = text.trim().split(/\s+/);
  const hlSet = new Set(highlights.map((h) => h.toLowerCase()));
  const weights = rawTokens.map((t) => Math.max(2, t.replace(/[^a-zA-Z0-9]/g, "").length));
  const totalWeight = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(10, endFrame - startFrame);

  let cursor = startFrame;
  return rawTokens.map((tok, idx) => {
    const portion = Math.round((weights[idx] / totalWeight) * span);
    const wStart = cursor;
    const wEnd = idx === rawTokens.length - 1 ? endFrame : Math.min(endFrame, cursor + portion);
    cursor = wEnd;
    const clean = tok.toLowerCase().replace(/[^a-z0-9]/g, "");
    return {
      text: tok,
      startFrame: wStart,
      endFrame: Math.max(wStart + 2, wEnd),
      emphasis: hlSet.has(clean),
    };
  });
};

/**
 * Unbroken 1.0x word-by-word captions mapped cleanly to original 36.21s voiceover.mp3 RMS bursts.
 */
const RAW_PHRASES: PhraseSpec[] = [
  // Burst 0: 0.06 -> 4.72 (4..283)
  { startFrame: 4, endFrame: 86, text: "Kadhai ka bacha tel", highlightWords: ["kadhai", "tel"] },
  { startFrame: 88, endFrame: 162, text: "dobara garam karte hi,", highlightWords: ["dobara", "garam"] },
  { startFrame: 164, endFrame: 238, text: "dil ke liye dheema zeher", highlightWords: ["dil", "dheema", "zeher"] },
  { startFrame: 240, endFrame: 286, text: "ban jaata hai.", highlightWords: ["zeher"] },

  // Burst 1: 5.14 -> 7.40 (308..444)
  { startFrame: 308, endFrame: 376, text: "Garma-garam samose hon", highlightWords: ["samose"] },
  { startFrame: 378, endFrame: 446, text: "ya ghar ki poori,", highlightWords: ["poori"] },

  // Burst 2: 7.78 -> 9.28 (467..557)
  { startFrame: 466, endFrame: 560, text: "tel saaf lagta hai,", highlightWords: ["saaf"] },

  // Burst 3: 9.58 -> 11.66 (575..700)
  { startFrame: 574, endFrame: 636, text: "par andar chemical", highlightWords: ["chemical"] },
  { startFrame: 638, endFrame: 702, text: "dhamaka ho chuka hai!", highlightWords: ["dhamaka"] },

  // Burst 4: 12.00 -> 14.74 (720..884)
  { startFrame: 720, endFrame: 804, text: "Baar-baar tez aanch par", highlightWords: ["tez", "aanch"] },
  { startFrame: 806, endFrame: 886, text: "tel ke molecules tootkar", highlightWords: ["molecules", "tootkar"] },

  // Burst 5: 14.94 -> 18.26 (896..1096)
  { startFrame: 896, endFrame: 986, text: "trans fat aur aldehydes", highlightWords: ["trans", "fat", "aldehydes"] },
  { startFrame: 988, endFrame: 1098, text: "jaise toxic chemicals banate hain.", highlightWords: ["toxic", "chemicals"] },

  // Burst 6: 18.56 -> 20.48 (1114..1229)
  { startFrame: 1114, endFrame: 1172, text: "Yeh seedhe nason ko", highlightWords: ["nason"] },
  { startFrame: 1174, endFrame: 1230, text: "damage karte hain,", highlightWords: ["damage"] },

  // Burst 7: 20.68 -> 22.06 (1241..1324)
  { startFrame: 1240, endFrame: 1326, text: "bad cholesterol jamate hain,", highlightWords: ["bad", "cholesterol"] },

  // Burst 8: 22.28 -> 24.84 (1337..1490)
  { startFrame: 1336, endFrame: 1412, text: "aur chupchaap dil ki", highlightWords: ["dil"] },
  { startFrame: 1414, endFrame: 1492, text: "nasein block karte hain!", highlightWords: ["block"] },

  // Burst 9: 25.14 -> 28.80 (1508..1728)
  { startFrame: 1508, endFrame: 1604, text: "Baahar ke thelon par yahi", highlightWords: ["thelon"] },
  { startFrame: 1606, endFrame: 1730, text: "kaala tel 10 baar ubalta hai.", highlightWords: ["kaala", "10", "ubalta"] },

  // Burst 10: 29.14 -> 30.66 (1748..1840)
  { startFrame: 1748, endFrame: 1842, text: "Bachna hai toh kam tel daalein,", highlightWords: ["kam", "tel"] },

  // Burst 11: 30.84 -> 32.68 (1850..1961)
  { startFrame: 1850, endFrame: 1962, text: "do baar se zyada reuse na karein,", highlightWords: ["do", "reuse"] },

  // Burst 12-14: 32.88 -> 35.98 (1973..2160)
  { startFrame: 1972, endFrame: 2048, text: "tel gaadha ya kaala", highlightWords: ["gaadha", "kaala"] },
  { startFrame: 2050, endFrame: 2124, text: "padte hi phenk dein,", highlightWords: ["phenk"] },
  { startFrame: 2134, endFrame: 2166, text: "kyunki...", highlightWords: ["kyunki"] },
];

export const OIL_HINGLISH_CAPTIONS: HinglishPhraseSegment[] = RAW_PHRASES.map((p) => ({
  startFrame: p.startFrame,
  endFrame: p.endFrame,
  words: buildWords(p.text, p.startFrame, p.endFrame, p.highlightWords),
}));
