export type TransitionType = "fade" | "slide" | "none";
export type BRollType = "image" | "video" | "gradient";
export type SceneMode = "default" | "statCounter" | "splitCompare" | "timeline" | "stampSlam";

export interface ThemeConfig {
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  cardBackground?: string;
  fontFamily?: string;
  [key: string]: unknown;
}

export interface AudioConfig {
  voiceoverSrc: string;
  bgmSrc?: string;
  bgmVolume?: number;
  [key: string]: unknown;
}

export interface CaptionsConfig {
  enabled: boolean;
  highlightColor: string;
  textColor: string;
  backgroundColor: string;
  fontSize?: number;
  position?: "bottom" | "center" | "top";
  safeZoneBottom?: number;
  maxWidth?: number;
  [key: string]: unknown;
}

export interface CaptionWord {
  text: string;
  startMs: number;
  endMs: number;
  [key: string]: unknown;
}

export interface StatConfig {
  value: number | string;
  prefix?: string;
  suffix?: string;
  label: string;
  [key: string]: unknown;
}

export interface CompareCard {
  title: string;
  subtitle?: string;
  icon?: string;
  accent?: string;
  badge?: string;
  [key: string]: unknown;
}

export interface CompareConfig {
  left: CompareCard;
  right: CompareCard;
  [key: string]: unknown;
}

export interface TimelineStep {
  label: string;
  done?: boolean;
  active?: boolean;
  [key: string]: unknown;
}

export interface SceneItem {
  id: string;
  title: string;
  durationInSeconds: number;
  broll?: string;
  brollType?: BRollType;
  icon?: string;
  transition?: TransitionType;
  text?: string;
  subtitle?: string;
  bullets?: string[];
  captions?: CaptionWord[];
  mode?: SceneMode;
  stat?: StatConfig;
  compare?: CompareConfig;
  timelineSteps?: TimelineStep[];
  stampText?: string;
  [key: string]: unknown;
}

export interface VideoProjectConfig {
  title: string;
  topic?: string;
  fps: number;
  theme: ThemeConfig;
  audio: AudioConfig;
  captions: CaptionsConfig;
  scenes: SceneItem[];
  seamlessLoop?: boolean;
  safeZoneShorts?: boolean;
  [key: string]: unknown;
}
