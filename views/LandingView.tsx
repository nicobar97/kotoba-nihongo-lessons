import { useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  PenLine,
} from "lucide-react";
import { Link } from "react-router-dom";

interface DemoCard {
  italian: string;
  japanese: string;
  options: string[];
}

const demoCards: DemoCard[] = [
  {
    italian: "Buongiorno",
    japanese: "おはようございます",
    options: ["こんばんは", "おはようございます", "こんにちは", "ありがとう"],
  },
  {
    italian: "Grazie",
    japanese: "ありがとう",
    options: ["すみません", "ありがとう", "おはよう", "ください"],
  },
  { italian: "Acqua", japanese: "水", options: ["水", "本", "人", "山"] },
];

function StudyPreview() {
  const [cardIndex, setCardIndex] = useState(0);
  const card = demoCards[cardIndex]!;
  return (
    <section className="landing-demo" aria-label="Anteprima di Studio">
      <div className="landing-demo-top">
        <span className="landing-demo-mark">
          <BookOpen size={17} />
        </span>
        <span>
          <b>Kotoba</b>
          <small>Studio</small>
        </span>
        <i>01 · STUDIO</i>
      </div>
      <div className="landing-demo-content">
        <span className="landing-demo-eyebrow">ITALIANO</span>
        <p className="landing-demo-question" lang="it">
          {card.italian}
        </p>
        <div className="landing-demo-answer">
          <span>GIAPPONESE</span>
          <b lang="ja">{card.japanese}</b>
        </div>
        <button
          className="landing-demo-next"
          onClick={() =>
            setCardIndex((current) => (current + 1) % demoCards.length)
          }
        >
          Altra scheda <ArrowRight size={15} />
        </button>
      </div>
    </section>
  );
}

function ExercisePreview() {
  const [cardIndex, setCardIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const card = demoCards[cardIndex]!;
  function nextCard() {
    setCardIndex((current) => (current + 1) % demoCards.length);
    setAnswer("");
  }
  return (
    <section className="landing-demo" aria-label="Anteprima di Esercitati">
      <div className="landing-demo-top">
        <span className="landing-demo-mark">
          <PenLine size={17} />
        </span>
        <span>
          <b>Kotoba</b>
          <small>Esercitati</small>
        </span>
        <i>02 · ESERCIZIO</i>
      </div>
      <div className="landing-demo-content">
        <span className="landing-demo-eyebrow">
          COME SI DICE IN GIAPPONESE?
        </span>
        <p className="landing-demo-question" lang="it">
          {card.italian}
        </p>
        <div className="landing-demo-options">
          {card.options.map((option) => {
            const selected = answer === option;
            const correct = option === card.japanese;
            return (
              <button
                key={option}
                lang="ja"
                className={
                  selected
                    ? correct
                      ? "selected correct"
                      : "selected wrong"
                    : ""
                }
                onClick={() => setAnswer(option)}
                aria-pressed={selected}
              >
                <span>{option}</span>
                {selected && correct && <Check size={16} />}
              </button>
            );
          })}
        </div>
        <div className="landing-demo-result" aria-live="polite">
          {answer
            ? answer === card.japanese
              ? "Giusto."
              : `La risposta è ${card.japanese}.`
            : "Scegli una risposta."}
        </div>
        {answer && (
          <button className="landing-demo-next" onClick={nextCard}>
            Prova un’altra scheda <ArrowRight size={15} />
          </button>
        )}
      </div>
    </section>
  );
}

interface LandingViewProps {
  theme: string;
  palette: string;
}

export default function LandingView({ theme, palette }: LandingViewProps) {
  return (
    <div
      className="app portfolio-shell"
      data-theme={theme}
      data-palette={palette}
    >
      <header className="portfolio-nav">
        <a className="portfolio-brand" href="#inizio" aria-label="Kotoba, home">
          <span>言</span>
          <b>Kotoba</b>
        </a>
        <nav aria-label="Navigazione landing">
          <Link className="landing-home-link" to="/home" aria-current="page">
            Home
          </Link>
          <a className="landing-study-link" href="#studio-preview">
            Studio
          </a>
          <a className="landing-exercise-link" href="#exercise-preview">
            Esercitati
          </a>
          <a href="#come-funziona">Come funziona</a>
          <a
            href="https://github.com/nicobar97/kotoba-nihongo-lessons"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <Code2 size={14} />
          </a>
          <Link className="landing-nav-cta" to="/study">
            Apri <span className="landing-nav-cta-full">Kotoba</span>
            <ArrowRight size={15} />
          </Link>
        </nav>
      </header>

      <main className="portfolio-main" id="inizio">
        <section className="portfolio-hero" id="studio-preview">
          <div className="portfolio-hero-copy">
            <span className="portfolio-kicker">UN QUADERNO DI GIAPPONESE</span>
            <h1>Comincia con こんにちは. Il resto lo trovi nel quaderno.</h1>
            <p>
              Kotoba raccoglie appunti di lezione in schede da leggere e
              ripassare: parole, grammatica e frasi. Provale qui, poi entra nel
              quaderno.
            </p>
            <div className="portfolio-actions">
              <Link className="primary" to="/study">
                <BookOpen size={16} /> Apri il quaderno <ArrowRight size={16} />
              </Link>
              <a
                className="outline"
                href="https://github.com/nicobar97/kotoba-nihongo-lessons"
                target="_blank"
                rel="noreferrer"
              >
                <Code2 size={15} /> Vedi il codice
              </a>
            </div>
            <a className="portfolio-scroll" href="#come-funziona">
              Come funziona <ArrowDown size={14} />
            </a>
          </div>
          <StudyPreview />
        </section>

        <section className="portfolio-exercise-showcase" id="exercise-preview">
          <div className="portfolio-section-label">
            <span>02</span> ESERCITATI
          </div>
          <div className="portfolio-exercise-copy">
            <h2>Una volta chiusa la scheda, prova a ricordare.</h2>
            <p>
              Scegli la risposta corretta. Se non ti viene, apri la scrittura o
              usa i kana sullo schermo.
            </p>
          </div>
          <ExercisePreview />
        </section>

        <section className="portfolio-how" id="come-funziona">
          <div className="portfolio-section-label">
            <span>03</span> COME FUNZIONA
          </div>
          <div className="portfolio-how-heading">
            <h2>Prima studi. Poi provi a ricordare.</h2>
            <p>Un gruppo piccolo, sempre con le schede che hai appena visto.</p>
          </div>
          <div className="portfolio-steps">
            <article className="portfolio-step">
              <span className="portfolio-step-number">01</span>
              <BookOpen size={19} />
              <h3>Studia</h3>
              <p>
                Rivedi le schede in italiano e giapponese. Il gruppo segue
                l’ordine delle lezioni; puoi scegliere se lavorare con 5, 10, 15
                o 20 schede.
              </p>
            </article>
            <article className="portfolio-step">
              <span className="portfolio-step-number">02</span>
              <PenLine size={19} />
              <h3>Esercitati</h3>
              <p>
                Prova a ricordare la risposta scegliendola tra le opzioni,
                scrivendola o dettandola. Segna come imparate le schede che sai;
                le altre restano da ripassare.
              </p>
            </article>
          </div>
          <p className="portfolio-note">
            Progressi e gruppo attivo restano salvati nel browser. Kotoba
            accompagna le lezioni, non le sostituisce.
          </p>
        </section>

        <section className="portfolio-repo">
          <div>
            <span className="portfolio-kicker">CODICE SORGENTE</span>
            <h2>Vuoi vedere il codice?</h2>
            <p>
              Appunti, schede e codice sono disponibili nel repository GitHub.
            </p>
          </div>
          <a
            className="primary"
            href="https://github.com/nicobar97/kotoba-nihongo-lessons"
            target="_blank"
            rel="noreferrer"
          >
            <Code2 size={16} /> Apri il repository <ArrowRight size={16} />
          </a>
        </section>

        <footer className="portfolio-footer">
          <a className="portfolio-brand" href="#inizio">
            <span>言</span>
            <b>Kotoba</b>
          </a>
          <Link to="/study">
            Entra nel quaderno <ArrowRight size={14} />
          </Link>
        </footer>
      </main>
    </div>
  );
}
