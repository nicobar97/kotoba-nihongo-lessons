import type { ReactNode } from "react";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Database,
  Palette as PaletteIcon,
} from "lucide-react";
import type { Palette, ThemeName } from "../themes/types";
import type { SettingsPage } from "./types";

interface Props {
  page: SettingsPage;
  theme: ThemeName;
  palette: string;
  palettes: readonly Palette[];
  practiceControl: ReactNode;
  onNavigate(path: string): void;
  onTheme(theme: ThemeName): void;
  onPalette(palette: string): void;
}

export default function SettingsView({
  page,
  theme,
  palette,
  palettes,
  practiceControl,
  onNavigate,
  onTheme,
  onPalette,
}: Props) {
  return (
    <section className="settings-page">
      <div className="library-hero settings-hero">
        <span className="eyebrow">PREFERENZE</span>
        <h1>
          {page === "themes"
            ? "Tema e colori"
            : page === "about"
              ? "Il progetto"
              : "Impostazioni"}
        </h1>
      </div>
      {page === "menu" ? (
        <>
          <section className="settings-section settings-general">
            <h2>Pratica</h2>
            {practiceControl}
            <button
              className="settings-menu-item settings-data-link"
              onClick={() => onNavigate("/settings/data")}
            >
              <span className="settings-menu-icon">
                <Database size={20} />
              </span>
              <span className="settings-menu-copy">
                <b>Esporta / importa dati</b>
                <small>Esporta o importa i dati di Kotoba.</small>
              </span>
              <ArrowRight size={17} />
            </button>
          </section>
          <section className="settings-section settings-preference">
            <h2>Aspetto</h2>
            <button
              className="settings-menu-item"
              onClick={() => onNavigate("/settings/themes")}
            >
              <span className="settings-menu-icon">
                <PaletteIcon size={20} />
              </span>
              <span className="settings-menu-copy">
                <b>Tema e colori</b>
                <small>Modalità chiara, scura e palette giapponesi</small>
              </span>
              <span className="settings-menu-current">
                <span>
                  <i style={{ background: "var(--accent)" }} />
                  <i style={{ background: "var(--accent-pink)" }} />
                </span>
                <small>
                  {{ light: "Chiaro", dark: "Scuro", dim: "Dim" }[theme]} ·{" "}
                  {palettes.find((item) => item.id === palette)?.name ||
                    "Giappone classico"}
                </small>
              </span>
              <ArrowRight size={17} />
            </button>
            <button
              className="settings-menu-item settings-data-link"
              onClick={() => onNavigate("/settings/about")}
            >
              <span className="settings-menu-icon">
                <BookOpen size={20} />
              </span>
              <span className="settings-menu-copy">
                <b>Il progetto</b>
                <small>Perché ho creato Kotoba.</small>
              </span>
              <ArrowRight size={17} />
            </button>
          </section>
        </>
      ) : page === "about" ? (
        <>
          <button className="back" onClick={() => onNavigate("/settings")}>
            <ChevronLeft size={17} /> Torna alle impostazioni
          </button>
          <section className="settings-section project-about">
            <h2>Da dove nasce Kotoba</h2>
            <p>
              Studio giapponese con lezioni su Preply e aggiorno i miei appunti
              dopo ogni lezione. Ho creato Kotoba per ritrovare più facilmente
              parole e grammatica e ripassarle tra una lezione e l’altra.
            </p>
            <p>
              Mi appassionano il Giappone e il software: questo sito mette
              insieme le due cose. È pensato per me e per chi vuole iniziare a
              studiare le basi del giapponese.
            </p>
            <h2>Come si usa</h2>
            <p>
              In <b>Studio</b> crei un gruppo di schede e le leggi in ordine di
              lezione. In <b>Esercitati</b> provi a ricordare le risposte
              scegliendole o scrivendole. Il gruppo attivo e i progressi restano
              salvati nel browser.
            </p>
          </section>
        </>
      ) : (
        <>
          <button className="back" onClick={() => onNavigate("/settings")}>
            <ChevronLeft size={17} /> Torna alle impostazioni
          </button>
          <div className="settings-section">
            <h2>Aspetto</h2>
            <p>Scegli la luminosità dell’interfaccia.</p>
            <div className="appearance-options">
              {(
                [
                  ["light", "Chiaro", "☀"],
                  ["dark", "Scuro", "◐"],
                  ["dim", "Dim", "●"],
                ] as const
              ).map(([id, name, icon]) => (
                <button
                  key={id}
                  className={`appearance-card ${theme === id ? "selected" : ""}`}
                  aria-pressed={theme === id}
                  onClick={() => onTheme(id)}
                >
                  <span className={`appearance-preview ${id}`}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <b>
                    {icon} {name}
                  </b>
                </button>
              ))}
            </div>
          </div>
          <div className="settings-section palette-section">
            <h2>Palette giapponesi</h2>
            <p>Scegli una palette di colori.</p>
            <div className="palette-grid">
              {palettes.map((item) => (
                <button
                  key={item.id}
                  className={`palette-card ${palette === item.id ? "selected" : ""}`}
                  aria-pressed={palette === item.id}
                  onClick={() => onPalette(item.id)}
                >
                  <span className="palette-swatches">
                    {item.colors.map((color, i) => (
                      <i key={i} style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  <b>
                    {item.name}
                    <small>{item.jp}</small>
                  </b>
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
