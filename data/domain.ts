export const cardTypes = [
  "grammatica",
  "vocabolario",
  "kanji",
  "verbi",
] as const;
export type CardType = (typeof cardTypes)[number];

export interface StudyCard {
  jp: string;
  reading: string;
  it: string;
  type: CardType;
  source: string;
}

export interface Lesson {
  n: number;
  title: string;
  topics: string;
}

export type Difficulty = "Facile" | "Intermedio" | "Difficile";
export type ScriptLoad = "kana" | "katakana" | "kanji";

export interface LearningStage {
  id: number;
  title: string;
  range: string;
  start: number;
  end: number;
}

export interface LearningCardMeta {
  lesson: number;
  stage: LearningStage;
  difficulty: Difficulty;
  scriptLoad: ScriptLoad;
}

export interface ProgressEntry {
  known?: boolean;
  learned?: boolean;
  streak?: number;
  at?: number;
  due?: number;
}

export type ProgressMap = Record<string, ProgressEntry>;
