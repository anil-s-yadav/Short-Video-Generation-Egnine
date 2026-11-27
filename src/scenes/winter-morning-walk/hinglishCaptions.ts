import { HinglishPhraseSegment } from "../../engine";
import { voSecToFrame } from "./timeline";

interface RawClause {
  startSec: number;
  endSec: number;
  text: string;
  emphasis?: string[];
}

/**
 * Exact 1:1 Hinglish spoken mapping synced directly to FFmpeg 20ms RMS speech bursts
 * on public/winter-morning-walk/voiceover.mp3 (playbackRate = 1.0).
 */
const RAW_CLAUSES: RawClause[] = [
  // Scene 1 (0.00s - 9.26s)
  { startSec: 0.2, endSec: 2.8, text: "Sardiyon mein morning walk karne se aapki sehat kharab ho rahi hai.", emphasis: ["sehat", "kharab"] },
  { startSec: 3.06, endSec: 3.78, text: "Jaaniye kaise.", emphasis: ["kaise."] },
  { startSec: 4.28, endSec: 6.94, text: "Subah 6 baje kohre mein gehri saans lete waqt lagta hai —", emphasis: ["6", "gehri"] },
  { startSec: 7.18, endSec: 8.3, text: "Wah, fresh air!", emphasis: ["fresh", "air!"] },
  { startSec: 8.6, endSec: 9.1, text: "Galat!", emphasis: ["Galat!"] },

  // Scene 2 (9.56s - 15.86s)
  { startSec: 9.56, endSec: 11.68, text: "Sardiyon mein Bharat ke bade shehron ka", emphasis: ["Bharat"] },
  { startSec: 11.82, endSec: 12.78, text: "AQI 300 paar kar jaata hai,", emphasis: ["AQI", "300"] },
  { startSec: 13.04, endSec: 14.56, text: "aur jise aap kohra samajh rahe hain,", emphasis: ["kohra"] },
  { startSec: 14.76, endSec: 15.86, text: "woh asal mein zehreela smog hai.", emphasis: ["zehreela", "smog"] },

  // Scene 3 (16.02s - 29.60s)
  { startSec: 16.02, endSec: 16.46, text: "Wajah?" },
  { startSec: 16.78, endSec: 18.22, text: "Temperature inversion!", emphasis: ["Temperature", "inversion!"] },
  { startSec: 18.54, endSec: 20.72, text: "Thandi hawa bhaari hokar zameen par baith jaati hai,", emphasis: ["Thandi", "zameen"] },
  { startSec: 20.98, endSec: 23.72, text: "aur upar ki garm hawa pressure cooker ke dhakkan ki tarah", emphasis: ["pressure", "cooker", "dhakkan"] },
  { startSec: 23.9, endSec: 25.28, text: "saara dhuan wahin lock kar deti hai.", emphasis: ["lock"] },
  { startSec: 25.68, endSec: 27.24, text: "Yaani subah 6 se 8 baje", emphasis: ["6", "8"] },
  { startSec: 27.44, endSec: 29.6, text: "zeher theek aapki naak ke saamne tairta hai.", emphasis: ["zeher", "naak"] },

  // Scene 4 (30.22s - 34.88s)
  { startSec: 30.22, endSec: 31.82, text: "Ab tez chalne par aap gehri saans lete hain,", emphasis: ["gehri", "saans"] },
  { startSec: 32.12, endSec: 34.88, text: "aur normal se kai guna zyada zeher andar kheench lete hain.", emphasis: ["kai", "guna", "zeher"] },

  // Scene 5 (35.22s - 47.56s)
  { startSec: 35.22, endSec: 36.68, text: "Ismein hain PM 2.5 kan —", emphasis: ["PM", "2.5"] },
  { startSec: 36.82, endSec: 39.04, text: "baal se 30 guna baareek!", emphasis: ["30", "guna", "baareek!"] },
  { startSec: 39.3, endSec: 40.52, text: "Naak inhein rok nahi paati.", emphasis: ["rok", "nahi"] },
  { startSec: 40.84, endSec: 42.02, text: "Yeh phephdon ko paar kar", emphasis: ["phephdon"] },
  { startSec: 42.18, endSec: 43.26, text: "seedhe khoon mein ghulte hain,", emphasis: ["khoon"] },
  { startSec: 43.48, endSec: 44.54, text: "aur dil tak pahunchte hain.", emphasis: ["dil"] },
  { startSec: 44.92, endSec: 46.1, text: "Matlab bina cigarette piye", emphasis: ["cigarette"] },
  { startSec: 46.28, endSec: 47.56, text: "phephdon ko seedha nuksaan!", emphasis: ["phephdon", "nuksaan!"] },

  // Scene 6 (48.12s - 60.40s)
  { startSec: 48.12, endSec: 48.68, text: "Toh teen kaam karein.", emphasis: ["teen"] },
  { startSec: 49.06, endSec: 49.36, text: "Pehla —", emphasis: ["Pehla"] },
  { startSec: 49.66, endSec: 50.78, text: "phone par AQI dekhein,", emphasis: ["AQI"] },
  { startSec: 51.0, endSec: 52.32, text: "200 paar toh ghar mein rahein.", emphasis: ["200", "ghar"] },
  { startSec: 52.62, endSec: 52.98, text: "Doosra —", emphasis: ["Doosra"] },
  { startSec: 53.22, endSec: 54.66, text: "dhoop nikalne ke baad walk karein,", emphasis: ["dhoop"] },
  { startSec: 54.96, endSec: 56.6, text: "dhoop is dhakkan ko tod deti hai.", emphasis: ["tod"] },
  { startSec: 56.96, endSec: 57.28, text: "Teesra —", emphasis: ["Teesra"] },
  { startSec: 57.48, endSec: 58.94, text: "baahar jayein toh kapde ka nahi,", emphasis: ["kapde"] },
  { startSec: 59.2, endSec: 60.4, text: "N95 mask pehnein!", emphasis: ["N95", "mask"] },

  // Scene 7 (60.72s - 66.56s)
  { startSec: 60.72, endSec: 62.98, text: "Mummy-papa ya dada-dadi subah walk par jaate hain?", emphasis: ["Mummy-papa", "dada-dadi"] },
  { startSec: 63.26, endSec: 64.06, text: "Unhein abhi bhejein,", emphasis: ["bhejein,"] },
  { startSec: 64.32, endSec: 66.56, text: "aur comment mein apne shehar ka AQI likhein!", emphasis: ["comment", "AQI"] },
];

const CHUNK_LIMIT = 5;

const buildChunks = (): HinglishPhraseSegment[] => {
  const result: HinglishPhraseSegment[] = [];

  for (const clause of RAW_CLAUSES) {
    const words = clause.text.split(/\s+/).filter(Boolean);
    const totalStart = voSecToFrame(clause.startSec);
    const totalEnd = Math.max(totalStart + words.length * 4, voSecToFrame(clause.endSec));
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

export const WINTER_HINGLISH_CAPTIONS: HinglishPhraseSegment[] = buildChunks();
