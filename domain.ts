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
export type LearningPhase = "empty" | "study" | "exercise" | "complete";
export type SectionName =
  "Home" | "Studia" | "Esercitati" | "Argomenti" | "Lezioni" | "Impostazioni";
export type SettingsPage = "menu" | "themes" | "data" | "about";
export type ThemeName = "light" | "dark" | "dim";

export interface LearningSnapshot {
  deck: string[];
  phase: LearningPhase;
  studyIndex: number;
  exerciseIndex: number;
  exerciseStep: number;
  sessionTotal: number;
  batchSize: number;
  updatedAt?: number;
}

export interface LegacySessionSnapshot {
  deck?: string[];
  idx?: number;
  category?: string;
  show?: boolean;
  draft?: string;
  submitted?: boolean;
  updatedAt?: number;
  completed?: boolean;
}

export interface ExerciseChoice {
  text: string;
  correct: boolean;
}

export interface SessionExport {
  format: "kotoba-session";
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}
