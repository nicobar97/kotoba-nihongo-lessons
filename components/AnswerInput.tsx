import { useEffect, useRef, useState } from "react";
import { Check, Keyboard, Mic, MicOff, Send } from "lucide-react";
import type { FormEvent } from "react";
import type { ExerciseChoice } from "../logic/answers";

interface SpeechAlternative {
  transcript: string;
}
interface SpeechResult {
  isFinal: boolean;
  0: SpeechAlternative;
}
interface SpeechResultEvent extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechResult>;
}
interface SpeechErrorEvent extends Event {
  error: string;
}
interface JapaneseSpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type JapaneseSpeechRecognitionConstructor = new () => JapaneseSpeechRecognition;

const kanaRows = [
  "あいうえお",
  "かきくけこ",
  "さしすせそ",
  "たちつてと",
  "なにぬねの",
  "はひふへほ",
  "まみむめも",
  "やゆよ",
  "らりるれろ",
  "わをん",
];

interface AnswerInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  choices?: ExerciseChoice[];
  correct?: boolean;
}

export default function AnswerInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  choices = [],
  correct = false,
}: AnswerInputProps) {
  const [mode, setMode] = useState<"choose" | "write">("choose");
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const recognitionRef = useRef<JapaneseSpeechRecognition | null>(null);
  const baseValue = useRef(value);
  const speechWindow =
    typeof window === "undefined"
      ? undefined
      : (window as Window & {
          SpeechRecognition?: JapaneseSpeechRecognitionConstructor;
          webkitSpeechRecognition?: JapaneseSpeechRecognitionConstructor;
        });
  const SpeechRecognition =
    speechWindow?.SpeechRecognition || speechWindow?.webkitSpeechRecognition;
  useEffect(
    () => () => {
      try {
        recognitionRef.current?.abort();
      } catch {}
    },
    [],
  );

  function startVoice(): void {
    if (!SpeechRecognition) {
      setMessage("Dettatura non disponibile. Usa la tastiera kana.");
      return;
    }
    setMessage("");
    try {
      const recognition = new SpeechRecognition();
      recognition.lang = "ja-JP";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognitionRef.current = recognition;
      baseValue.current = value;
      let finalText = "";
      recognition.onstart = () => setListening(true);
      recognition.onresult = (event) => {
        let interim = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const text = event.results[i]?.[0]?.transcript || "";
          if (event.results[i]?.isFinal) finalText += text;
          else interim += text;
        }
        onChange(
          [baseValue.current, finalText, interim]
            .filter(Boolean)
            .join(" ")
            .trim(),
        );
      };
      recognition.onerror = (event) => {
        setListening(false);
        setMessage(
          event.error === "not-allowed" || event.error === "service-not-allowed"
            ? "Microfono bloccato. Consenti l’accesso o usa la tastiera kana."
            : "Dettatura interrotta. Riprova o usa la tastiera.",
        );
      };
      recognition.onend = () => {
        setListening(false);
        recognitionRef.current = null;
      };
      recognition.start();
    } catch {
      setListening(false);
      setMessage("Microfono non disponibile. Usa la tastiera kana.");
    }
  }
  function addKana(kana: string): void {
    onChange(value + kana);
    setMessage("");
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!disabled && value.trim()) onSubmit();
  }

  return (
    <section className="answer-workspace" aria-label="Area di risposta">
      <div
        className="answer-mode-switch"
        role="tablist"
        aria-label="Metodo di risposta"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "choose"}
          className={mode === "choose" ? "active" : ""}
          onClick={() => setMode("choose")}
        >
          <Check size={15} /> Scegli una risposta
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "write"}
          className={mode === "write" ? "active" : ""}
          onClick={() => setMode("write")}
        >
          <Keyboard size={15} /> Scrivi in giapponese
        </button>
      </div>
      {mode === "choose" ? (
        <div
          className="answer-choices"
          role="group"
          aria-label="Risposte possibili"
        >
          {choices.map((choice, index) => (
            <button
              type="button"
              key={`${choice.text}-${index}`}
              data-correct={choice.correct ? "true" : "false"}
              disabled={disabled}
              onClick={() => {
                onChange(choice.text);
                onSubmit();
              }}
              className={
                "answer-choice" +
                (disabled && choice.correct ? " is-correct" : "") +
                (disabled && value === choice.text && !correct
                  ? " is-wrong"
                  : "")
              }
            >
              <span className="choice-letter">
                {String.fromCharCode(65 + index)}
              </span>
              <span lang="ja">{choice.text}</span>
              {disabled && value === choice.text && (
                <span className="choice-result">{correct ? "✓" : "×"}</span>
              )}
            </button>
          ))}
        </div>
      ) : (
        <>
          <form className="answer-input" onSubmit={submit}>
            <label className="answer-input-label" htmlFor="japanese-answer">
              <Keyboard size={15} /> Componi la risposta
            </label>
            <div className="answer-input-row">
              <input
                id="japanese-answer"
                value={value}
                onChange={(e) => {
                  onChange(e.target.value);
                  setMessage("");
                }}
                placeholder="Tocca i kana qui sotto…"
                lang="ja"
                autoComplete="off"
                disabled={disabled}
              />
              <button
                type="button"
                className={"voice-button " + (listening ? "is-listening" : "")}
                onClick={
                  listening ? () => recognitionRef.current?.stop() : startVoice
                }
                disabled={disabled}
                aria-label={listening ? "Ferma dettatura" : "Detta la risposta"}
                title={
                  SpeechRecognition
                    ? "Dettatura giapponese"
                    : "Dettatura non disponibile"
                }
              >
                {listening ? <MicOff size={17} /> : <Mic size={17} />}
                <span>{listening ? "Ferma" : "Voce"}</span>
              </button>
              <button
                type="submit"
                className="answer-submit"
                disabled={disabled || !value.trim()}
              >
                <Send size={16} />
                <span>Controlla</span>
              </button>
            </div>
            <div className="kana-keyboard" aria-label="Tastiera hiragana">
              {kanaRows.map((row, index) => (
                <div className="kana-row" key={index}>
                  {[...row].map((kana) => (
                    <button
                      type="button"
                      key={kana}
                      lang="ja"
                      disabled={disabled}
                      onClick={() => addKana(kana)}
                    >
                      {kana}
                    </button>
                  ))}
                </div>
              ))}
              <div className="kana-row kana-tools">
                <button type="button" onClick={() => addKana(" ")}>
                  Spazio
                </button>
                <button
                  type="button"
                  onClick={() => onChange(value.slice(0, -1))}
                >
                  ⌫
                </button>
                <button type="button" onClick={() => onChange("")}>
                  Cancella
                </button>
              </div>
            </div>
            <div className="answer-input-hint" aria-live="polite">
              {message ||
                "Usa i kana qui sotto o digita con la tastiera giapponese del dispositivo."}
            </div>
          </form>
        </>
      )}
    </section>
  );
}
