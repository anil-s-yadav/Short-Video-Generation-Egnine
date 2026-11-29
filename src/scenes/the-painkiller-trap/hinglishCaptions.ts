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
 * Unbroken 1.0x word-by-word captions mapped directly to The_Painkiller_Trap/voiceover.mp3 bursts.
 */
const RAW_PHRASES: PhraseSpec[] = [
  // Burst 0: 0.06 -> 3.78 (4..227)
  { startFrame: 4, endFrame: 78, text: "Sir dard mein khaai", highlightWords: ["sir", "dard"] },
  { startFrame: 80, endFrame: 144, text: "ek maamooli painkiller", highlightWords: ["painkiller"] },
  { startFrame: 146, endFrame: 227, text: "kidney ka dam ghot rahi hai!", highlightWords: ["kidney", "dam"] },

  // Burst 1: 4.02 -> 7.46 (241..448)
  { startFrame: 241, endFrame: 344, text: "Bina parche ke milne wali", highlightWords: ["parche"] },
  { startFrame: 346, endFrame: 448, text: "goli dard minton mein gaayab karti hai,", highlightWords: ["gaayab"] },

  // Bursts 2-4: 7.62 -> 10.16 (457..610)
  { startFrame: 457, endFrame: 526, text: "par kidney mein chupchaap", highlightWords: ["kidney"] },
  { startFrame: 528, endFrame: 610, text: "tabaahi shuru ho jaati hai.", highlightWords: ["tabaahi"] },

  // Burst 5: 10.48 -> 13.42 (629..805)
  { startFrame: 629, endFrame: 718, text: "Yeh NSAID painkillers", highlightWords: ["nsaid"] },
  { startFrame: 720, endFrame: 806, text: "prostaglandins ko block karte hain,", highlightWords: ["block"] },

  // Bursts 6-7: 13.70 -> 17.72 (822..1063)
  { startFrame: 822, endFrame: 904, text: "jo dard rokte hain,", highlightWords: ["dard"] },
  { startFrame: 906, endFrame: 990, text: "par kidney ki khoon nali ko", highlightWords: ["khoon", "nali"] },
  { startFrame: 992, endFrame: 1064, text: "khula bhi rakhte hain.", highlightWords: ["khula"] },

  // Burst 8: 18.06 -> 21.68 (1084..1301)
  { startFrame: 1084, endFrame: 1188, text: "Iske band hote hi filters", highlightWords: ["band", "filters"] },
  { startFrame: 1190, endFrame: 1301, text: "ki supply sikud jaati hai.", highlightWords: ["supply", "sikud"] },

  // Bursts 9-10: 22.00 -> 25.06 (1320..1504)
  { startFrame: 1320, endFrame: 1412, text: "Oxygen bina laakhon filters", highlightWords: ["oxygen", "filters"] },
  { startFrame: 1414, endFrame: 1504, text: "chupchaap marne lagte hain,", highlightWords: ["marne"] },

  // Burst 11: 25.42 -> 27.44 (1525..1646)
  { startFrame: 1525, endFrame: 1646, text: "aur shuruat mein lakshan nahi dikhta.", highlightWords: ["lakshan", "nahi"] },

  // Bursts 12-15: 27.72 -> 34.10 (1663..2046)
  { startFrame: 1663, endFrame: 1732, text: "Bachna hai toh har dard", highlightWords: ["bachna"] },
  { startFrame: 1734, endFrame: 1800, text: "mein goli na khaayein,", highlightWords: ["goli", "na"] },
  { startFrame: 1812, endFrame: 1876, text: "bharpoor paani piyein,", highlightWords: ["paani"] },
  { startFrame: 1884, endFrame: 2008, text: "aur dard baar-baar ho toh doctor dikhaayein,", highlightWords: ["doctor"] },
  { startFrame: 2022, endFrame: 2046, text: "kyunki...", highlightWords: ["kyunki"] },
];

export const PK_HINGLISH_CAPTIONS: HinglishPhraseSegment[] = RAW_PHRASES.map((p) => ({
  startFrame: p.startFrame,
  endFrame: p.endFrame,
  words: buildWords(p.text, p.startFrame, p.endFrame, p.highlightWords),
}));
