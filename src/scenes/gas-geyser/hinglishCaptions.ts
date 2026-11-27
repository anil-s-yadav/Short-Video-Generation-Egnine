import { HinglishPhraseSegment } from "../../engine";
import { rawVoSecToFrame } from "./timeline";

interface RawClause {
  startSec: number;
  endSec: number;
  text: string;
  emphasis?: string[];
}

/**
 * Exact 1:1 Hinglish spoken mapping synced directly to FFmpeg silencedetect bursts
 * on public/gas-geyser/voiceover.mp3, auto-chunked into compact 3–5 word trailing pills.
 */
const RAW_CLAUSES: RawClause[] = [
  // Scene 1
  { startSec: 0.0, endSec: 0.85, text: "Sochiye..." },
  { startSec: 0.85, endSec: 3.05, text: "aap garam paani se nahaane bathroom mein jaate hain,", emphasis: ["bathroom"] },
  { startSec: 3.38, endSec: 4.55, text: "darwaza band karte hain,", emphasis: ["band"] },
  { startSec: 5.18, endSec: 6.18, text: "aur 10 minute baad", emphasis: ["10", "minute"] },
  { startSec: 6.42, endSec: 7.95, text: "farsh par behosh milte hain.", emphasis: ["behosh"] },
  { startSec: 8.48, endSec: 9.58, text: "Na koi current laga,", emphasis: ["current"] },
  { startSec: 9.96, endSec: 10.85, text: "na dhuan dikha,", emphasis: ["dhuan"] },
  { startSec: 11.28, endSec: 12.65, text: "na koi badboo aayi.", emphasis: ["badboo"] },

  // Scene 2
  { startSec: 13.18, endSec: 14.15, text: "Asli wajah hai" },
  { startSec: 14.27, endSec: 16.85, text: "band bathroom ke andar laga gas geyser.", emphasis: ["gas", "geyser."] },

  // Scene 3
  { startSec: 17.22, endSec: 20.38, text: "Gas geyser paani garam karne ke liye LPG jalata hai,", emphasis: ["LPG"] },
  { startSec: 20.62, endSec: 22.15, text: "jiske liye oxygen chahiye.", emphasis: ["oxygen"] },
  { startSec: 22.53, endSec: 23.92, text: "Jab bathroom chhota ho" },
  { startSec: 24.08, endSec: 25.62, text: "aur khidki-darwaze band hon,", emphasis: ["band"] },
  { startSec: 25.82, endSec: 28.55, text: "toh andar ki oxygen tezi se khatam hone lagti hai.", emphasis: ["oxygen", "khatam"] },
  { startSec: 28.87, endSec: 29.96, text: "Kam oxygen mein" },
  { startSec: 30.1, endSec: 31.05, text: "gas adhuri jalti hai,", emphasis: ["adhuri"] },
  { startSec: 31.29, endSec: 33.55, text: "aur ek behad jaanleva gas banti hai —", emphasis: ["jaanleva"] },
  { startSec: 33.97, endSec: 35.48, text: "Carbon Monoxide!", emphasis: ["Carbon", "Monoxide!"] },

  // Scene 4
  { startSec: 35.81, endSec: 37.5, text: "Sabse darawni baat yeh hai" },
  { startSec: 37.69, endSec: 39.15, text: "ki iska na koi rang hota hai,", emphasis: ["rang"] },
  { startSec: 39.44, endSec: 40.35, text: "na koi gandh.", emphasis: ["gandh."] },
  { startSec: 40.69, endSec: 43.8, text: "Aapko lagta hai bathroom mein sirf garam paani ki bhaap hai,", emphasis: ["bhaap"] },
  { startSec: 44.15, endSec: 45.76, text: "lekin har saans ke saath", emphasis: ["saans"] },
  { startSec: 45.94, endSec: 48.45, text: "yeh zeher aapke khoon mein ghulta jaata hai.", emphasis: ["zeher", "khoon"] },

  // Scene 5
  { startSec: 48.8, endSec: 50.0, text: "Khoon ka hemoglobin", emphasis: ["hemoglobin"] },
  { startSec: 50.12, endSec: 51.82, text: "oxygen ki jagah is gas ko" },
  { startSec: 51.95, endSec: 54.05, text: "200 guna zyada kas ke pakad leta hai.", emphasis: ["200", "guna"] },
  { startSec: 54.31, endSec: 57.68, text: "Kuch hi palon mein dimaag tak oxygen ki supply ruk jaati hai.", emphasis: ["dimaag", "ruk"] },
  { startSec: 58.02, endSec: 59.35, text: "Ismein na khansi aati hai,", emphasis: ["khansi"] },
  { startSec: 59.63, endSec: 60.45, text: "na ghabrahat.", emphasis: ["ghabrahat."] },
  { startSec: 60.76, endSec: 62.55, text: "Bas halka chakkar aata hai", emphasis: ["chakkar"] },
  { startSec: 62.79, endSec: 64.95, text: "aur insaan behosh hokar gir padta hai.", emphasis: ["behosh"] },
  { startSec: 65.5, endSec: 68.18, text: "Doctors isse Gas Geyser Syndrome kehte hain.", emphasis: ["Gas", "Geyser", "Syndrome"] },

  // Scene 6
  { startSec: 68.47, endSec: 70.65, text: "Isliye teen baatein hamesha yaad rakhiye.", emphasis: ["teen", "baatein"] },
  { startSec: 71.08, endSec: 71.5, text: "Pehli —", emphasis: ["Pehli"] },
  { startSec: 71.71, endSec: 75.02, text: "Gas geyser bathroom ke bahar khuli hawa mein lagwayein.", emphasis: ["bahar", "khuli"] },
  { startSec: 75.4, endSec: 75.88, text: "Doosri —", emphasis: ["Doosri"] },
  { startSec: 76.1, endSec: 77.15, text: "Agar andar laga hai," },
  { startSec: 77.31, endSec: 78.48, text: "toh pehle baalti bhar lein", emphasis: ["baalti"] },
  { startSec: 78.64, endSec: 80.3, text: "aur geyser band karke hi nahayein.", emphasis: ["band"] },
  { startSec: 80.74, endSec: 81.15, text: "Teesri —", emphasis: ["Teesri"] },
  { startSec: 81.38, endSec: 84.72, text: "Nahaate waqt exhaust fan ya khidki zaroor khuli rakhein.", emphasis: ["exhaust", "khuli"] },

  // Scene 7
  { startSec: 85.11, endSec: 87.92, text: "Kya aapke ghar mein bhi gas geyser bathroom ke andar laga hai?", emphasis: ["andar"] },
  { startSec: 88.21, endSec: 89.0, text: "Comment mein batayein,", emphasis: ["Comment"] },
  { startSec: 89.14, endSec: 92.15, text: "aur yeh video apne parivaar ke group mein zaroor bhej dein.", emphasis: ["parivaar", "group"] },
];

const CHUNK_LIMIT = 5;

const buildChunks = (): HinglishPhraseSegment[] => {
  const result: HinglishPhraseSegment[] = [];

  for (const clause of RAW_CLAUSES) {
    const words = clause.text.split(/\s+/).filter(Boolean);
    const totalStart = rawVoSecToFrame(clause.startSec);
    const totalEnd = Math.max(totalStart + words.length * 4, rawVoSecToFrame(clause.endSec));
    const totalFrames = totalEnd - totalStart;
    const empSet = new Set(clause.emphasis || []);

    // Split into clean 4–5 word display pills so top caption stays compact & 1-line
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
        words: slice.map((w, wi) => {
          const wStart = Math.round(cStart + (wi / slice.length) * cSpan);
          const wEnd = Math.round(cStart + ((wi + 1) / slice.length) * cSpan);
          return {
            text: w,
            startFrame: wStart,
            endFrame: wEnd,
            emphasis: empSet.has(w),
          };
        }),
      });

      cursorWord += slice.length;
    }
  }

  return result;
};

export const GAS_GEYSER_HINGLISH_CAPTIONS: HinglishPhraseSegment[] = buildChunks();
