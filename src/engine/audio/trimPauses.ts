/**
 * Automated Voiceover Dead-Air & Pause Compression Math for Remotion (`<= 0.10s` cap).
 *
 * Cuts slow conversational silences > 0.10s (e.g. before "पर रुकिए", "ताकि", "लेकिन")
 * while keeping short natural micro-breaths (0.07s–0.08s) and optional dramatic loop connectors.
 */

export const MAX_VOICE_PAUSE_SEC = 0.1;
export const DEFAULT_TARGET_PAUSE_SEC = 0.08;

export interface RawSilenceRange {
  startSec: number;
  endSec: number;
}

export interface TightVoiceSegment {
  index: number;
  rawStartSec: number;
  rawEndSec: number;
  timelineStartSec: number;
  timelineEndSec: number;
  playbackRate: number;
  volume?: number;
  pauseBeforeSec?: number;
}

export interface BuildTightSegmentsOptions {
  /** Raw voiceover file duration in seconds */
  totalDurationSec: number;
  /** Detected silence spans from ffmpeg silencedetect */
  silences: RawSilenceRange[];
  /** Trim any pause strictly longer than this threshold (default 0.10s) */
  maxPauseSec?: number;
  /** Cap trimmed pauses to this clean breath length (default 0.08s) */
  targetPauseSec?: number;
  /** Speech playback speed multiplier (default 1.0 when pre-sped or 1.2) */
  playbackRate?: number;
  /** Small safety padding added around active speech bursts (default 0.015s) */
  speechPadSec?: number;
}

/**
 * Splits a raw voiceover + silencedetect intervals into tight sequential speech segments
 * where NO internal gap exceeds `maxPauseSec` (0.10s default).
 */
export const buildTightVoiceSegments = ({
  totalDurationSec,
  silences,
  maxPauseSec = MAX_VOICE_PAUSE_SEC,
  targetPauseSec = DEFAULT_TARGET_PAUSE_SEC,
  playbackRate = 1.0,
  speechPadSec = 0.015,
}: BuildTightSegmentsOptions): TightVoiceSegment[] => {
  const safeRate = Math.max(0.5, playbackRate);
  const clampedTarget = Math.min(maxPauseSec, Math.max(0, targetPauseSec));

  // Filter strictly internal pauses exceeding maxPauseSec (and handle leading dead air)
  const trimSilences = [...silences]
    .filter((s) => s.endSec - s.startSec > maxPauseSec)
    .sort((a, b) => a.startSec - b.startSec);

  const rawWindows: Array<{ start: number; end: number; pauseBefore: number }> = [];
  let cursor = 0;

  for (const sil of trimSilences) {
    const burstEnd = Math.min(totalDurationSec, sil.startSec + speechPadSec);
    if (burstEnd - cursor > 0.04) {
      rawWindows.push({
        start: Math.max(0, cursor - (cursor > 0 ? speechPadSec : 0)),
        end: burstEnd,
        pauseBefore: rawWindows.length === 0 ? Math.min(cursor, 0.04) : clampedTarget,
      });
    }
    cursor = Math.max(cursor, sil.endSec);
  }

  if (totalDurationSec - cursor > 0.04) {
    // Only keep up to maxPauseSec after final spoken tail unless padded separately
    rawWindows.push({
      start: Math.max(0, cursor - (cursor > 0 ? speechPadSec : 0)),
      end: totalDurationSec,
      pauseBefore: rawWindows.length === 0 ? 0 : clampedTarget,
    });
  }

  if (rawWindows.length === 0) {
    return [
      {
        index: 0,
        rawStartSec: 0,
        rawEndSec: totalDurationSec,
        timelineStartSec: 0,
        timelineEndSec: totalDurationSec / safeRate,
        playbackRate: safeRate,
        pauseBeforeSec: 0,
      },
    ];
  }

  const segments: TightVoiceSegment[] = [];
  let tCursor = 0;
  rawWindows.forEach((win, idx) => {
    tCursor += idx === 0 ? win.pauseBefore : win.pauseBefore;
    const rawLen = Math.max(0.03, win.end - win.start);
    const tlLen = rawLen / safeRate;
    segments.push({
      index: idx,
      rawStartSec: Number(win.start.toFixed(4)),
      rawEndSec: Number(win.end.toFixed(4)),
      timelineStartSec: Number(tCursor.toFixed(4)),
      timelineEndSec: Number((tCursor + tlLen).toFixed(4)),
      playbackRate: safeRate,
      pauseBeforeSec: Number(win.pauseBefore.toFixed(4)),
    });
    tCursor += tlLen;
  });

  return segments;
};

/**
 * Maps a raw timestamp from the original voiceover into the pause-trimmed timeline (seconds).
 */
export const mapRawSecToTightTimelineSec = (
  rawSec: number,
  segments: TightVoiceSegment[]
): number => {
  if (segments.length === 0) return rawSec;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (rawSec <= seg.rawStartSec) {
      return seg.timelineStartSec;
    }
    if (rawSec <= seg.rawEndSec) {
      const frac =
        (rawSec - seg.rawStartSec) / Math.max(0.001, seg.rawEndSec - seg.rawStartSec);
      return seg.timelineStartSec + frac * (seg.timelineEndSec - seg.timelineStartSec);
    }
    const next = segments[i + 1];
    if (next && rawSec < next.rawStartSec) {
      return next.timelineStartSec;
    }
  }

  return segments[segments.length - 1].timelineEndSec;
};

/**
 * Maps a raw voiceover timestamp directly into composition frame index after pause trimming.
 */
export const rawSecToTightFrame = (
  rawSec: number,
  segments: TightVoiceSegment[],
  fps = 60
): number => Math.round(mapRawSecToTightTimelineSec(rawSec, segments) * fps);

/**
 * Computes total trimmed voiceover duration in frames (including optional ending safety pad).
 */
export const getTightVoiceTotalFrames = (
  segments: TightVoiceSegment[],
  fps = 60,
  safetyPadSec = 0.09
): number => {
  if (segments.length === 0) return 0;
  const lastEnd = segments[segments.length - 1].timelineEndSec;
  return Math.ceil((lastEnd + Math.max(0, safetyPadSec)) * fps);
};
