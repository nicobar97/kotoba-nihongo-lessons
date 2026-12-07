import type { StudyCard } from "./domain";

const cardKeys = new WeakMap<StudyCard, string>();
const duplicateCounts = new Map<string, number>();

export function registerCardKeys(cards: readonly StudyCard[]): void {
  for (const card of cards) {
    const base = `${card.type}|${card.source}|${card.jp}`;
    const ordinal = duplicateCounts.get(base) ?? 0;
    duplicateCounts.set(base, ordinal + 1);
    cardKeys.set(card, `${base}|${ordinal}`);
  }
}

export function progressKey(card: StudyCard): string {
  const key = cardKeys.get(card);
  if (!key) throw new Error("Study card key was not registered.");
  return key;
}
