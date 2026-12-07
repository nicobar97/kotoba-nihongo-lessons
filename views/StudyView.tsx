import type { ReactNode } from "react";
import { ArrowRight, BookOpen, PenLine, Shuffle } from "lucide-react";
import { motion as m } from "motion/react";
import type {
  LearningCardMeta,
  LearningStage,
  StudyCard,
  CardType,
} from "../data/domain";
import { progressKey } from "../data/card-keys";
import type { LearningPhase } from "../logic/state/types";

interface Props {
  toolbar: ReactNode;
  phase: LearningPhase;
  deck: readonly StudyCard[];
  unlearnedCount: number;
  nextStage: LearningStage;
  categoryTitle: Record<CardType, string>;
  getLearningMeta(card: StudyCard): LearningCardMeta;
  onBeginBatch(): void;
  onStartStudy(): void;
  onStartExercise(): void;
}

export default function StudyView({
  toolbar,
  phase,
  deck,
  unlearnedCount,
  nextStage,
  categoryTitle,
  getLearningMeta,
  onBeginBatch,
  onStartStudy,
  onStartExercise,
}: Props) {
  return (
    <>
      <div className="journey-toolbar">{toolbar}</div>
      {deck.length ? (
        <m.section
          className="journey-welcome"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="eyebrow">
            <BookOpen size={14} />{" "}
            {phase === "exercise"
              ? "GRUPPO PRONTO PER L’ESERCITAZIONE"
              : "STUDIO"}
          </span>
          <h1>
            {phase === "exercise"
              ? "Ora prova a ricordare."
              : "Il prossimo gruppo."}
          </h1>
          <p>
            {phase === "exercise"
              ? "Segna come imparate le schede che ricordi. Le altre restano nel gruppo."
              : "Segna come imparate le schede che ricordi; le altre restano nel gruppo."}
          </p>
          <div className="journey-actions">
            {phase === "exercise" ? (
              <button className="primary" onClick={onStartExercise}>
                <PenLine size={16} /> Inizia l’esercitazione{" "}
                <ArrowRight size={16} />
              </button>
            ) : (
              <button className="primary" onClick={onStartStudy}>
                <BookOpen size={16} /> Continua lo studio{" "}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
          <div className="journey-list">
            {deck.map((card, index) => (
              <div className="journey-item" key={progressKey(card)}>
                <span className="journey-item-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="journey-item-copy">
                  <small>
                    {categoryTitle[card.type] || card.type} · Lezione{" "}
                    {getLearningMeta(card).lesson} ·{" "}
                    {getLearningMeta(card).difficulty}
                  </small>
                  <b lang="ja">{card.jp}</b>
                  {card.reading && <span lang="ja">{card.reading}</span>}
                </span>
                <span className="journey-item-translation">{card.it}</span>
              </div>
            ))}
          </div>
        </m.section>
      ) : (
        <m.section
          className="journey-welcome study-home"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="study-home-copy">
            <span className="eyebrow">
              FASE {nextStage.id}/6 · {nextStage.title.toUpperCase()}
            </span>
            <h1>
              {unlearnedCount === 0
                ? "Hai imparato tutte le schede."
                : phase === "complete"
                  ? "Hai finito il gruppo."
                  : "Crea un gruppo di schede."}
            </h1>
            <p>
              {unlearnedCount === 0
                ? "Non ci sono altre schede da studiare."
                : phase === "complete"
                  ? "Puoi creare un nuovo gruppo di schede."
                  : "Le schede seguono l’ordine delle lezioni. Quelle già imparate non vengono riproposte."}
            </p>
            {unlearnedCount > 0 && (
              <button className="primary" onClick={onBeginBatch}>
                <Shuffle size={16} />
                {phase === "complete" ? "Nuovo gruppo" : "Crea gruppo"}
                <ArrowRight size={16} />
              </button>
            )}
          </div>
        </m.section>
      )}
    </>
  );
}
