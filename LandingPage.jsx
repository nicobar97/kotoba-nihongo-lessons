import { useState } from 'react';
import { ArrowDown, ArrowRight, BookOpen, Check, Code2, PenLine } from 'lucide-react';
import { Link } from 'react-router-dom';

const demoCards = [
  { italian: 'Buongiorno', japanese: 'おはようございます', options: ['こんばんは', 'おはようございます', 'こんにちは'] },
  { italian: 'Grazie', japanese: 'ありがとう', options: ['すみません', 'ありがとう', 'おはよう'] },
  { italian: 'Acqua', japanese: '水', options: ['水', '本', '人'] },
];

function LivePreview() {
  const [mode, setMode] = useState('study');
  const [cardIndex, setCardIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const card = demoCards[cardIndex];

  function nextCard() {
    setCardIndex((current) => (current + 1) % demoCards.length);
    setAnswer('');
  }

  return <section className="landing-demo" aria-label="Anteprima interattiva di Kotoba">
    <div className="landing-demo-top"><span className="landing-demo-mark">言</span><span><b>Kotoba</b><small>{mode === 'study' ? 'Studio' : 'Esercitati'}</small></span><i>ANTEPRIMA</i></div>
    <div className="landing-demo-tabs" role="tablist" aria-label="Modalità di anteprima">
      <button role="tab" aria-selected={mode === 'study'} className={mode === 'study' ? 'active' : ''} onClick={() => { setMode('study'); setAnswer(''); }}><BookOpen size={15}/> Studia</button>
      <button role="tab" aria-selected={mode === 'exercise'} className={mode === 'exercise' ? 'active' : ''} onClick={() => { setMode('exercise'); setAnswer(''); }}><PenLine size={15}/> Esercitati</button>
    </div>
    {mode === 'study' ? <div className="landing-demo-content">
      <span className="landing-demo-eyebrow">ITALIANO</span>
      <h3>{card.ital}</h3>
      <div className="landing-demo-answer"><span>GIAPPONESE</span><b lang="ja">{card.japanese}</b></div>
      <button className="landing-demo-next" onClick={nextCard}>Altra scheda <ArrowRight size={15}/></button>
    </div> : <div className="landing-demo-content">
      <span className="landing-demo-eyebrow">COME SI DICE?</span>
      <h3>{card.ital}</h3>
      <div className="landing-demo-options">{card.options.map((option) => {
        const selected = answer === option;
        const correct = option === card.japanese;
        return <button key={option} lang="ja" className={selected ? (correct ? 'selected correct' : 'selected wrong') : ''} onClick={() => setAnswer(option)} aria-pressed={selected}>
          <span>{option}</span>{selected&&correct&&<Check size={16}/>}
        </button>;
      })}</div>
      <div className="landing-demo-result" aria-live="polite">{answer ? answer === card.japanese ? 'Giusto.' : `La risposta è ${card.japanese}.` : 'Scegli una risposta.'}</div>
      {answer&&<button className="landing-demo-next" onClick={nextCard}>Prova un’altra scheda <ArrowRight size={15}/></button>}
    </div>}
    <p className="landing-demo-caption">Prova le due modalità: i pulsanti funzionano.</p>
  </section>;
}

export default function LandingPage({ theme, palette }) {
  return <div className="app portfolio-shell" data-theme={theme} data-palette={palette}>
    <header className="portfolio-nav">
      <a className="portfolio-brand" href="#inizio" aria-label="Kotoba, inizio pagina"><span>言</span><b>Kotoba</b></a>
      <nav aria-label="Navigazione landing">
        <a href="#come-funziona">Come funziona</a>
        <a href="#perche">Perché Kotoba</a>
        <a href="https://github.com/nicobar97/nihongo-lesson-review" target="_blank" rel="noreferrer">GitHub <Code2 size={14}/></a>
        <Link className="landing-nav-cta" to="/study">Apri Kotoba <ArrowRight size={15}/></Link>
      </nav>
    </header>

    <main className="portfolio-main" id="inizio">
      <section className="portfolio-hero">
        <div className="portfolio-hero-copy">
          <span className="portfolio-kicker">UN PROGETTO PERSONALE · GIAPPONESE</span>
          <h1>Ho messo i miei appunti di giapponese in un sito che posso usare ogni settimana.</h1>
          <p>Studio giapponese con lezioni su Preply. Per ripassare tra una lezione e l’altra ho costruito Kotoba: un quaderno digitale con le schede dei miei appunti, aperto a chi vuole partire dalle basi.</p>
          <div className="portfolio-actions">
            <Link className="primary" to="/study"><BookOpen size={16}/> Apri il quaderno <ArrowRight size={16}/></Link>
            <a className="outline" href="https://github.com/nicobar97/nihongo-lesson-review" target="_blank" rel="noreferrer"><Code2 size={15}/> Vedi il codice</a>
          </div>
          <a className="portfolio-scroll" href="#perche">Scopri com’è nato <ArrowDown size={14}/></a>
        </div>
        <LivePreview/>
      </section>

      <section className="portfolio-story" id="perche">
        <div className="portfolio-section-label"><span>01</span> DA DOVE PARTE</div>
        <div className="portfolio-story-copy">
          <h2>Le lezioni sono il punto di partenza. Il sito è il modo in cui le ripasso.</h2>
          <div>
            <p>Dopo le lezioni su Preply aggiornavo i miei appunti. Volevo poter riprendere le parole e la grammatica senza cercare ogni volta nei file, così ho trasformato quelle note in una piccola web app.</p>
            <p>Mi piace il Giappone e mi piace costruire software. Kotoba tiene insieme le due cose: è nato per me, ma può essere utile anche a chi sta imparando le prime basi.</p>
          </div>
        </div>
      </section>

      <section className="portfolio-how" id="come-funziona">
        <div className="portfolio-section-label"><span>02</span> COME FUNZIONA</div>
        <div className="portfolio-how-heading"><h2>Prima studi. Poi provi a ricordare.</h2><p>Un gruppo piccolo, sempre con le schede che hai appena visto.</p></div>
        <div className="portfolio-steps">
          <article className="portfolio-step">
            <span className="portfolio-step-number">01</span><BookOpen size={19}/>
            <h3>Studia</h3>
            <p>Rivedi le schede in italiano e giapponese. Il gruppo segue l’ordine delle lezioni; puoi scegliere se lavorare con 5, 10, 15 o 20 schede.</p>
          </article>
          <article className="portfolio-step">
            <span className="portfolio-step-number">02</span><PenLine size={19}/>
            <h3>Esercitati</h3>
            <p>Prova a ricordare la risposta scegliendola tra le opzioni, scrivendola o dettandola. Segna come imparate le schede che sai; le altre restano da ripassare.</p>
          </article>
        </div>
        <p className="portfolio-note">Progressi e gruppo attivo restano salvati nel browser. Kotoba accompagna le lezioni, non le sostituisce.</p>
      </section>

      <section className="portfolio-repo">
        <div><span className="portfolio-kicker">CODICE SORGENTE</span><h2>Vuoi vedere come l’ho costruito?</h2><p>Il progetto è su GitHub: appunti, schede e codice sono consultabili nel repository.</p></div>
        <a className="primary" href="https://github.com/nicobar97/nihongo-lesson-review" target="_blank" rel="noreferrer"><Code2 size={16}/> Apri il repository <ArrowRight size={16}/></a>
      </section>

      <footer className="portfolio-footer"><a className="portfolio-brand" href="#inizio"><span>言</span><b>Kotoba</b></a><span>Un progetto personale di Nicolò Bartelucci</span><Link to="/study">Entra nel quaderno <ArrowRight size={14}/></Link></footer>
    </main>
  </div>;
}
