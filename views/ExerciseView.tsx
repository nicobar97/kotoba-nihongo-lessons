import type { ReactNode } from "react";
import { ArrowRight, BookOpen, Play } from "lucide-react";
import { motion as m } from "motion/react";
import type { LearningPhase } from "../logic/state/types";

interface Props {
  toolbar: ReactNode;
  phase: LearningPhase;
  deckSize: number;
  unlearnedCount: number;
  onContinueExercise(): void;
  onContinueStudy(): void;
  onGoStudy(): void;
}
export default function ExerciseView({
  toolbar,
  phase,
  deckSize,
  unlearnedCount,
  onContinueExercise,
  onContinueStudy,
  onGoStudy,
}: Props) {
  return (
    <>
      <div className="journey-toolbar">{toolbar}</div>
      <m.section
        className="journey-welcome exercise-welcome"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1>
          {phase === "exercise" && deckSize
            ? "Ripassa le schede del gruppo."
            : phase === "study" && deckSize
              ? "Finisci lo studio per iniziare."
              : unlearnedCount
                ? "Non hai ancora un gruppo pronto."
                : "Hai imparato tutte le schede."}
        </h1>
        <p>
          {phase === "exercise" && deckSize
            ? "Rispondi scegliendo una frase o scrivendola in giapponese."
            : phase === "study" && deckSize
              ? "Completa lo studio del gruppo per iniziare l’esercitazione."
              : unlearnedCount
                ? "Crea un gruppo in Studio prima di esercitarti."
                : "Non ci sono schede da esercitare."}
        </p>
        {phase === "exercise" && deckSize ? (
          <button className="primary" onClick={onContinueExercise}>
            <Play size={16} /> Continua l’esercitazione <ArrowRight size={16} />
          </button>
        ) : phase === "study" && deckSize ? (
          <button className="primary" onClick={onContinueStudy}>
            <BookOpen size={16} /> Vai a Studio <ArrowRight size={16} />
          </button>
        ) : unlearnedCount > 0 ? (
          <button className="primary" onClick={onGoStudy}>
            <BookOpen size={16} /> Vai a Studio <ArrowRight size={16} />
          </button>
        ) : null}
      </m.section>
    </>
  );
}
