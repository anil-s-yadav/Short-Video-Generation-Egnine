/**
 * Audio-First Timeline & Exact Word-Level Synchronization
 * Extracted from public/180rs-chicken-thali/voiceover.wav (never stretched or trimmed).
 * Total Duration: 39.630000s -> 1189 frames @ 30fps
 */

export const CHICKEN_THALI_FPS = 30;
export const AUDIO_DURATION_SEC = 39.630000;
export const CHICKEN_THALI_TOTAL_FRAMES = 1189;

export interface WordTimestamp {
  word: string;
  startSec: number;
  endSec: number;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
}

export interface CaptionWord {
  word: string;
  startFrame: number;
  endFrame: number;
}

export interface CaptionPhrase {
  id: number;
  text: string;
  startSec: number;
  endSec: number;
  startFrame: number;
  endFrame: number;
  words: CaptionWord[];
}

export interface SceneBeat {
  id: number;
  name: string;
  clip: string;
  start: number;
  end: number;
  duration: number;
  playbackRate: number;
  trimBefore: number;
}

export const SCENE_BEATS: SceneBeat[] = [
  {
    "id": 1,
    "name": "Scene1_Hook",
    "clip": "180rs-chicken-thali/clips/01_hook_owner_thali.mp4",
    "start": 0,
    "end": 169,
    "duration": 170,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 2,
    "name": "Scene2_ThreeSecrets",
    "clip": "180rs-chicken-thali/clips/02_kitchen_3_secrets.mp4",
    "start": 170,
    "end": 335,
    "duration": 166,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 3,
    "name": "Scene3_FixedChicken",
    "clip": "180rs-chicken-thali/clips/03_secret1_fixed_chicken.mp4",
    "start": 336,
    "end": 476,
    "duration": 141,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 4,
    "name": "Scene4_Rassa15Rs",
    "clip": "180rs-chicken-thali/clips/04_secret1_rassa_15rs.mp4",
    "start": 477,
    "end": 565,
    "duration": 89,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 5,
    "name": "Scene5_BhakriEating",
    "clip": "180rs-chicken-thali/clips/05_secret2_bhakri_eating.mp4",
    "start": 566,
    "end": 667,
    "duration": 102,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 6,
    "name": "Scene6_KatoriXray",
    "clip": "180rs-chicken-thali/clips/06_secret2_katori_xray.mp4",
    "start": 668,
    "end": 803,
    "duration": 136,
    "playbackRate": 1.0,
    "trimBefore": 0
  },
  {
    "id": 7,
    "name": "Scene7_SolkadhiChaas",
    "clip": "180rs-chicken-thali/clips/07_secret3_solkadhi_chaas.mp4",
    "start": 804,
    "end": 1058,
    "duration": 255,
    "playbackRate": 0.9,
    "trimBefore": 0
  },
  {
    "id": 8,
    "name": "Scene8_OutroProfit",
    "clip": "180rs-chicken-thali/clips/08_outro_owner_profit.mp4",
    "start": 1059,
    "end": 1188,
    "duration": 130,
    "playbackRate": 1.0,
    "trimBefore": 45
  }
];

export const CUE_FRAMES = {
  "price380Frame": 14,
  "price180Frame": 67,
  "milawatFrame": 190,
  "ghataFrame": 214,
  "threeSecretsFrame": 265,
  "secret1UnlockFrame": 344,
  "fixedStampFrame": 397,
  "rassa15Frame": 534,
  "secret2UnlockFrame": 573,
  "fullnessSurgeFrame": 635,
  "caliper25Frame": 748,
  "secret3UnlockFrame": 814,
  "receipt25Frame": 869,
  "receipt6Frame": 971,
  "receipt19Frame": 1012,
  "profit80Frame": 1123,
  "loopExitFrame": 1183,
  "varnaFrame": 1159
} as const;

export const WORD_TIMESTAMPS: WordTimestamp[] = [
  {
    "word": "बाहर",
    "startSec": 0.02,
    "endSec": 0.4,
    "startMs": 20,
    "endMs": 400,
    "startFrame": 1,
    "endFrame": 12
  },
  {
    "word": "380",
    "startSec": 0.46,
    "endSec": 1.0,
    "startMs": 460,
    "endMs": 1000,
    "startFrame": 14,
    "endFrame": 30
  },
  {
    "word": "की",
    "startSec": 1.04,
    "endSec": 1.13,
    "startMs": 1040,
    "endMs": 1130,
    "startFrame": 31,
    "endFrame": 34
  },
  {
    "word": "चिकन",
    "startSec": 1.13,
    "endSec": 1.26,
    "startMs": 1130,
    "endMs": 1260,
    "startFrame": 34,
    "endFrame": 38
  },
  {
    "word": "थाली,",
    "startSec": 1.26,
    "endSec": 1.54,
    "startMs": 1260,
    "endMs": 1540,
    "startFrame": 38,
    "endFrame": 46
  },
  {
    "word": "यहाँ",
    "startSec": 1.64,
    "endSec": 1.9,
    "startMs": 1640,
    "endMs": 1900,
    "startFrame": 49,
    "endFrame": 57
  },
  {
    "word": "सिर्फ",
    "startSec": 1.9,
    "endSec": 2.08,
    "startMs": 1900,
    "endMs": 2080,
    "startFrame": 57,
    "endFrame": 62
  },
  {
    "word": "180",
    "startSec": 2.24,
    "endSec": 2.69,
    "startMs": 2240,
    "endMs": 2690,
    "startFrame": 67,
    "endFrame": 81
  },
  {
    "word": "में",
    "startSec": 2.69,
    "endSec": 2.88,
    "startMs": 2690,
    "endMs": 2880,
    "startFrame": 81,
    "endFrame": 86
  },
  {
    "word": "अनलिमिटेड,",
    "startSec": 2.94,
    "endSec": 3.36,
    "startMs": 2940,
    "endMs": 3360,
    "startFrame": 88,
    "endFrame": 101
  },
  {
    "word": "फिर",
    "startSec": 3.74,
    "endSec": 3.9,
    "startMs": 3740,
    "endMs": 3900,
    "startFrame": 112,
    "endFrame": 117
  },
  {
    "word": "भी",
    "startSec": 3.9,
    "endSec": 4.14,
    "startMs": 3900,
    "endMs": 4140,
    "startFrame": 117,
    "endFrame": 124
  },
  {
    "word": "मालिक",
    "startSec": 4.14,
    "endSec": 4.36,
    "startMs": 4140,
    "endMs": 4360,
    "startFrame": 124,
    "endFrame": 131
  },
  {
    "word": "लाखों",
    "startSec": 4.36,
    "endSec": 4.65,
    "startMs": 4360,
    "endMs": 4650,
    "startFrame": 131,
    "endFrame": 140
  },
  {
    "word": "कैसे",
    "startSec": 4.65,
    "endSec": 5.07,
    "startMs": 4650,
    "endMs": 5070,
    "startFrame": 140,
    "endFrame": 152
  },
  {
    "word": "कमाता",
    "startSec": 5.07,
    "endSec": 5.3,
    "startMs": 5070,
    "endMs": 5300,
    "startFrame": 152,
    "endFrame": 159
  },
  {
    "word": "है?",
    "startSec": 5.3,
    "endSec": 5.49,
    "startMs": 5300,
    "endMs": 5490,
    "startFrame": 159,
    "endFrame": 165
  },
  {
    "word": "ना",
    "startSec": 5.81,
    "endSec": 6.05,
    "startMs": 5810,
    "endMs": 6050,
    "startFrame": 174,
    "endFrame": 182
  },
  {
    "word": "इसमें",
    "startSec": 6.05,
    "endSec": 6.33,
    "startMs": 6050,
    "endMs": 6330,
    "startFrame": 182,
    "endFrame": 190
  },
  {
    "word": "मिलावट",
    "startSec": 6.33,
    "endSec": 6.62,
    "startMs": 6330,
    "endMs": 6620,
    "startFrame": 190,
    "endFrame": 199
  },
  {
    "word": "है,",
    "startSec": 6.62,
    "endSec": 6.87,
    "startMs": 6620,
    "endMs": 6870,
    "startFrame": 199,
    "endFrame": 206
  },
  {
    "word": "ना",
    "startSec": 6.93,
    "endSec": 7.14,
    "startMs": 6930,
    "endMs": 7140,
    "startFrame": 208,
    "endFrame": 214
  },
  {
    "word": "घाटा,",
    "startSec": 7.14,
    "endSec": 7.49,
    "startMs": 7140,
    "endMs": 7490,
    "startFrame": 214,
    "endFrame": 225
  },
  {
    "word": "इसके",
    "startSec": 7.81,
    "endSec": 8.05,
    "startMs": 7810,
    "endMs": 8050,
    "startFrame": 234,
    "endFrame": 242
  },
  {
    "word": "पीछे",
    "startSec": 8.05,
    "endSec": 8.25,
    "startMs": 8050,
    "endMs": 8250,
    "startFrame": 242,
    "endFrame": 248
  },
  {
    "word": "किचन",
    "startSec": 8.35,
    "endSec": 8.58,
    "startMs": 8350,
    "endMs": 8580,
    "startFrame": 250,
    "endFrame": 257
  },
  {
    "word": "के",
    "startSec": 8.58,
    "endSec": 8.67,
    "startMs": 8580,
    "endMs": 8670,
    "startFrame": 257,
    "endFrame": 260
  },
  {
    "word": "तीन",
    "startSec": 8.84,
    "endSec": 9.14,
    "startMs": 8840,
    "endMs": 9140,
    "startFrame": 265,
    "endFrame": 274
  },
  {
    "word": "ऐसे",
    "startSec": 9.14,
    "endSec": 9.44,
    "startMs": 9140,
    "endMs": 9440,
    "startFrame": 274,
    "endFrame": 283
  },
  {
    "word": "सीक्रेट",
    "startSec": 9.44,
    "endSec": 9.74,
    "startMs": 9440,
    "endMs": 9740,
    "startFrame": 283,
    "endFrame": 292
  },
  {
    "word": "हैं",
    "startSec": 9.74,
    "endSec": 9.98,
    "startMs": 9740,
    "endMs": 9980,
    "startFrame": 292,
    "endFrame": 299
  },
  {
    "word": "जिन्हें",
    "startSec": 10.1,
    "endSec": 10.34,
    "startMs": 10100,
    "endMs": 10340,
    "startFrame": 303,
    "endFrame": 310
  },
  {
    "word": "आप",
    "startSec": 10.34,
    "endSec": 10.369,
    "startMs": 10340,
    "endMs": 10369,
    "startFrame": 310,
    "endFrame": 311
  },
  {
    "word": "कभी",
    "startSec": 10.369,
    "endSec": 10.46,
    "startMs": 10369,
    "endMs": 10460,
    "startFrame": 311,
    "endFrame": 314
  },
  {
    "word": "पकड़",
    "startSec": 10.46,
    "endSec": 10.69,
    "startMs": 10460,
    "endMs": 10690,
    "startFrame": 314,
    "endFrame": 321
  },
  {
    "word": "नहीं",
    "startSec": 10.69,
    "endSec": 10.83,
    "startMs": 10690,
    "endMs": 10830,
    "startFrame": 321,
    "endFrame": 325
  },
  {
    "word": "पाते।",
    "startSec": 10.83,
    "endSec": 10.94,
    "startMs": 10830,
    "endMs": 10940,
    "startFrame": 325,
    "endFrame": 328
  },
  {
    "word": "पहला,",
    "startSec": 11.46,
    "endSec": 11.72,
    "startMs": 11460,
    "endMs": 11720,
    "startFrame": 344,
    "endFrame": 352
  },
  {
    "word": "चिकन",
    "startSec": 12.16,
    "endSec": 12.29,
    "startMs": 12160,
    "endMs": 12290,
    "startFrame": 365,
    "endFrame": 369
  },
  {
    "word": "के",
    "startSec": 12.29,
    "endSec": 12.46,
    "startMs": 12290,
    "endMs": 12460,
    "startFrame": 369,
    "endFrame": 374
  },
  {
    "word": "पीस",
    "startSec": 12.46,
    "endSec": 12.56,
    "startMs": 12460,
    "endMs": 12560,
    "startFrame": 374,
    "endFrame": 377
  },
  {
    "word": "हमेशा",
    "startSec": 12.6,
    "endSec": 13.12,
    "startMs": 12600,
    "endMs": 13120,
    "startFrame": 378,
    "endFrame": 394
  },
  {
    "word": "फिक्स",
    "startSec": 13.22,
    "endSec": 13.32,
    "startMs": 13220,
    "endMs": 13320,
    "startFrame": 397,
    "endFrame": 400
  },
  {
    "word": "होते",
    "startSec": 13.32,
    "endSec": 13.54,
    "startMs": 13320,
    "endMs": 13540,
    "startFrame": 400,
    "endFrame": 406
  },
  {
    "word": "हैं,",
    "startSec": 13.54,
    "endSec": 13.66,
    "startMs": 13540,
    "endMs": 13660,
    "startFrame": 406,
    "endFrame": 410
  },
  {
    "word": "अनलिमिटेड",
    "startSec": 13.96,
    "endSec": 14.42,
    "startMs": 13960,
    "endMs": 14420,
    "startFrame": 419,
    "endFrame": 433
  },
  {
    "word": "सिर्फ",
    "startSec": 14.42,
    "endSec": 14.64,
    "startMs": 14420,
    "endMs": 14640,
    "startFrame": 433,
    "endFrame": 439
  },
  {
    "word": "रस्सा",
    "startSec": 14.68,
    "endSec": 14.95,
    "startMs": 14680,
    "endMs": 14950,
    "startFrame": 440,
    "endFrame": 449
  },
  {
    "word": "और",
    "startSec": 14.95,
    "endSec": 15.09,
    "startMs": 14950,
    "endMs": 15090,
    "startFrame": 449,
    "endFrame": 453
  },
  {
    "word": "भाकरी",
    "startSec": 15.09,
    "endSec": 15.5,
    "startMs": 15090,
    "endMs": 15500,
    "startFrame": 453,
    "endFrame": 465
  },
  {
    "word": "है,",
    "startSec": 15.5,
    "endSec": 15.76,
    "startMs": 15500,
    "endMs": 15760,
    "startFrame": 465,
    "endFrame": 473
  },
  {
    "word": "और",
    "startSec": 16.04,
    "endSec": 16.16,
    "startMs": 16040,
    "endMs": 16160,
    "startFrame": 481,
    "endFrame": 485
  },
  {
    "word": "एक",
    "startSec": 16.32,
    "endSec": 16.48,
    "startMs": 16320,
    "endMs": 16480,
    "startFrame": 490,
    "endFrame": 494
  },
  {
    "word": "लीटर",
    "startSec": 16.48,
    "endSec": 16.83,
    "startMs": 16480,
    "endMs": 16830,
    "startFrame": 494,
    "endFrame": 505
  },
  {
    "word": "गाढ़ा",
    "startSec": 16.83,
    "endSec": 17.18,
    "startMs": 16830,
    "endMs": 17180,
    "startFrame": 505,
    "endFrame": 515
  },
  {
    "word": "रस्सा",
    "startSec": 17.18,
    "endSec": 17.42,
    "startMs": 17180,
    "endMs": 17420,
    "startFrame": 515,
    "endFrame": 523
  },
  {
    "word": "मात्र",
    "startSec": 17.42,
    "endSec": 17.72,
    "startMs": 17420,
    "endMs": 17720,
    "startFrame": 523,
    "endFrame": 532
  },
  {
    "word": "15",
    "startSec": 17.8,
    "endSec": 18.03,
    "startMs": 17800,
    "endMs": 18030,
    "startFrame": 534,
    "endFrame": 541
  },
  {
    "word": "रुपये",
    "startSec": 18.03,
    "endSec": 18.15,
    "startMs": 18030,
    "endMs": 18150,
    "startFrame": 541,
    "endFrame": 545
  },
  {
    "word": "में",
    "startSec": 18.15,
    "endSec": 18.34,
    "startMs": 18150,
    "endMs": 18340,
    "startFrame": 545,
    "endFrame": 550
  },
  {
    "word": "बनता",
    "startSec": 18.34,
    "endSec": 18.49,
    "startMs": 18340,
    "endMs": 18490,
    "startFrame": 550,
    "endFrame": 555
  },
  {
    "word": "है।",
    "startSec": 18.49,
    "endSec": 18.64,
    "startMs": 18490,
    "endMs": 18640,
    "startFrame": 555,
    "endFrame": 559
  },
  {
    "word": "दूसरा,",
    "startSec": 19.1,
    "endSec": 19.44,
    "startMs": 19100,
    "endMs": 19440,
    "startFrame": 573,
    "endFrame": 583
  },
  {
    "word": "मोटी",
    "startSec": 19.84,
    "endSec": 20.05,
    "startMs": 19840,
    "endMs": 20050,
    "startFrame": 595,
    "endFrame": 602
  },
  {
    "word": "भाकरी",
    "startSec": 20.05,
    "endSec": 20.43,
    "startMs": 20050,
    "endMs": 20430,
    "startFrame": 602,
    "endFrame": 613
  },
  {
    "word": "रस्से",
    "startSec": 20.43,
    "endSec": 20.74,
    "startMs": 20430,
    "endMs": 20740,
    "startFrame": 613,
    "endFrame": 622
  },
  {
    "word": "के",
    "startSec": 20.74,
    "endSec": 20.84,
    "startMs": 20740,
    "endMs": 20840,
    "startFrame": 622,
    "endFrame": 625
  },
  {
    "word": "साथ",
    "startSec": 20.84,
    "endSec": 21.06,
    "startMs": 20840,
    "endMs": 21060,
    "startFrame": 625,
    "endFrame": 632
  },
  {
    "word": "पेट",
    "startSec": 21.18,
    "endSec": 21.4,
    "startMs": 21180,
    "endMs": 21400,
    "startFrame": 635,
    "endFrame": 642
  },
  {
    "word": "जल्दी",
    "startSec": 21.4,
    "endSec": 21.57,
    "startMs": 21400,
    "endMs": 21570,
    "startFrame": 642,
    "endFrame": 647
  },
  {
    "word": "भर",
    "startSec": 21.57,
    "endSec": 21.67,
    "startMs": 21570,
    "endMs": 21670,
    "startFrame": 647,
    "endFrame": 650
  },
  {
    "word": "देती",
    "startSec": 21.67,
    "endSec": 21.93,
    "startMs": 21670,
    "endMs": 21930,
    "startFrame": 650,
    "endFrame": 658
  },
  {
    "word": "है,",
    "startSec": 21.93,
    "endSec": 22.1,
    "startMs": 21930,
    "endMs": 22100,
    "startFrame": 658,
    "endFrame": 663
  },
  {
    "word": "और",
    "startSec": 22.41,
    "endSec": 22.51,
    "startMs": 22410,
    "endMs": 22510,
    "startFrame": 672,
    "endFrame": 675
  },
  {
    "word": "उभरे",
    "startSec": 22.61,
    "endSec": 22.92,
    "startMs": 22610,
    "endMs": 22920,
    "startFrame": 678,
    "endFrame": 688
  },
  {
    "word": "तले",
    "startSec": 22.92,
    "endSec": 23.09,
    "startMs": 22920,
    "endMs": 23090,
    "startFrame": 688,
    "endFrame": 693
  },
  {
    "word": "वाली",
    "startSec": 23.09,
    "endSec": 23.3,
    "startMs": 23090,
    "endMs": 23300,
    "startFrame": 693,
    "endFrame": 699
  },
  {
    "word": "कटोरी",
    "startSec": 23.3,
    "endSec": 23.68,
    "startMs": 23300,
    "endMs": 23680,
    "startFrame": 699,
    "endFrame": 710
  },
  {
    "word": "भरी",
    "startSec": 23.68,
    "endSec": 23.77,
    "startMs": 23680,
    "endMs": 23770,
    "startFrame": 710,
    "endFrame": 713
  },
  {
    "word": "दिखती",
    "startSec": 23.77,
    "endSec": 24.08,
    "startMs": 23770,
    "endMs": 24080,
    "startFrame": 713,
    "endFrame": 722
  },
  {
    "word": "है,",
    "startSec": 24.08,
    "endSec": 24.29,
    "startMs": 24080,
    "endMs": 24290,
    "startFrame": 722,
    "endFrame": 729
  },
  {
    "word": "पर",
    "startSec": 24.47,
    "endSec": 24.62,
    "startMs": 24470,
    "endMs": 24620,
    "startFrame": 734,
    "endFrame": 739
  },
  {
    "word": "उसमें",
    "startSec": 24.62,
    "endSec": 24.85,
    "startMs": 24620,
    "endMs": 24850,
    "startFrame": 739,
    "endFrame": 746
  },
  {
    "word": "25",
    "startSec": 24.95,
    "endSec": 25.33,
    "startMs": 24950,
    "endMs": 25330,
    "startFrame": 748,
    "endFrame": 760
  },
  {
    "word": "परसेंट",
    "startSec": 25.33,
    "endSec": 25.61,
    "startMs": 25330,
    "endMs": 25610,
    "startFrame": 760,
    "endFrame": 768
  },
  {
    "word": "कम",
    "startSec": 25.71,
    "endSec": 25.91,
    "startMs": 25710,
    "endMs": 25910,
    "startFrame": 771,
    "endFrame": 777
  },
  {
    "word": "ग्रेवी",
    "startSec": 25.91,
    "endSec": 26.1,
    "startMs": 25910,
    "endMs": 26100,
    "startFrame": 777,
    "endFrame": 783
  },
  {
    "word": "आती",
    "startSec": 26.1,
    "endSec": 26.32,
    "startMs": 26100,
    "endMs": 26320,
    "startFrame": 783,
    "endFrame": 790
  },
  {
    "word": "है।",
    "startSec": 26.32,
    "endSec": 26.49,
    "startMs": 26320,
    "endMs": 26490,
    "startFrame": 790,
    "endFrame": 795
  },
  {
    "word": "तीसरा,",
    "startSec": 27.12,
    "endSec": 27.38,
    "startMs": 27120,
    "endMs": 27380,
    "startFrame": 814,
    "endFrame": 821
  },
  {
    "word": "तीखे",
    "startSec": 27.8,
    "endSec": 28.06,
    "startMs": 27800,
    "endMs": 28060,
    "startFrame": 834,
    "endFrame": 842
  },
  {
    "word": "रस्से",
    "startSec": 28.06,
    "endSec": 28.27,
    "startMs": 28060,
    "endMs": 28270,
    "startFrame": 842,
    "endFrame": 848
  },
  {
    "word": "के",
    "startSec": 28.27,
    "endSec": 28.43,
    "startMs": 28270,
    "endMs": 28430,
    "startFrame": 848,
    "endFrame": 853
  },
  {
    "word": "बाद",
    "startSec": 28.43,
    "endSec": 28.74,
    "startMs": 28430,
    "endMs": 28740,
    "startFrame": 853,
    "endFrame": 862
  },
  {
    "word": "आप",
    "startSec": 28.86,
    "endSec": 28.94,
    "startMs": 28860,
    "endMs": 28940,
    "startFrame": 866,
    "endFrame": 868
  },
  {
    "word": "25",
    "startSec": 28.98,
    "endSec": 29.2,
    "startMs": 28980,
    "endMs": 29200,
    "startFrame": 869,
    "endFrame": 876
  },
  {
    "word": "रुपये",
    "startSec": 29.2,
    "endSec": 29.52,
    "startMs": 29200,
    "endMs": 29520,
    "startFrame": 876,
    "endFrame": 886
  },
  {
    "word": "की",
    "startSec": 29.58,
    "endSec": 29.66,
    "startMs": 29580,
    "endMs": 29660,
    "startFrame": 887,
    "endFrame": 890
  },
  {
    "word": "ठंडी",
    "startSec": 29.66,
    "endSec": 29.9,
    "startMs": 29660,
    "endMs": 29900,
    "startFrame": 890,
    "endFrame": 897
  },
  {
    "word": "छाछ",
    "startSec": 29.9,
    "endSec": 30.18,
    "startMs": 29900,
    "endMs": 30180,
    "startFrame": 897,
    "endFrame": 905
  },
  {
    "word": "या",
    "startSec": 30.18,
    "endSec": 30.34,
    "startMs": 30180,
    "endMs": 30340,
    "startFrame": 905,
    "endFrame": 910
  },
  {
    "word": "सोलकढ़ी",
    "startSec": 30.34,
    "endSec": 30.63,
    "startMs": 30340,
    "endMs": 30630,
    "startFrame": 910,
    "endFrame": 919
  },
  {
    "word": "लेते",
    "startSec": 30.63,
    "endSec": 30.96,
    "startMs": 30630,
    "endMs": 30960,
    "startFrame": 919,
    "endFrame": 929
  },
  {
    "word": "हो,",
    "startSec": 30.96,
    "endSec": 31.1,
    "startMs": 30960,
    "endMs": 31100,
    "startFrame": 929,
    "endFrame": 933
  },
  {
    "word": "जिसकी",
    "startSec": 31.39,
    "endSec": 31.81,
    "startMs": 31390,
    "endMs": 31810,
    "startFrame": 942,
    "endFrame": 954
  },
  {
    "word": "लागत",
    "startSec": 31.81,
    "endSec": 31.95,
    "startMs": 31810,
    "endMs": 31950,
    "startFrame": 954,
    "endFrame": 958
  },
  {
    "word": "सिर्फ",
    "startSec": 31.95,
    "endSec": 32.23,
    "startMs": 31950,
    "endMs": 32230,
    "startFrame": 958,
    "endFrame": 967
  },
  {
    "word": "6",
    "startSec": 32.38,
    "endSec": 32.52,
    "startMs": 32380,
    "endMs": 32520,
    "startFrame": 971,
    "endFrame": 976
  },
  {
    "word": "रुपये",
    "startSec": 32.52,
    "endSec": 32.75,
    "startMs": 32520,
    "endMs": 32750,
    "startFrame": 976,
    "endFrame": 982
  },
  {
    "word": "है,",
    "startSec": 32.75,
    "endSec": 32.95,
    "startMs": 32750,
    "endMs": 32950,
    "startFrame": 982,
    "endFrame": 989
  },
  {
    "word": "सीधा",
    "startSec": 33.21,
    "endSec": 33.67,
    "startMs": 33210,
    "endMs": 33670,
    "startFrame": 996,
    "endFrame": 1010
  },
  {
    "word": "19",
    "startSec": 33.74,
    "endSec": 33.92,
    "startMs": 33740,
    "endMs": 33920,
    "startFrame": 1012,
    "endFrame": 1018
  },
  {
    "word": "रुपये",
    "startSec": 33.92,
    "endSec": 34.25,
    "startMs": 33920,
    "endMs": 34250,
    "startFrame": 1018,
    "endFrame": 1028
  },
  {
    "word": "शुद्ध",
    "startSec": 34.29,
    "endSec": 34.54,
    "startMs": 34290,
    "endMs": 34540,
    "startFrame": 1029,
    "endFrame": 1036
  },
  {
    "word": "मुनाफा।",
    "startSec": 34.54,
    "endSec": 35.07,
    "startMs": 34540,
    "endMs": 35070,
    "startFrame": 1036,
    "endFrame": 1052
  },
  {
    "word": "सारे",
    "startSec": 35.54,
    "endSec": 35.82,
    "startMs": 35540,
    "endMs": 35820,
    "startFrame": 1066,
    "endFrame": 1075
  },
  {
    "word": "खर्चे",
    "startSec": 35.82,
    "endSec": 35.93,
    "startMs": 35820,
    "endMs": 35930,
    "startFrame": 1075,
    "endFrame": 1078
  },
  {
    "word": "काटकर",
    "startSec": 35.93,
    "endSec": 36.23,
    "startMs": 35930,
    "endMs": 36230,
    "startFrame": 1078,
    "endFrame": 1087
  },
  {
    "word": "भी",
    "startSec": 36.23,
    "endSec": 36.42,
    "startMs": 36230,
    "endMs": 36420,
    "startFrame": 1087,
    "endFrame": 1093
  },
  {
    "word": "हर",
    "startSec": 36.46,
    "endSec": 36.74,
    "startMs": 36460,
    "endMs": 36740,
    "startFrame": 1094,
    "endFrame": 1102
  },
  {
    "word": "ग्राहक",
    "startSec": 36.74,
    "endSec": 37.16,
    "startMs": 36740,
    "endMs": 37160,
    "startFrame": 1102,
    "endFrame": 1115
  },
  {
    "word": "से",
    "startSec": 37.16,
    "endSec": 37.34,
    "startMs": 37160,
    "endMs": 37340,
    "startFrame": 1115,
    "endFrame": 1120
  },
  {
    "word": "80",
    "startSec": 37.42,
    "endSec": 37.6,
    "startMs": 37420,
    "endMs": 37600,
    "startFrame": 1123,
    "endFrame": 1128
  },
  {
    "word": "रुपये",
    "startSec": 37.6,
    "endSec": 37.76,
    "startMs": 37600,
    "endMs": 37760,
    "startFrame": 1128,
    "endFrame": 1133
  },
  {
    "word": "तक",
    "startSec": 37.8,
    "endSec": 37.89,
    "startMs": 37800,
    "endMs": 37890,
    "startFrame": 1134,
    "endFrame": 1137
  },
  {
    "word": "बचते",
    "startSec": 37.89,
    "endSec": 38.18,
    "startMs": 37890,
    "endMs": 38180,
    "startFrame": 1137,
    "endFrame": 1145
  },
  {
    "word": "हैं,",
    "startSec": 38.18,
    "endSec": 38.28,
    "startMs": 38180,
    "endMs": 38280,
    "startFrame": 1145,
    "endFrame": 1148
  },
  {
    "word": "वरना",
    "startSec": 38.62,
    "endSec": 38.87,
    "startMs": 38620,
    "endMs": 38870,
    "startFrame": 1159,
    "endFrame": 1166
  },
  {
    "word": "खुद",
    "startSec": 38.87,
    "endSec": 38.96,
    "startMs": 38870,
    "endMs": 38960,
    "startFrame": 1166,
    "endFrame": 1169
  },
  {
    "word": "सोचिए",
    "startSec": 38.96,
    "endSec": 39.26,
    "startMs": 38960,
    "endMs": 39260,
    "startFrame": 1169,
    "endFrame": 1178
  }
];

export const CAPTION_PHRASES: CaptionPhrase[] = [
  {
    "id": 1,
    "text": "बाहर ₹380",
    "startSec": 0.02,
    "endSec": 1.0,
    "startFrame": 1,
    "endFrame": 30,
    "words": [
      {
        "word": "बाहर",
        "startFrame": 1,
        "endFrame": 12
      },
      {
        "word": "380",
        "startFrame": 14,
        "endFrame": 30
      }
    ]
  },
  {
    "id": 2,
    "text": "की चिकन थाली",
    "startSec": 1.04,
    "endSec": 1.54,
    "startFrame": 31,
    "endFrame": 46,
    "words": [
      {
        "word": "की",
        "startFrame": 31,
        "endFrame": 34
      },
      {
        "word": "चिकन",
        "startFrame": 34,
        "endFrame": 38
      },
      {
        "word": "थाली,",
        "startFrame": 38,
        "endFrame": 46
      }
    ]
  },
  {
    "id": 3,
    "text": "यहाँ सिर्फ",
    "startSec": 1.64,
    "endSec": 2.08,
    "startFrame": 49,
    "endFrame": 62,
    "words": [
      {
        "word": "यहाँ",
        "startFrame": 49,
        "endFrame": 57
      },
      {
        "word": "सिर्फ",
        "startFrame": 57,
        "endFrame": 62
      }
    ]
  },
  {
    "id": 4,
    "text": "₹180 में अनलिमिटेड!",
    "startSec": 2.24,
    "endSec": 3.36,
    "startFrame": 67,
    "endFrame": 101,
    "words": [
      {
        "word": "180",
        "startFrame": 67,
        "endFrame": 81
      },
      {
        "word": "में",
        "startFrame": 81,
        "endFrame": 86
      },
      {
        "word": "अनलिमिटेड,",
        "startFrame": 88,
        "endFrame": 101
      }
    ]
  },
  {
    "id": 5,
    "text": "फिर भी मालिक",
    "startSec": 3.74,
    "endSec": 4.36,
    "startFrame": 112,
    "endFrame": 131,
    "words": [
      {
        "word": "फिर",
        "startFrame": 112,
        "endFrame": 117
      },
      {
        "word": "भी",
        "startFrame": 117,
        "endFrame": 124
      },
      {
        "word": "मालिक",
        "startFrame": 124,
        "endFrame": 131
      }
    ]
  },
  {
    "id": 6,
    "text": "लाखों कैसे कमाता है?",
    "startSec": 4.36,
    "endSec": 5.49,
    "startFrame": 131,
    "endFrame": 165,
    "words": [
      {
        "word": "लाखों",
        "startFrame": 131,
        "endFrame": 140
      },
      {
        "word": "कैसे",
        "startFrame": 140,
        "endFrame": 152
      },
      {
        "word": "कमाता",
        "startFrame": 152,
        "endFrame": 159
      },
      {
        "word": "है?",
        "startFrame": 159,
        "endFrame": 165
      }
    ]
  },
  {
    "id": 7,
    "text": "ना इसमें मिलावट है",
    "startSec": 5.81,
    "endSec": 6.87,
    "startFrame": 174,
    "endFrame": 206,
    "words": [
      {
        "word": "ना",
        "startFrame": 174,
        "endFrame": 182
      },
      {
        "word": "इसमें",
        "startFrame": 182,
        "endFrame": 190
      },
      {
        "word": "मिलावट",
        "startFrame": 190,
        "endFrame": 199
      },
      {
        "word": "है,",
        "startFrame": 199,
        "endFrame": 206
      }
    ]
  },
  {
    "id": 8,
    "text": "ना घाटा,",
    "startSec": 6.93,
    "endSec": 7.49,
    "startFrame": 208,
    "endFrame": 225,
    "words": [
      {
        "word": "ना",
        "startFrame": 208,
        "endFrame": 214
      },
      {
        "word": "घाटा,",
        "startFrame": 214,
        "endFrame": 225
      }
    ]
  },
  {
    "id": 9,
    "text": "इसके पीछे किचन के",
    "startSec": 7.81,
    "endSec": 8.67,
    "startFrame": 234,
    "endFrame": 260,
    "words": [
      {
        "word": "इसके",
        "startFrame": 234,
        "endFrame": 242
      },
      {
        "word": "पीछे",
        "startFrame": 242,
        "endFrame": 248
      },
      {
        "word": "किचन",
        "startFrame": 250,
        "endFrame": 257
      },
      {
        "word": "के",
        "startFrame": 257,
        "endFrame": 260
      }
    ]
  },
  {
    "id": 10,
    "text": "3 ऐसे सीक्रेट हैं",
    "startSec": 8.84,
    "endSec": 9.98,
    "startFrame": 265,
    "endFrame": 299,
    "words": [
      {
        "word": "तीन",
        "startFrame": 265,
        "endFrame": 274
      },
      {
        "word": "ऐसे",
        "startFrame": 274,
        "endFrame": 283
      },
      {
        "word": "सीक्रेट",
        "startFrame": 283,
        "endFrame": 292
      },
      {
        "word": "हैं",
        "startFrame": 292,
        "endFrame": 299
      }
    ]
  },
  {
    "id": 11,
    "text": "जिन्हें आप कभी",
    "startSec": 10.1,
    "endSec": 10.46,
    "startFrame": 303,
    "endFrame": 314,
    "words": [
      {
        "word": "जिन्हें",
        "startFrame": 303,
        "endFrame": 310
      },
      {
        "word": "आप",
        "startFrame": 310,
        "endFrame": 311
      },
      {
        "word": "कभी",
        "startFrame": 311,
        "endFrame": 314
      }
    ]
  },
  {
    "id": 12,
    "text": "पकड़ नहीं पाते!",
    "startSec": 10.46,
    "endSec": 10.94,
    "startFrame": 314,
    "endFrame": 328,
    "words": [
      {
        "word": "पकड़",
        "startFrame": 314,
        "endFrame": 321
      },
      {
        "word": "नहीं",
        "startFrame": 321,
        "endFrame": 325
      },
      {
        "word": "पाते।",
        "startFrame": 325,
        "endFrame": 328
      }
    ]
  },
  {
    "id": 13,
    "text": "पहला, चिकन के पीस",
    "startSec": 11.46,
    "endSec": 12.56,
    "startFrame": 344,
    "endFrame": 377,
    "words": [
      {
        "word": "पहला,",
        "startFrame": 344,
        "endFrame": 352
      },
      {
        "word": "चिकन",
        "startFrame": 365,
        "endFrame": 369
      },
      {
        "word": "के",
        "startFrame": 369,
        "endFrame": 374
      },
      {
        "word": "पीस",
        "startFrame": 374,
        "endFrame": 377
      }
    ]
  },
  {
    "id": 14,
    "text": "हमेशा फिक्स होते हैं",
    "startSec": 12.6,
    "endSec": 13.66,
    "startFrame": 378,
    "endFrame": 410,
    "words": [
      {
        "word": "हमेशा",
        "startFrame": 378,
        "endFrame": 394
      },
      {
        "word": "फिक्स",
        "startFrame": 397,
        "endFrame": 400
      },
      {
        "word": "होते",
        "startFrame": 400,
        "endFrame": 406
      },
      {
        "word": "हैं,",
        "startFrame": 406,
        "endFrame": 410
      }
    ]
  },
  {
    "id": 15,
    "text": "अनलिमिटेड सिर्फ",
    "startSec": 13.96,
    "endSec": 14.64,
    "startFrame": 419,
    "endFrame": 439,
    "words": [
      {
        "word": "अनलिमिटेड",
        "startFrame": 419,
        "endFrame": 433
      },
      {
        "word": "सिर्फ",
        "startFrame": 433,
        "endFrame": 439
      }
    ]
  },
  {
    "id": 16,
    "text": "रस्सा और भाकरी है",
    "startSec": 14.68,
    "endSec": 15.76,
    "startFrame": 440,
    "endFrame": 473,
    "words": [
      {
        "word": "रस्सा",
        "startFrame": 440,
        "endFrame": 449
      },
      {
        "word": "और",
        "startFrame": 449,
        "endFrame": 453
      },
      {
        "word": "भाकरी",
        "startFrame": 453,
        "endFrame": 465
      },
      {
        "word": "है,",
        "startFrame": 465,
        "endFrame": 473
      }
    ]
  },
  {
    "id": 17,
    "text": "और 1 लीटर",
    "startSec": 16.04,
    "endSec": 16.83,
    "startFrame": 481,
    "endFrame": 505,
    "words": [
      {
        "word": "और",
        "startFrame": 481,
        "endFrame": 485
      },
      {
        "word": "एक",
        "startFrame": 490,
        "endFrame": 494
      },
      {
        "word": "लीटर",
        "startFrame": 494,
        "endFrame": 505
      }
    ]
  },
  {
    "id": 18,
    "text": "गाढ़ा रस्सा मात्र",
    "startSec": 16.83,
    "endSec": 17.72,
    "startFrame": 505,
    "endFrame": 532,
    "words": [
      {
        "word": "गाढ़ा",
        "startFrame": 505,
        "endFrame": 515
      },
      {
        "word": "रस्सा",
        "startFrame": 515,
        "endFrame": 523
      },
      {
        "word": "मात्र",
        "startFrame": 523,
        "endFrame": 532
      }
    ]
  },
  {
    "id": 19,
    "text": "₹15 में बनता है!",
    "startSec": 17.8,
    "endSec": 18.64,
    "startFrame": 534,
    "endFrame": 559,
    "words": [
      {
        "word": "15",
        "startFrame": 534,
        "endFrame": 541
      },
      {
        "word": "रुपये",
        "startFrame": 541,
        "endFrame": 545
      },
      {
        "word": "में",
        "startFrame": 545,
        "endFrame": 550
      },
      {
        "word": "बनता",
        "startFrame": 550,
        "endFrame": 555
      },
      {
        "word": "है।",
        "startFrame": 555,
        "endFrame": 559
      }
    ]
  },
  {
    "id": 20,
    "text": "दूसरा, मोटी भाकरी",
    "startSec": 19.1,
    "endSec": 20.43,
    "startFrame": 573,
    "endFrame": 613,
    "words": [
      {
        "word": "दूसरा,",
        "startFrame": 573,
        "endFrame": 583
      },
      {
        "word": "मोटी",
        "startFrame": 595,
        "endFrame": 602
      },
      {
        "word": "भाकरी",
        "startFrame": 602,
        "endFrame": 613
      }
    ]
  },
  {
    "id": 21,
    "text": "रस्से के साथ",
    "startSec": 20.43,
    "endSec": 21.06,
    "startFrame": 613,
    "endFrame": 632,
    "words": [
      {
        "word": "रस्से",
        "startFrame": 613,
        "endFrame": 622
      },
      {
        "word": "के",
        "startFrame": 622,
        "endFrame": 625
      },
      {
        "word": "साथ",
        "startFrame": 625,
        "endFrame": 632
      }
    ]
  },
  {
    "id": 22,
    "text": "पेट जल्दी भर देती है",
    "startSec": 21.18,
    "endSec": 22.1,
    "startFrame": 635,
    "endFrame": 663,
    "words": [
      {
        "word": "पेट",
        "startFrame": 635,
        "endFrame": 642
      },
      {
        "word": "जल्दी",
        "startFrame": 642,
        "endFrame": 647
      },
      {
        "word": "भर",
        "startFrame": 647,
        "endFrame": 650
      },
      {
        "word": "देती",
        "startFrame": 650,
        "endFrame": 658
      },
      {
        "word": "है,",
        "startFrame": 658,
        "endFrame": 663
      }
    ]
  },
  {
    "id": 23,
    "text": "और उभरे तले वाली",
    "startSec": 22.41,
    "endSec": 23.3,
    "startFrame": 672,
    "endFrame": 699,
    "words": [
      {
        "word": "और",
        "startFrame": 672,
        "endFrame": 675
      },
      {
        "word": "उभरे",
        "startFrame": 678,
        "endFrame": 688
      },
      {
        "word": "तले",
        "startFrame": 688,
        "endFrame": 693
      },
      {
        "word": "वाली",
        "startFrame": 693,
        "endFrame": 699
      }
    ]
  },
  {
    "id": 24,
    "text": "कटोरी भरी दिखती है",
    "startSec": 23.3,
    "endSec": 24.29,
    "startFrame": 699,
    "endFrame": 729,
    "words": [
      {
        "word": "कटोरी",
        "startFrame": 699,
        "endFrame": 710
      },
      {
        "word": "भरी",
        "startFrame": 710,
        "endFrame": 713
      },
      {
        "word": "दिखती",
        "startFrame": 713,
        "endFrame": 722
      },
      {
        "word": "है,",
        "startFrame": 722,
        "endFrame": 729
      }
    ]
  },
  {
    "id": 25,
    "text": "पर उसमें 25%",
    "startSec": 24.47,
    "endSec": 25.61,
    "startFrame": 734,
    "endFrame": 768,
    "words": [
      {
        "word": "पर",
        "startFrame": 734,
        "endFrame": 739
      },
      {
        "word": "उसमें",
        "startFrame": 739,
        "endFrame": 746
      },
      {
        "word": "25",
        "startFrame": 748,
        "endFrame": 760
      },
      {
        "word": "परसेंट",
        "startFrame": 760,
        "endFrame": 768
      }
    ]
  },
  {
    "id": 26,
    "text": "कम ग्रेवी आती है!",
    "startSec": 25.71,
    "endSec": 26.49,
    "startFrame": 771,
    "endFrame": 795,
    "words": [
      {
        "word": "कम",
        "startFrame": 771,
        "endFrame": 777
      },
      {
        "word": "ग्रेवी",
        "startFrame": 777,
        "endFrame": 783
      },
      {
        "word": "आती",
        "startFrame": 783,
        "endFrame": 790
      },
      {
        "word": "है।",
        "startFrame": 790,
        "endFrame": 795
      }
    ]
  },
  {
    "id": 27,
    "text": "तीसरा, तीखे रस्से",
    "startSec": 27.12,
    "endSec": 28.27,
    "startFrame": 814,
    "endFrame": 848,
    "words": [
      {
        "word": "तीसरा,",
        "startFrame": 814,
        "endFrame": 821
      },
      {
        "word": "तीखे",
        "startFrame": 834,
        "endFrame": 842
      },
      {
        "word": "रस्से",
        "startFrame": 842,
        "endFrame": 848
      }
    ]
  },
  {
    "id": 28,
    "text": "के बाद आप",
    "startSec": 28.27,
    "endSec": 28.94,
    "startFrame": 848,
    "endFrame": 868,
    "words": [
      {
        "word": "के",
        "startFrame": 848,
        "endFrame": 853
      },
      {
        "word": "बाद",
        "startFrame": 853,
        "endFrame": 862
      },
      {
        "word": "आप",
        "startFrame": 866,
        "endFrame": 868
      }
    ]
  },
  {
    "id": 29,
    "text": "₹25 की ठंडी",
    "startSec": 28.98,
    "endSec": 29.9,
    "startFrame": 869,
    "endFrame": 897,
    "words": [
      {
        "word": "25",
        "startFrame": 869,
        "endFrame": 876
      },
      {
        "word": "रुपये",
        "startFrame": 876,
        "endFrame": 886
      },
      {
        "word": "की",
        "startFrame": 887,
        "endFrame": 890
      },
      {
        "word": "ठंडी",
        "startFrame": 890,
        "endFrame": 897
      }
    ]
  },
  {
    "id": 30,
    "text": "छाछ या सोलकढ़ी",
    "startSec": 29.9,
    "endSec": 30.63,
    "startFrame": 897,
    "endFrame": 919,
    "words": [
      {
        "word": "छाछ",
        "startFrame": 897,
        "endFrame": 905
      },
      {
        "word": "या",
        "startFrame": 905,
        "endFrame": 910
      },
      {
        "word": "सोलकढ़ी",
        "startFrame": 910,
        "endFrame": 919
      }
    ]
  },
  {
    "id": 31,
    "text": "लेते हो,",
    "startSec": 30.63,
    "endSec": 31.1,
    "startFrame": 919,
    "endFrame": 933,
    "words": [
      {
        "word": "लेते",
        "startFrame": 919,
        "endFrame": 929
      },
      {
        "word": "हो,",
        "startFrame": 929,
        "endFrame": 933
      }
    ]
  },
  {
    "id": 32,
    "text": "जिसकी लागत सिर्फ",
    "startSec": 31.39,
    "endSec": 32.23,
    "startFrame": 942,
    "endFrame": 967,
    "words": [
      {
        "word": "जिसकी",
        "startFrame": 942,
        "endFrame": 954
      },
      {
        "word": "लागत",
        "startFrame": 954,
        "endFrame": 958
      },
      {
        "word": "सिर्फ",
        "startFrame": 958,
        "endFrame": 967
      }
    ]
  },
  {
    "id": 33,
    "text": "₹6 है,",
    "startSec": 32.38,
    "endSec": 32.95,
    "startFrame": 971,
    "endFrame": 989,
    "words": [
      {
        "word": "6",
        "startFrame": 971,
        "endFrame": 976
      },
      {
        "word": "रुपये",
        "startFrame": 976,
        "endFrame": 982
      },
      {
        "word": "है,",
        "startFrame": 982,
        "endFrame": 989
      }
    ]
  },
  {
    "id": 34,
    "text": "सीधा ₹19",
    "startSec": 33.21,
    "endSec": 34.25,
    "startFrame": 996,
    "endFrame": 1028,
    "words": [
      {
        "word": "सीधा",
        "startFrame": 996,
        "endFrame": 1010
      },
      {
        "word": "19",
        "startFrame": 1012,
        "endFrame": 1018
      },
      {
        "word": "रुपये",
        "startFrame": 1018,
        "endFrame": 1028
      }
    ]
  },
  {
    "id": 35,
    "text": "शुद्ध मुनाफा!",
    "startSec": 34.29,
    "endSec": 35.07,
    "startFrame": 1029,
    "endFrame": 1052,
    "words": [
      {
        "word": "शुद्ध",
        "startFrame": 1029,
        "endFrame": 1036
      },
      {
        "word": "मुनाफा।",
        "startFrame": 1036,
        "endFrame": 1052
      }
    ]
  },
  {
    "id": 36,
    "text": "सारे खर्चे काटकर भी",
    "startSec": 35.54,
    "endSec": 36.42,
    "startFrame": 1066,
    "endFrame": 1093,
    "words": [
      {
        "word": "सारे",
        "startFrame": 1066,
        "endFrame": 1075
      },
      {
        "word": "खर्चे",
        "startFrame": 1075,
        "endFrame": 1078
      },
      {
        "word": "काटकर",
        "startFrame": 1078,
        "endFrame": 1087
      },
      {
        "word": "भी",
        "startFrame": 1087,
        "endFrame": 1093
      }
    ]
  },
  {
    "id": 37,
    "text": "हर ग्राहक से",
    "startSec": 36.46,
    "endSec": 37.34,
    "startFrame": 1094,
    "endFrame": 1120,
    "words": [
      {
        "word": "हर",
        "startFrame": 1094,
        "endFrame": 1102
      },
      {
        "word": "ग्राहक",
        "startFrame": 1102,
        "endFrame": 1115
      },
      {
        "word": "से",
        "startFrame": 1115,
        "endFrame": 1120
      }
    ]
  },
  {
    "id": 38,
    "text": "₹80 तक बचते हैं,",
    "startSec": 37.42,
    "endSec": 38.28,
    "startFrame": 1123,
    "endFrame": 1148,
    "words": [
      {
        "word": "80",
        "startFrame": 1123,
        "endFrame": 1128
      },
      {
        "word": "रुपये",
        "startFrame": 1128,
        "endFrame": 1133
      },
      {
        "word": "तक",
        "startFrame": 1134,
        "endFrame": 1137
      },
      {
        "word": "बचते",
        "startFrame": 1137,
        "endFrame": 1145
      },
      {
        "word": "हैं,",
        "startFrame": 1145,
        "endFrame": 1148
      }
    ]
  },
  {
    "id": 39,
    "text": "वरना खुद सोचिए...",
    "startSec": 38.62,
    "endSec": 39.26,
    "startFrame": 1159,
    "endFrame": 1178,
    "words": [
      {
        "word": "वरना",
        "startFrame": 1159,
        "endFrame": 1166
      },
      {
        "word": "खुद",
        "startFrame": 1166,
        "endFrame": 1169
      },
      {
        "word": "सोचिए",
        "startFrame": 1169,
        "endFrame": 1178
      }
    ]
  }
];
