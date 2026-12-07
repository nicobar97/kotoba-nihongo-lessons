import { ArrowRight, ChevronLeft, Search } from "lucide-react";
import { motion as m } from "motion/react";
import type { CardType, StudyCard } from "../data/domain";
import { progressKey } from "../data/card-keys";

export interface TopicSection {
  type: CardType;
  label: string;
  glyph: string;
  count: number;
}
interface Props {
  sections: TopicSection[];
  activeTopic: TopicSection | undefined;
  selectedTopic: string;
  query: string;
  cards: StudyCard[];
  onSelectTopic(value: string): void;
  onQuery(value: string): void;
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

export default function TopicsView({
  sections,
  activeTopic,
  selectedTopic,
  query,
  cards,
  onSelectTopic,
  onQuery,
}: Props) {
  return (
    <>
      <section className="library-hero topic-hero">
        <h1>{activeTopic?.label || "Argomenti"}</h1>
        <p>
          {activeTopic
            ? "Schede di più lezioni."
            : "Grammatica, vocabolario, kanji e verbi."}
        </p>
        {selectedTopic && (
          <>
            <button className="back" onClick={() => onSelectTopic("")}>
              <ChevronLeft size={17} /> Tutti gli argomenti
            </button>
            <div className="search lesson-search">
              <Search size={16} />
              <input
                aria-label="Cerca in questo argomento"
                placeholder="Cerca una parola o una traduzione…"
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
              {query ? `${cards.length} risultati` : `${cards.length} elementi`}
            </div>
          </>
        )}
      </section>
      {!selectedTopic ? (
        <m.div
          className="topic-grid"
          variants={listMotion}
          initial="hidden"
          animate="show"
        >
          {sections.map((item) => (
            <m.button
              key={item.type}
              variants={itemMotion}
              whileTap={{ scale: 0.99 }}
              className="topic-card"
              onClick={() => onSelectTopic(item.type)}
            >
              <span className="topic-glyph" lang="ja">
                {item.glyph}
              </span>
              <span className="topic-card-copy">
                <b>{item.label}</b>
                <small>Schede per argomento</small>
              </span>
              <span className="topic-count">{item.count} elementi</span>
              <ArrowRight size={17} />
            </m.button>
          ))}
        </m.div>
      ) : cards.length ? (
        <m.div
          className="topic-entry-list"
          variants={listMotion}
          initial="hidden"
          animate="show"
        >
          {cards.map((card, index) => (
            <m.article
              key={progressKey(card)}
              variants={itemMotion}
              className="topic-entry"
            >
              <span className="topic-entry-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="topic-entry-copy">
                <b lang="ja">{card.jp}</b>
                {card.reading && <small lang="ja">{card.reading}</small>}
              </span>
              <span className="topic-entry-translation">{card.it}</span>
            </m.article>
          ))}
        </m.div>
      ) : (
        <div className="empty-search" role="status">
          <Search size={20} />
          <b>Nessun risultato</b>
          <button className="outline" onClick={() => onQuery("")}>
            Mostra tutte
          </button>
        </div>
      )}
    </>
  );
}
