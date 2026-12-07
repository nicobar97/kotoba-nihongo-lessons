import type { NavigateFunction } from "react-router-dom";
import type {
  StudyCard,
  ProgressMap,
  LearningCardMeta,
} from "../../data/domain";
import { cards } from "../../data/study-data";
import { progressKey } from "../../data/card-keys";
import { buildExerciseChoices, normalizeAnswer } from "../answers";
import { writeStorage } from "./storage";
import type { useLearningState } from "./useLearningState";

type LearningState = ReturnType<typeof useLearningState>;

interface Options {
  state: LearningState;
  navigate: NavigateFunction;
  getLearningMeta(card: StudyCard): LearningCardMeta;
}

export function useLearningActions({
  state,
  navigate,
  getLearningMeta,
}: Options) {
  const {
    Phase,
    batchSize,
    reviewIdx,
    ReviewIdx,
    reviewDeck,
    ReviewDeck,
    idx,
    I,
    A,
    draft,
    D,
    Sub,
    progress,
    P,
    sessionDeck,
    Deck,
    exerciseStep,
    ExerciseStep,
    SessionTotal,
  } = state;
  const current = idx < sessionDeck.length ? (sessionDeck[idx] ?? null) : null;
  const unlearnedCards = cards.filter(
    (card) =>
      !(
        progress[progressKey(card)]?.learned ??
        progress[progressKey(card)]?.known
      ),
  );
  const answerCorrect =
    !!current &&
    (normalizeAnswer(draft) === normalizeAnswer(current.jp) ||
      (!!current.reading &&
        normalizeAnswer(draft) === normalizeAnswer(current.reading)));
  const exerciseChoices = buildExerciseChoices(current, cards, idx);

  function beginBatch(): void {
    const variety = new Map(
      unlearnedCards.map((card) => [card, Math.random()]),
    );
    const difficultyRank = { Facile: 0, Intermedio: 1, Difficile: 2 } as const;
    const pool = [...unlearnedCards].sort(
      (a, b) =>
        getLearningMeta(a).lesson - getLearningMeta(b).lesson ||
        difficultyRank[getLearningMeta(a).difficulty] -
          difficultyRank[getLearningMeta(b).difficulty] ||
        variety.get(a)! - variety.get(b)!,
    );
    const seen = new Set<string>();
    const uniquePool = pool.filter((card) => {
      const key = [
        normalizeAnswer(card.jp),
        normalizeAnswer(card.it),
        normalizeAnswer(card.reading || ""),
      ].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const next = uniquePool.slice(0, batchSize);
    ReviewDeck(next);
    Deck(next);
    ReviewIdx(0);
    I(0);
    ExerciseStep(0);
    SessionTotal(next.length);
    A(false);
    D("");
    Sub(false);
    Phase(next.length ? "study" : "complete");
    navigate(next.length ? "/study/session" : "/study");
  }

  function finishStudy(): void {
    Phase("exercise");
    I(0);
    ExerciseStep(0);
    SessionTotal(reviewDeck.length);
    A(false);
    D("");
    Sub(false);
    navigate("/exercise/session");
  }

  function advanceStudy(): void {
    if (reviewIdx + 1 >= reviewDeck.length) {
      finishStudy();
      return;
    }
    ReviewIdx(reviewIdx + 1);
  }

  function rate(remembered: boolean): void {
    if (!current) return;
    ExerciseStep(exerciseStep + 1);
    const key = progressKey(current);
    const prior = progress[key] || {};
    const streak = remembered ? (prior.streak || 0) + 1 : 0;
    const days = remembered ? Math.min(30, Math.max(1, streak * streak)) : 0;
    const next: ProgressMap = {
      ...progress,
      [key]: {
        ...prior,
        known: remembered,
        learned: remembered,
        streak,
        at: Date.now(),
        due: Date.now() + days * 86400000,
      },
    };
    const remaining = remembered
      ? sessionDeck.filter((card) => progressKey(card) !== key)
      : sessionDeck;
    const nextIndex = remembered ? idx : idx + 1;
    P(next);
    writeStorage("kotoba-progress-v2", JSON.stringify(next));
    D("");
    Sub(false);
    A(false);
    if (!remaining.length) {
      Deck([]);
      ReviewDeck([]);
      I(0);
      ReviewIdx(0);
      Phase("complete");
      navigate("/study");
      return;
    }
    Deck(remaining);
    ReviewDeck(remaining);
    if (nextIndex >= remaining.length) {
      I(0);
      ReviewIdx(0);
      Phase("study");
      navigate("/study/session");
      return;
    }
    I(nextIndex);
  }

  function submitAnswer(): void {
    Sub(true);
    A(true);
  }

  return {
    current,
    unlearnedCards,
    answerCorrect,
    exerciseChoices,
    beginBatch,
    finishStudy,
    advanceStudy,
    rate,
    submitAnswer,
  };
}
