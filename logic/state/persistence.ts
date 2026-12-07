import { cards } from "../../data/study-data";
import { progressKey } from "../../data/card-keys";
import type {
  LearningPhase,
  LearningSnapshot,
  LegacySessionSnapshot,
} from "./types";
import type { ProgressEntry, ProgressMap, StudyCard } from "../../data/domain";
import { readStorage, writeStorage } from "./storage";

export type BatchSize = 5 | 10 | 15 | 20;

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
export function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
export function readProgressEntry(value: unknown): ProgressEntry | null {
  if (!isRecord(value)) return null;
  const known = typeof value.known === "boolean" ? value.known : undefined;
  return {
    ...(known === undefined ? {} : { known }),
    learned:
      typeof value.learned === "boolean" ? value.learned : Boolean(known),
    streak: Math.max(0, finiteNumber(value.streak)),
    at: finiteNumber(value.at),
    due: finiteNumber(value.due),
  };
}
function isLearningPhase(value: unknown): value is LearningPhase {
  return (
    value === "empty" ||
    value === "study" ||
    value === "exercise" ||
    value === "complete"
  );
}
export function isBatchSize(value: number): value is BatchSize {
  return value === 5 || value === 10 || value === 15 || value === 20;
}

export function readSession(): LegacySessionSnapshot | null {
  try {
    const saved: unknown = JSON.parse(readStorage("kotoba-session-v1", "null"));
    if (!isRecord(saved)) return null;
    return {
      deck: Array.isArray(saved.deck)
        ? saved.deck.filter((key): key is string => typeof key === "string")
        : undefined,
      idx: Number.isInteger(saved.idx) ? Number(saved.idx) : undefined,
      category: typeof saved.category === "string" ? saved.category : undefined,
      show: typeof saved.show === "boolean" ? saved.show : undefined,
      draft: typeof saved.draft === "string" ? saved.draft : undefined,
      submitted:
        typeof saved.submitted === "boolean" ? saved.submitted : undefined,
      updatedAt: Number.isFinite(saved.updatedAt)
        ? Number(saved.updatedAt)
        : undefined,
      completed:
        typeof saved.completed === "boolean" ? saved.completed : undefined,
    };
  } catch {
    return null;
  }
}

export function readLearning(): LearningSnapshot | null {
  try {
    const saved: unknown = JSON.parse(
      readStorage("kotoba-learning-v1", "null"),
    );
    if (
      !isRecord(saved) ||
      !Array.isArray(saved.deck) ||
      !isLearningPhase(saved.phase)
    )
      return null;
    const batchSize = Number(saved.batchSize);
    return {
      deck: saved.deck.filter((key): key is string => typeof key === "string"),
      phase: saved.phase,
      studyIndex: Number.isInteger(saved.studyIndex)
        ? Math.max(0, Number(saved.studyIndex))
        : 0,
      exerciseIndex: Number.isInteger(saved.exerciseIndex)
        ? Math.max(0, Number(saved.exerciseIndex))
        : 0,
      exerciseStep: Number.isInteger(saved.exerciseStep)
        ? Math.max(0, Number(saved.exerciseStep))
        : 0,
      sessionTotal: Number.isInteger(saved.sessionTotal)
        ? Math.max(0, Number(saved.sessionTotal))
        : 0,
      batchSize: isBatchSize(batchSize) ? batchSize : 10,
      updatedAt: Number.isFinite(saved.updatedAt)
        ? Number(saved.updatedAt)
        : undefined,
    };
  } catch {
    return null;
  }
}

export function readProgress(): ProgressMap {
  try {
    const current: unknown = JSON.parse(
      readStorage("kotoba-progress-v2", "null"),
    );
    if (isRecord(current))
      return Object.fromEntries(
        Object.entries(current).flatMap(([key, value]) => {
          const entry = readProgressEntry(value);
          return entry ? [[key, entry]] : [];
        }),
      );
  } catch {}
  let legacy: Record<string, unknown> = {};
  try {
    const saved: unknown = JSON.parse(readStorage("kotoba-progress", "{}"));
    if (isRecord(saved)) legacy = saved;
  } catch {}
  const migrated: ProgressMap = {};
  const claimed = new Set<string>();
  for (const card of cards as readonly StudyCard[]) {
    const saved = legacy[card.jp];
    if (saved && !claimed.has(card.jp)) {
      const entry =
        typeof saved === "boolean"
          ? { known: saved, learned: saved }
          : readProgressEntry(saved);
      if (entry) migrated[progressKey(card)] = entry;
      claimed.add(card.jp);
    }
  }
  writeStorage("kotoba-progress-v2", JSON.stringify(migrated));
  return migrated;
}
