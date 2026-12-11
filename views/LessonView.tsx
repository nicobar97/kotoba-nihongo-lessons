import type { ReactNode } from "react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import * as m from "motion/react-m";
import type { Lesson } from "../data/domain";

interface Props {
  lesson: Lesson;
  index: number;
  lessons: readonly Lesson[];
  headings: readonly string[];
  content: ReactNode[];
  hideTranslations: boolean;
  onToggleTranslations(): void;
  onBack(): void;
  onOpen(lesson: Lesson): void;
}

export default function LessonView({
  lesson,
  index,
  lessons,
  headings,
  content,
  hideTranslations,
  onToggleTranslations,
  onBack,
  onOpen,
}: Props) {
  return (
    <div className="lesson-detail">
      <button className="back" onClick={onBack}>
        <ChevronLeft size={17} /> Torna alle lezioni
      </button>
      <div className="lesson-tools">
        <span>
          APPUNTO {index + 1} / {lessons.length}
        </span>
      </div>
      <m.div
        className="lesson-paper"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        <div className="lesson-paper-header">
          <span className="eyebrow">
            APPUNTI ORIGINALI · LEZIONE {String(lesson.n).padStart(2, "0")}
          </span>
          <button
            className="outline"
            aria-pressed={hideTranslations}
            onClick={onToggleTranslations}
          >
            {hideTranslations ? "Mostra le traduzioni" : "Nascondi le traduzioni"}
          </button>
        </div>
        <h1>{lesson.title}</h1>
        <p className="lesson-topics">{lesson.topics}</p>
        {headings.length > 1 && (
          <nav className="lesson-toc" aria-label="Indice della lezione">
            <span>IN QUESTA LEZIONE</span>
            {headings.map((title, i) => (
              <button
                key={i}
                onClick={() =>
                  document
                    .getElementById(
                      `lesson-${lesson.n}-${i}-${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`,
                    )
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                {title}
              </button>
            ))}
          </nav>
        )}
        <div className="note-content">
          {content.length
            ? content
            : "Questa lezione non è presente negli appunti."}
        </div>
        <div className="lesson-pagination">
          <button
            className="outline"
            disabled={!lessons[index - 1]}
            onClick={() => lessons[index - 1] && onOpen(lessons[index - 1]!)}
          >
            <ChevronLeft size={16} />{" "}
            {lessons[index - 1]?.title || "Prima lezione"}
          </button>
          <button
            className="primary"
            disabled={!lessons[index + 1]}
            onClick={() => lessons[index + 1] && onOpen(lessons[index + 1]!)}
          >
            {lessons[index + 1]?.title || "Fine appunti"}{" "}
            <ArrowRight size={16} />
          </button>
        </div>
      </m.div>
    </div>
  );
}
