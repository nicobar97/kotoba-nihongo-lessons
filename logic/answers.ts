export interface ExerciseChoice {
  text: string;
  correct: boolean;
}

export function normalizeAnswer(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s、。,.!?！？・]/g, "");
}

import type { StudyCard } from "../data/domain";

export function buildExerciseChoices(
  current: StudyCard | null,
  cards: readonly StudyCard[],
  index: number,
): ExerciseChoice[] {
  if (!current) return [];
  const answer = normalizeAnswer(current.jp);
  const options: ExerciseChoice[] = [{ text: current.jp, correct: true }];
  const seen = new Set([answer]);
  for (let offset = 1; offset < cards.length && options.length < 4; offset++) {
    const card = cards[(cards.indexOf(current) + offset) % cards.length]!;
    const key = normalizeAnswer(card.jp);
    if (card.type === current.type && key.length > 1 && !seen.has(key)) {
      seen.add(key);
      options.push({ text: card.jp, correct: false });
    }
  }
  const correctOption = options.shift()!;
  options.splice(index % 4, 0, correctOption);
  return options;
}
