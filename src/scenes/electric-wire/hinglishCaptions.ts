import { HinglishPhraseSegment } from "../../engine";
import { voSecToFrame } from "./timeline";

interface TimelineClause {
  startSec: number;
  endSec: number;
  text: string;
  emphasis?: string[];
}

/**
 * 1:1 Hinglish spoken clauses measured directly on public/electric-wire/voiceover-synced.mp3
 * via FFmpeg silencedetect + spoken phrase verification.
 */
const TIMELINE_CLAUSES: TimelineClause[] = [
  // Scene 1 (0..4.60s)
  { startSec: 0.0, endSec: 4.37, text: "Sadak par gire bijli ke taar ko chhue bina bhi usse door bhaagna aapki jaan le sakta hai.", emphasis: ["chhue", "door", "jaan"] },

  // Scene 2 (4.60..9.97s)
  { startSec: 4.86, endSec: 7.73, text: "Maan lijiye baarish mein high voltage taar aapke paas gir jaaye.", emphasis: ["high", "voltage"] },
  { startSec: 8.19, endSec: 9.78, text: "Har koi turant ulti disha mein bhaagega.", emphasis: ["bhaagega."] },

  // Scene 3 (9.97..17.83s)
  { startSec: 10.12, endSec: 14.15, text: "Lekin taar zameen chhoote hi current paani ki lehron ki tarah gol chhallon mein phailta hai.", emphasis: ["gol", "chhallon"] },
  { startSec: 14.39, endSec: 15.62, text: "Paas 11,000 volt,", emphasis: ["11,000"] },
  { startSec: 15.76, endSec: 16.59, text: "aage 6,000", emphasis: ["6,000"] },
  { startSec: 16.72, endSec: 17.68, text: "aur phir 2,000.", emphasis: ["2,000."] },

  // Scene 4 (17.83..23.27s)
  { startSec: 17.97, endSec: 19.85, text: "Par rukiye, agar zameen mein current hai,", emphasis: ["zameen", "current"] },
  { startSec: 20.15, endSec: 21.94, text: "toh wahin khade rehne par jhatka kyun nahi lagta?", emphasis: ["jhatka"] },
  { startSec: 22.22, endSec: 23.05, text: "Aur bhaagte hi kyun lagta hai?", emphasis: ["bhaagte"] },

  // Scene 5 (23.27..31.58s)
  { startSec: 23.49, endSec: 26.68, text: "Kyunki current tabhi behta hai jab do points ke voltage mein farq ho.", emphasis: ["voltage", "farq"] },
  { startSec: 27.05, endSec: 29.06, text: "Bilkul ek taar par baithi chidiya ki tarah,", emphasis: ["chidiya"] },
  { startSec: 29.35, endSec: 31.33, text: "jiske dono pair ek hi voltage par hote hain.", emphasis: ["dono", "ek", "hi"] },

  // Scene 6 (31.58..40.32s)
  { startSec: 31.74, endSec: 36.0, text: "Lekin bhaagne ka bada kadam rakhte hi ek pair zyada aur doosra kam voltage par aata hai.", emphasis: ["bada", "zyada", "kam"] },
  { startSec: 36.38, endSec: 40.09, text: "Is step voltage se current ek pair se ghuskar shareer se nikal jaata hai.", emphasis: ["step", "voltage", "shareer"] },

  // Scene 7 (40.32..46.37s)
  { startSec: 40.52, endSec: 41.08, text: "Toh bachein kaise?", emphasis: ["bachein", "kaise?"] },
  { startSec: 41.4, endSec: 43.16, text: "Dono pair chipkaakar bina uthaye", emphasis: ["chipkaakar", "bina"] },
  { startSec: 43.39, endSec: 45.63, text: "chhote kadam ghaseet-te hue 30 feet door niklein.", emphasis: ["chhote", "30", "feet"] },
  { startSec: 45.85, endSec: 46.28, text: "Kyunki —", emphasis: ["Kyunki"] },
];

const CHUNK_LIMIT = 5;

const buildChunks = (): HinglishPhraseSegment[] => {
  const result: HinglishPhraseSegment[] = [];

  for (const clause of TIMELINE_CLAUSES) {
    const words = clause.text.split(/\s+/).filter(Boolean);
    const totalStart = voSecToFrame(clause.startSec);
    const totalEnd = Math.max(totalStart + words.length * 3, voSecToFrame(clause.endSec));
    const totalFrames = totalEnd - totalStart;
    const empSet = new Set(clause.emphasis || []);

    const chunkCount = Math.max(1, Math.ceil(words.length / CHUNK_LIMIT));
    const perChunkSize = Math.ceil(words.length / chunkCount);

    let cursorWord = 0;
    for (let c = 0; c < chunkCount; c++) {
      const slice = words.slice(cursorWord, cursorWord + perChunkSize);
      if (slice.length === 0) continue;

      const chunkStartFrac = cursorWord / words.length;
      const chunkEndFrac = (cursorWord + slice.length) / words.length;
      const cStart = Math.round(totalStart + chunkStartFrac * totalFrames);
      const cEnd = Math.round(totalStart + chunkEndFrac * totalFrames);
      const cSpan = Math.max(slice.length * 3, cEnd - cStart);

      result.push({
        startFrame: cStart,
        endFrame: cStart + cSpan,
        words: slice.map((w, wi) => ({
          text: w,
          startFrame: Math.round(cStart + (wi / slice.length) * cSpan),
          endFrame: Math.round(cStart + ((wi + 1) / slice.length) * cSpan),
          emphasis: empSet.has(w),
        })),
      });

      cursorWord += slice.length;
    }
  }

  return result;
};

export const ELECTRIC_WIRE_HINGLISH_CAPTIONS: HinglishPhraseSegment[] = buildChunks();
