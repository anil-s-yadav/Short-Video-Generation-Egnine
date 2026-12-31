import type React from "react";

/**
 * Registry contract for per-video 2.5D Living Diorama scene modules.
 *
 * Each diorama episode creates `src/scenes/<video-name>/registry.ts` exporting
 * a typed `DioramaVideoRegistry` containing ONLY the scenes built so far (so
 * unbuilt future scenes never break `npx tsc --noEmit`), then registers a
 * single entry below under its `<video-name>` key.
 */
export interface DioramaVideoRegistry {
  /** Maps scene IDs (`"00_hook"`, `"01_scene"`, ..., `"99_outro"`) to React components */
  scenes: Record<string, React.ComponentType<any>>;
  /** Optional relative `public/` path to the tightened voiceover (defaults to `<video-name>/voice_tight.wav`) */
  voiceFile?: string;
  /** Optional per-act relative `public/` BGM MP3 paths (Acts 1-3) */
  bgmFiles?: Partial<Record<1 | 2 | 3, string>>;
  /** Optional start offset in seconds per BGM act to skip silent intros */
  bgmOffsetsSec?: Partial<Record<1 | 2 | 3, number>>;
  /** Optional BGM volume override (keep within 0.10-0.13 per Law 9) */
  bgmVolume?: number;
}

import { cookerSafetyPlugRegistry } from "./cooker-safety-plug/registry";
// __AUTO_DIORAMA_IMPORTS__

export const DIORAMA_REGISTRIES: Record<string, DioramaVideoRegistry> = {
  "cooker-safety-plug": cookerSafetyPlugRegistry,
  // __AUTO_DIORAMA_ENTRIES__
};
