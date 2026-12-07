import { useEffect, useState } from "react";
import type { ProgressMap, StudyCard } from "../../data/domain";
import type { LearningPhase } from "./types";
import type { BatchSize } from "./persistence";
import {
  readLearning,
  readProgress,
  readSession,
  isBatchSize,
} from "./persistence";
import { readStorage, writeStorage } from "./storage";
import { cards } from "../../data/study-data";
import { progressKey } from "../../data/card-keys";

export function useLearningState() {
  const savedJourney = readLearning();
  const legacySession = readSession();
  const savedDeckKeys =
    savedJourney?.deck ||
    (legacySession?.deck?.length && !legacySession.completed
      ? legacySession.deck
      : []);
  const restoredDeck = savedDeckKeys
    .map((key) => cards.find((card) => progressKey(card) === key))
    .filter((card): card is StudyCard => card !== undefined);

  const [phase, Phase] = useState<LearningPhase>(
    () =>
      savedJourney?.phase ||
      (legacySession?.deck?.length && !legacySession.completed
        ? "study"
        : "empty"),
  );
  const [batchSize, BatchSize] = useState<BatchSize>(() => {
    const value = Number(readStorage("kotoba-batch-size", "10"));
    return isBatchSize(value) ? value : 10;
  });
  const [reviewIdx, ReviewIdx] = useState(() => savedJourney?.studyIndex ?? 0);
  const [reviewDeck, ReviewDeck] = useState(restoredDeck);
  const [idx, I] = useState(() => savedJourney?.exerciseIndex ?? 0);
  const [show, A] = useState(() => !!legacySession?.show);
  const [draft, D] = useState(() => legacySession?.draft || "");
  const [submitted, Sub] = useState(() => !!legacySession?.submitted);
  const [progress, P] = useState<ProgressMap>(readProgress);
  const [sessionDeck, Deck] = useState(restoredDeck);
  const [exerciseStep, ExerciseStep] = useState(
    () => savedJourney?.exerciseStep ?? 0,
  );
  const [sessionTotal, SessionTotal] = useState(
    () => savedJourney?.sessionTotal ?? savedDeckKeys.length,
  );

  useEffect(() => {
    const keys = reviewDeck.map(progressKey);
    const saved = {
      deck: keys,
      phase,
      studyIndex: reviewIdx,
      exerciseIndex: idx,
      exerciseStep,
      sessionTotal,
      batchSize,
      updatedAt: Date.now(),
    };
    writeStorage("kotoba-learning-v1", JSON.stringify(saved));
    writeStorage(
      "kotoba-review-v1",
      JSON.stringify({
        deck: keys,
        idx: reviewIdx,
        updatedAt: Date.now(),
        completed: phase === "complete",
      }),
    );
    writeStorage(
      "kotoba-session-v1",
      JSON.stringify({
        deck: keys,
        idx,
        category: "Tutto",
        show,
        draft,
        submitted,
        updatedAt: Date.now(),
        completed: phase === "complete",
      }),
    );
  }, [
    reviewDeck,
    phase,
    reviewIdx,
    idx,
    exerciseStep,
    sessionTotal,
    batchSize,
    show,
    draft,
    submitted,
  ]);

  useEffect(() => {
    writeStorage("kotoba-batch-size", String(batchSize));
  }, [batchSize]);

  return {
    phase,
    Phase,
    batchSize,
    BatchSize,
    reviewIdx,
    ReviewIdx,
    reviewDeck,
    ReviewDeck,
    idx,
    I,
    show,
    A,
    draft,
    D,
    submitted,
    Sub,
    progress,
    P,
    sessionDeck,
    Deck,
    exerciseStep,
    ExerciseStep,
    sessionTotal,
    SessionTotal,
  };
}
