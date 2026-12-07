import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { ArrowRight, ChevronLeft, PenLine } from "lucide-react";
import type { CardType, StudyCard } from "../data/domain";
import { progressKey } from "../data/card-keys";
import type { LearningCardMeta } from "../data/domain";

interface Props {
  current: StudyCard | null;
  index: number;
  deck: readonly StudyCard[];
  categoryTitle: Record<CardType, string>;
  getLearningMeta(card: StudyCard): LearningCardMeta;
  onBack(): void;
  onRestart(): void;
  onFinish(): void;
  onPrevious(): void;
  onNext(): void;
}

export default function StudySessionView({
  current,
  index,
  deck,
  categoryTitle,
  getLearningMeta,
  onBack,
  onRestart,
  onFinish,
  onPrevious,
  onNext,
}: Props) {
  return (
    <div className="exercise review-session">
      <button className="back" onClick={onBack}>
        <ChevronLeft size={17} /> Torna a Studio
      </button>
      <div className="exercise-head">
        <span>
          {current
            ? `Gruppo · ${index + 1} di ${deck.length}`
            : "Studio completato"}
        </span>
        <span className="progress">
          <i
            style={{
              width: deck.length
                ? `${(Math.min(index + 1, deck.length) / deck.length) * 100}%`
                : "0%",
            }}
          />
        </span>
      </div>
      <div className="card">
        <AnimatePresence mode="wait" initial={false}>
          {current ? (
            <m.div
              key={progressKey(current)}
              className="review-card-content"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              <div className="card-top">
                <span className="tag">
                  {categoryTitle[current.type] || current.type}
                </span>
                <span>
                  LEZIONE {getLearningMeta(current).lesson} ·{" "}
                  {getLearningMeta(current).difficulty.toUpperCase()}
                </span>
              </div>
              <p className="review-prompt">Italiano</p>
              <h2>{current.it}</h2>
              <div className="review-answer">
                <span className="review-prompt">Giapponese</span>
                <strong lang="ja">{current.jp}</strong>
                {current.reading && <span lang="ja">{current.reading}</span>}
              </div>
            </m.div>
          ) : (
            <m.div
              key="study-complete"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <span className="eyebrow">GRUPPO COMPLETATO</span>
              <h2>Hai studiato tutte le schede.</h2>
              <p>Ora fai l’esercitazione e segna quelle che ricordi.</p>
              <div className="welcome-actions">
                <button className="outline" onClick={onRestart}>
                  <ChevronLeft size={16} /> Rivedi il gruppo
                </button>
                <button className="primary" onClick={onFinish}>
                  <PenLine size={16} /> Vai all’esercitazione
                </button>
              </div>
            </m.div>
          )}
        </AnimatePresence>
      </div>
      {current && (
        <div className="review-controls">
          <button
            className="outline"
            disabled={index === 0}
            onClick={onPrevious}
          >
            <ChevronLeft size={16} /> Indietro
          </button>
          <button className="primary" onClick={onNext}>
            {index === deck.length - 1
              ? "Vai all’esercitazione"
              : "Prossimo elemento"}{" "}
            <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}
