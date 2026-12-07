export type LearningPhase = "empty" | "study" | "exercise" | "complete";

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

export interface SessionExport {
  format: "kotoba-session";
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}
