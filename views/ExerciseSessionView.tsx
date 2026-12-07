import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Check, ChevronLeft, X } from "lucide-react";
import type { CardType, StudyCard } from "../data/domain";
import { progressKey } from "../data/card-keys";
import type { ExerciseChoice } from "../logic/answers";
import AnswerInput from "../components/AnswerInput";

interface Props {
  current: StudyCard | null;
  categoryTitle: Record<CardType, string>;
  exerciseStep: number;
  sessionTotal: number;
  draft: string;
  onDraftChange(value: string): void;
  onSubmit(): void;
  submitted: boolean;
  choices: ExerciseChoice[];
  answerCorrect: boolean;
  showAnswer: boolean;
  onShowAnswer(): void;
  onRate(remembered: boolean): void;
  onBack(): void;
  onStudy(): void;
}

export default function ExerciseSessionView({
  current,
  categoryTitle,
  exerciseStep,
  sessionTotal,
  draft,
  onDraftChange,
  onSubmit,
  submitted,
  choices,
  answerCorrect,
  showAnswer,
  onShowAnswer,
  onRate,
  onBack,
  onStudy,
}: Props) {
  return (
    <div className="exercise exercise-session">
      <button className="back" onClick={onBack}>
        <ChevronLeft size={17} /> Esci dalla sessione
      </button>
      <div className="exercise-head">
        <span>
          {current
            ? `DOMANDA ${String(exerciseStep + 1).padStart(2, "0")} / ${String(sessionTotal).padStart(2, "0")} · ${categoryTitle[current.type] || current.type}`
            : "Sessione completata"}
        </span>
        <span className="progress">
          <i
            style={{
              width: sessionTotal
                ? `${(Math.min(exerciseStep + 1, sessionTotal) / sessionTotal) * 100}%`
                : "0%",
            }}
          />
        </span>
      </div>
      <div className="card exercise-card">
        <AnimatePresence mode="wait" initial={false}>
          {current ? (
            <m.div
              key={progressKey(current)}
              className="study-card-content"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <div className="exercise-prompt-label">
                <span lang="it">IN GIAPPONESE</span>
                <span className="exercise-step">
                  {exerciseStep + 1}
                  <i>/</i>
                  {sessionTotal}
                </span>
              </div>
              <h2>{current.it}</h2>
              <p className="exercise-instruction">
                Scegli una risposta o passa alla scrittura.
              </p>
              <AnswerInput
                value={draft}
                onChange={onDraftChange}
                onSubmit={onSubmit}
                disabled={submitted}
                choices={choices}
                correct={answerCorrect}
              />
              <AnimatePresence initial={false}>
                {submitted && (
                  <m.div
                    className={`answer-feedback ${answerCorrect ? "is-correct" : "is-incorrect"}`}
                    role="status"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.16 }}
                  >
                    {answerCorrect
                      ? "Esatto."
                      : "La risposta corretta è qui sotto."}
                  </m.div>
                )}
              </AnimatePresence>
              <AnimatePresence initial={false}>
                {showAnswer && (
                  <m.div
                    className="answer"
                    initial={{ opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <b lang="ja">{current.jp}</b>
                    {current.reading && (
                      <span lang="ja">{current.reading}</span>
                    )}
                    <small>
                      Risposta attesa · {current.source.replaceAll("_", " ")}
                    </small>
                  </m.div>
                )}
              </AnimatePresence>
              {!showAnswer && (
                <button className="exercise-skip" onClick={onShowAnswer}>
                  Non la ricordo ancora
                </button>
              )}
              {showAnswer && (
                <m.div
                  className="rating"
                  initial={{ opacity: 0, y: 7 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: 0.04 }}
                >
                  <m.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onRate(false)}
                  >
                    <X /> Da ripassare
                  </m.button>
                  <m.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onRate(true)}
                  >
                    <Check />{" "}
                    {submitted && !answerCorrect
                      ? "Imparata comunque"
                      : "Imparata"}
                  </m.button>
                </m.div>
              )}
            </m.div>
          ) : (
            <m.div
              key="complete"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <h2>Sessione completata</h2>
              <button className="primary" onClick={onStudy}>
                Torna a Studio
              </button>
            </m.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
