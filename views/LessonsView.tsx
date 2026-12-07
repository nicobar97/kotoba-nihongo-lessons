import { ArrowRight, Search } from "lucide-react";
import { motion as m } from "motion/react";
import type { Lesson } from "../data/domain";

interface Props {
  lessons: readonly Lesson[];
  visibleLessons: readonly Lesson[];
  query: string;
  onQuery(value: string): void;
  onOpen(lesson: Lesson): void;
}
const listMotion = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.045, delayChildren: 0.025 },
  },
};
const itemMotion = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.2, ease: "easeOut" as const },
  },
};

export default function LessonsView({
  lessons,
  visibleLessons,
  query,
  onQuery,
  onOpen,
}: Props) {
  return (
    <>
      <section className="library-hero">
        <h1>Appunti delle lezioni</h1>
        <p>Cerca per numero di lezione o argomento.</p>
        <div className="search lesson-search">
          <Search size={16} />
          <input
            aria-label="Cerca negli appunti delle lezioni"
            placeholder="Cerca una lezione o un argomento…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
          {query && (
            <button
              className="search-clear"
              aria-label="Cancella ricerca"
              onClick={() => onQuery("")}
            >
              ×
            </button>
          )}
        </div>
        <div className="lesson-result-count" aria-live="polite">
          {query
            ? `${visibleLessons.length} di ${lessons.length} lezioni`
            : `${lessons.length} lezioni`}
        </div>
      </section>
      {visibleLessons.length ? (
        <m.div
          className="lesson-list"
          variants={listMotion}
          initial="hidden"
          animate="show"
        >
          {visibleLessons.map((lesson) => (
            <m.button
              key={lesson.n}
              variants={itemMotion}
              whileTap={{ scale: 0.99 }}
              className="lesson-list-card"
              onClick={() => onOpen(lesson)}
            >
              <span className="lesson-number">
                {String(lesson.n).padStart(2, "0")}
              </span>
              <span className="lesson-list-copy">
                <b>{lesson.title}</b>
                <small>{lesson.topics}</small>
              </span>
              <ArrowRight size={17} />
            </m.button>
          ))}
        </m.div>
      ) : (
        <m.div
          className="empty-search"
          role="status"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Search size={20} />
          <b>Nessun risultato</b>
          <button className="outline" onClick={() => onQuery("")}>
            Mostra tutte le lezioni
          </button>
        </m.div>
      )}
    </>
  );
}
