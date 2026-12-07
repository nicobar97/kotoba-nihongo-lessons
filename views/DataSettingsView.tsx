import { ChevronLeft, Copy, Database, RotateCcw } from "lucide-react";

interface Props {
  exportText: string;
  importText: string;
  notice: string;
  resetArmed: boolean;
  onBack(): void;
  onExport(): void;
  onCopy(): void;
  onImportText(value: string): void;
  onImport(): void;
  onArmReset(armed: boolean): void;
  onReset(): void;
}

export default function DataSettingsView({
  exportText,
  importText,
  notice,
  resetArmed,
  onBack,
  onExport,
  onCopy,
  onImportText,
  onImport,
  onArmReset,
  onReset,
}: Props) {
  return (
    <section className="settings-page">
      <div className="library-hero settings-hero">
        <span className="eyebrow">DATI</span>
        <h1>Esporta / importa dati</h1>
        <p>Trasferisci progressi e gruppo con un codice Base64.</p>
      </div>
      <button className="back" onClick={onBack}>
        <ChevronLeft size={17} /> Torna alle impostazioni
      </button>
      <section className="settings-section">
        <h2>Esporta la sessione</h2>
        <p>
          Include progressi, gruppo attivo e dimensione pratica. Il codice non è
          cifrato.
        </p>
        <button className="primary" onClick={onExport}>
          <Database size={16} /> Esporta sessione
        </button>
        {exportText && (
          <div className="data-code-field">
            <label htmlFor="export-code">Codice Base64</label>
            <textarea
              id="export-code"
              aria-label="Codice esportato"
              readOnly
              value={exportText}
              rows={5}
            />
            <button className="outline" onClick={onCopy}>
              <Copy size={15} /> Copia codice
            </button>
          </div>
        )}
      </section>
      <section className="settings-section">
        <h2>Importa la sessione</h2>
        <p>Incolla il codice esportato da Kotoba.</p>
        <label className="data-code-field">
          <span>Codice Base64</span>
          <textarea
            aria-label="Codice da importare"
            value={importText}
            onChange={(event) => onImportText(event.target.value)}
            rows={5}
            maxLength={2000000}
            placeholder="Incolla qui il codice"
          />
        </label>
        <button
          className="primary"
          disabled={!importText.trim()}
          onClick={onImport}
        >
          <Database size={16} /> Importa sessione
        </button>
        {notice && (
          <p className="data-notice" role="status" aria-live="polite">
            {notice}
          </p>
        )}
      </section>
      <section className="settings-section reset-section">
        <h2>Resetta il percorso</h2>
        <p>
          Cancella i progressi e il gruppo attivo su questo dispositivo. Tema,
          palette e numero di elementi per gruppo restano invariati.
        </p>
        {resetArmed ? (
          <div className="reset-confirm" role="alert">
            <span>Vuoi cancellare i progressi e ricominciare?</span>
            <button className="outline" onClick={() => onArmReset(false)}>
              Annulla
            </button>
            <button className="danger-button" onClick={onReset}>
              <RotateCcw size={15} /> Conferma reset
            </button>
          </div>
        ) : (
          <button className="danger-button" onClick={() => onArmReset(true)}>
            <RotateCcw size={15} /> Resetta il percorso
          </button>
        )}
      </section>
    </section>
  );
}
