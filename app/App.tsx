import { useEffect, useState } from "react";

import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  PenLine,
  ArrowRight,
  Bookmark,
  Settings,
  Layers,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import LandingView from "../views/LandingView.tsx";
import StudySessionView from "../views/StudySessionView.tsx";
import ExerciseSessionView from "../views/ExerciseSessionView.tsx";
import LessonView from "../views/LessonView.tsx";
import TopicsView from "../views/TopicsView.tsx";
import LessonsView from "../views/LessonsView.tsx";
import StudyView from "../views/StudyView.tsx";
import ExerciseView from "../views/ExerciseView.tsx";
import SettingsView from "../views/SettingsView.tsx";
import DataSettingsView from "../views/DataSettingsView.tsx";
import { palettes } from "../themes/palettes.ts";
import type {
  LearningPhase,
  LearningSnapshot,
  LegacySessionSnapshot,
  SessionExport,
} from "../logic/state/types.ts";
import { resolveRoute } from "./routes.ts";
import type {
  SectionName,
  SettingsPage as SettingsPageName,
} from "./routes.ts";
import { useLearningActions } from "../logic/state/learning-actions.ts";
import { parseLessonMarkdown } from "../logic/lesson-markdown.tsx";
import {
  readLessonScrollPositions,
  readStorage,
  writeStorage,
} from "../logic/state/storage.ts";
import { useTheme } from "../logic/state/useTheme.ts";
import { useLearningState } from "../logic/state/useLearningState.ts";
import {
  isBatchSize,
  isRecord,
  finiteNumber,
  readProgressEntry,
} from "../logic/state/persistence.ts";
import type { BatchSize } from "../logic/state/persistence.ts";
import { progressKey, registerCardKeys } from "../data/card-keys.ts";
import { cards, lessons } from "../data/study-data.ts";
import { getLessonContent, lessonNotes } from "../data/lesson-notes.ts";
import { annotateLearningCards, learningStages } from "../logic/curriculum.ts";
import type {
  CardType,
  LearningCardMeta,
  Lesson,
  ProgressMap,
  StudyCard,
} from "../data/domain.ts";

registerCardKeys(cards);

const learningMeta = annotateLearningCards(cards, lessonNotes);
function getLearningMeta(card: StudyCard): LearningCardMeta {
  return learningMeta.get(card)!;
}
const categoryTitle: Record<CardType, string> = {
  grammatica: "Grammatica",
  vocabolario: "Vocabolario",
  kanji: "Kanji",
  verbi: "Verbi e aggettivi",
};
function App() {
  const location = useLocation(),
    navigate = useNavigate(),
    [searchParams, setSearchParams] = useSearchParams();
  const learningState = useLearningState();
  const {
    phase,
    batchSize,
    BatchSize,
    reviewIdx,
    ReviewIdx,
    reviewDeck,
    show,
    A,
    draft,
    D,
    submitted,
    sessionDeck,
    exerciseStep,
    sessionTotal,
  } = learningState;
  const [section, S] = useState<SectionName>("Studia");
  const [mode, M] = useState(false);
  const [reviewMode, ReviewMode] = useState(false);
  const [lesson, L] = useState<Lesson | null>(null);
  const [settings, SettingsOpen] = useState(false);
  const [settingsPage, SettingsPage] = useState<SettingsPageName>("menu");
  const { theme, setTheme: T, palette, setPalette: Palette } = useTheme();
  const {
    current,
    unlearnedCards,
    answerCorrect,
    exerciseChoices,
    beginBatch,
    finishStudy,
    advanceStudy,
    rate,
    submitAnswer,
  } = useLearningActions({ state: learningState, navigate, getLearningMeta });
  const query = searchParams.get("q") || "",
    selectedTopic = searchParams.get("topic") || "";
  function Q(value: string): void {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("q", value);
    else next.delete("q");
    setSearchParams(next, { replace: true });
  }
  function selectTopic(value: string): void {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("topic", value);
    else next.delete("topic");
    next.delete("q");
    setSearchParams(next);
  }
  const route = location.pathname;
  useEffect(() => {
    const resolved = resolveRoute(
      route,
      phase,
      sessionDeck.length,
      reviewDeck.length,
      lessons,
    );
    if (resolved.kind === "redirect") {
      navigate(resolved.to, { replace: true });
      return;
    }
    if (resolved.kind === "landing") {
      M(false);
      ReviewMode(false);
      S("Home");
      SettingsOpen(false);
      L(null);
      return;
    }
    if (resolved.kind === "study-session") {
      M(false);
      ReviewMode(true);
      S("Studia");
      SettingsOpen(false);
      L(null);
      return;
    }
    if (resolved.kind === "exercise-session") {
      ReviewMode(false);
      M(true);
      S("Esercitati");
      SettingsOpen(false);
      L(null);
      return;
    }
    ReviewMode(false);
    M(false);
    if (resolved.kind === "lesson") {
      S("Lezioni");
      L(resolved.lesson);
      SettingsOpen(false);
      return;
    }
    L(null);
    S(resolved.section);
    const isSettings = resolved.section === "Impostazioni";
    SettingsOpen(isSettings);
    SettingsPage(resolved.settingsPage);
  }, [route, navigate, phase, sessionDeck.length, reviewDeck.length]);
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const rail = document.querySelector(".nav-rail"),
        active = rail?.querySelector('.nav[aria-current="page"]');
      if (!rail || !active || window.matchMedia("(min-width: 701px)").matches)
        return;
      const railBox = rail.getBoundingClientRect(),
        itemBox = active.getBoundingClientRect(),
        inset = 10;
      let left = rail.scrollLeft;
      if (itemBox.left < railBox.left + inset)
        left += itemBox.left - railBox.left - inset;
      else if (itemBox.right > railBox.right - inset)
        left += itemBox.right - railBox.right + inset;
      if (left !== rail.scrollLeft)
        rail.scrollTo({
          left: Math.max(0, left),
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [route]);
  const menu: Array<[SectionName, LucideIcon]> = [
    ["Home", BookOpen],
    ["Studia", BookOpen],
    ["Esercitati", PenLine],
    ["Argomenti", Layers],
    ["Lezioni", Bookmark],
    ["Impostazioni", Settings],
  ];
  const renderNavItem = (
    [n, Icon]: [SectionName, LucideIcon],
    className = "",
  ) => {
    const active =
      n === "Impostazioni"
        ? settings
        : n === "Home"
          ? route === "/" || route === "/home"
          : n === "Argomenti"
            ? section === n
            : n === "Lezioni"
              ? section === n
              : n === "Esercitati"
                ? section === n
                : n === "Studia"
                  ? section === n && !mode && !lesson
                  : false;
    return (
      <button
        key={n}
        className={"nav " + className + " " + (active ? "active" : "")}
        aria-current={active ? "page" : undefined}
        onClick={() => openSection(n)}
      >
        <Icon
          size={18}
          className={n === "Home" ? "nav-home-icon" : undefined}
        />
        {n === "Home" && (
          <span className="nav-kotoba-mark" aria-hidden="true">
            言
          </span>
        )}
        {n}
        {n === "Lezioni" && <span className="count">{lessons.length}</span>}
      </button>
    );
  };
  const batchSizes: BatchSize[] = [5, 10, 15, 20],
    topicSections = [...new Set(cards.map((card) => card.type))].map(
      (type) => ({
        type,
        label:
          categoryTitle[type] || type.charAt(0).toUpperCase() + type.slice(1),
        glyph:
          { grammatica: "文", vocabolario: "語", kanji: "字", verbi: "動" }[
            type
          ] || "学",
        count: cards.filter((card) => card.type === type).length,
      }),
    ),
    visibleTopicCards = cards.filter(
      (card) =>
        card.type === selectedTopic &&
        `${card.jp} ${card.reading || ""} ${card.it} ${card.source}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    ),
    activeTopic = topicSections.find((item) => item.type === selectedTopic),
    nextLearningMeta = unlearnedCards
      .map(getLearningMeta)
      .sort((a, b) => a.lesson - b.lesson)[0],
    nextLearningStage = nextLearningMeta?.stage || learningStages[0]!;
  function openSection(name: SectionName): void {
    M(false);
    ReviewMode(false);
    L(null);
    const path =
      {
        Home: "/home",
        Studia: "/study",
        Esercitati: "/exercise",
        Argomenti: "/topics",
        Lezioni: "/lessons",
        Impostazioni: "/settings",
      }[name] || "/study";
    navigate(path);
  }
  function openLesson(item: Lesson): void {
    navigate(`/lessons/${item.n}`);
  }
  const [hideTranslations, HideTranslations] = useState(
    () => readStorage("kotoba-hide-translations", "false") === "true",
  );
  const [exportText, ExportText] = useState(""),
    [importText, ImportText] = useState(""),
    [dataNotice, DataNotice] = useState(""),
    [resetArmed, ResetArmed] = useState(false);
  const lessonIndex = lesson
    ? lessons.findIndex((item) => item.n === lesson.n)
    : -1;
  const lessonHeadings = lesson
    ? getLessonContent(lesson)
        .split("\n")
        .filter((line) => /^#{2,3}\s+/.test(line))
        .map((line) => line.replace(/^#+\s*/, ""))
    : [];
  const visibleLessons = lessons.filter((l) =>
    `${l.n} ${l.title} ${l.topics}`.toLowerCase().includes(query.toLowerCase()),
  );
  useEffect(() => {
    if (!lesson) {
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const positions = readLessonScrollPositions();
    const key = String(lesson.n);
    const restore = setTimeout(
      () =>
        window.scrollTo({
          top: Number(positions[key]) || 0,
          behavior: "instant",
        }),
      0,
    );
    const save = () => {
      try {
        const current = readLessonScrollPositions();
        current[key] = window.scrollY;
        writeStorage("kotoba-lesson-scroll-v1", JSON.stringify(current));
      } catch {}
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      clearTimeout(restore);
      save();
      window.removeEventListener("scroll", save);
    };
  }, [lesson?.n, route]);
  const screenKey = mode
    ? "exercise"
    : reviewMode
      ? "study-session"
      : lesson
        ? `lesson-${lesson.n}`
        : section;
  const reviewCurrent =
    reviewIdx < reviewDeck.length ? reviewDeck[reviewIdx] : null;
  const batchSelector = settings ? (
    <div className="batch-size-control">
      <span>Elementi per gruppo</span>
      <div role="group" aria-label="Numero di elementi per gruppo">
        {batchSizes.map((size) => (
          <button
            key={size}
            type="button"
            aria-pressed={batchSize === size}
            className={batchSize === size ? "selected" : ""}
            onClick={() => BatchSize(size)}
          >
            {size}
          </button>
        ))}
      </div>
      <small>{reviewDeck.length ? "Si applica al prossimo gruppo." : ""}</small>
    </div>
  ) : null;
  function exportSession(): void {
    const keys = [
      "kotoba-progress-v2",
      "kotoba-learning-v1",
      "kotoba-session-v1",
      "kotoba-batch-size",
    ];
    const data: Record<string, unknown> = {};
    for (const key of keys) {
      try {
        data[key] = JSON.parse(readStorage(key, "null"));
      } catch {
        data[key] = null;
      }
    }
    const payload: SessionExport = {
      format: "kotoba-session",
      version: 1,
      exportedAt: new Date().toISOString(),
      data,
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    let binary = "";
    bytes.forEach((byte) => (binary += String.fromCharCode(byte)));
    ExportText(btoa(binary));
    DataNotice("Codice pronto.");
  }
  async function copyExport(): Promise<void> {
    try {
      await navigator.clipboard.writeText(exportText);
      DataNotice("Codice copiato.");
    } catch {
      DataNotice("Seleziona il codice e copialo manualmente.");
    }
  }
  function importSession(): void {
    try {
      const binary = atob(importText.trim()),
        bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0)),
        payload: unknown = JSON.parse(new TextDecoder().decode(bytes));
      if (
        !isRecord(payload) ||
        payload.format !== "kotoba-session" ||
        payload.version !== 1 ||
        !isRecord(payload.data)
      )
        throw new Error("Formato non riconosciuto");
      const data = payload.data,
        allowed = new Set(cards.map(progressKey)),
        sourceProgress = isRecord(data["kotoba-progress-v2"])
          ? data["kotoba-progress-v2"]
          : {},
        safeProgress: ProgressMap = {};
      for (const [key, value] of Object.entries(sourceProgress)) {
        if (!allowed.has(key) || !isRecord(value)) continue;
        const entry = readProgressEntry(value);
        if (entry) safeProgress[key] = entry;
      }
      const savedLearning = isRecord(data["kotoba-learning-v1"])
          ? data["kotoba-learning-v1"]
          : {},
        savedSession = isRecord(data["kotoba-session-v1"])
          ? data["kotoba-session-v1"]
          : {},
        savedDeck = Array.isArray(savedLearning.deck)
          ? savedLearning.deck
          : Array.isArray(savedSession.deck)
            ? savedSession.deck
            : [],
        deck = savedDeck.filter(
          (key): key is string => typeof key === "string" && allowed.has(key),
        ),
        validPhase: LearningPhase =
          savedLearning.phase === "study" ||
          savedLearning.phase === "exercise" ||
          savedLearning.phase === "complete"
            ? savedLearning.phase
            : deck.length
              ? "study"
              : "empty",
        batch = Number(data["kotoba-batch-size"]),
        learning: LearningSnapshot = {
          deck,
          phase: validPhase,
          studyIndex: Math.max(
            0,
            Math.floor(finiteNumber(savedLearning.studyIndex)),
          ),
          exerciseIndex: Math.max(
            0,
            Math.floor(finiteNumber(savedLearning.exerciseIndex)),
          ),
          exerciseStep: Math.max(
            0,
            Math.floor(finiteNumber(savedLearning.exerciseStep)),
          ),
          sessionTotal: Math.max(
            0,
            Math.floor(finiteNumber(savedLearning.sessionTotal, deck.length)),
          ),
          batchSize: isBatchSize(batch) ? batch : 10,
          updatedAt: Date.now(),
        },
        session: LegacySessionSnapshot = {
          deck,
          idx: learning.exerciseIndex,
          category: "Tutto",
          show: false,
          draft: "",
          submitted: false,
          updatedAt: Date.now(),
          completed: validPhase === "complete",
        };
      writeStorage("kotoba-progress-v2", JSON.stringify(safeProgress));
      writeStorage("kotoba-learning-v1", JSON.stringify(learning));
      writeStorage("kotoba-session-v1", JSON.stringify(session));
      writeStorage(
        "kotoba-review-v1",
        JSON.stringify({
          deck,
          idx: learning.studyIndex,
          updatedAt: Date.now(),
          completed: validPhase === "complete",
        }),
      );
      writeStorage("kotoba-batch-size", String(learning.batchSize));
      DataNotice("Dati importati. Ricarico Kotoba…");
      window.location.assign(
        validPhase === "exercise" && deck.length
          ? "/exercise/session"
          : deck.length
            ? "/study/session"
            : "/study",
      );
    } catch {
      DataNotice(
        "Codice non valido o incompatibile. Controlla che il testo Base64 sia completo.",
      );
    }
  }
  function resetSession(): void {
    [
      "kotoba-progress-v2",
      "kotoba-learning-v1",
      "kotoba-review-v1",
      "kotoba-session-v1",
      "kotoba-progress",
    ].forEach((key) => {
      try {
        window.localStorage.removeItem(key);
      } catch {}
    });
    window.location.assign("/study");
  }
  const screenMotion = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    transition: { duration: 0.2, ease: "easeOut" as const },
  };
  if (route === "/" || route === "/home")
    return <LandingView theme={theme} palette={palette} />;
  return (
    <div className="app" data-theme={theme} data-palette={palette}>
      <aside>
        <button
          className="brand"
          type="button"
          aria-label="Torna alla home di Kotoba"
          onClick={() => navigate("/")}
        >
          <div className="logo">言</div>
          <div>
            <b>kotoba</b>
            <small>GIAPPONESE · APPUNTI</small>
          </div>
        </button>
        <div className="nav-label">MENU</div>
        <div className="nav-rail" aria-label="Navigazione principale">
          {menu.map((item) => renderNavItem(item))}
        </div>
      </aside>
      <main>
        <header>
          <div className="crumb">
            KOTOBA <span> / </span>
            {mode
              ? "ESERCITAZIONE"
              : reviewMode
                ? "STUDIO"
                : lesson
                  ? "APPUNTI · LEZIONE " + lesson.n
                  : section.toUpperCase()}
          </div>
          <div className="head-right">
            <div className="avatar">日</div>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          <m.div key={screenKey} className="screen-motion" {...screenMotion}>
            {reviewMode ? (
              <StudySessionView
                current={reviewCurrent ?? null}
                index={reviewIdx}
                deck={reviewDeck}
                categoryTitle={categoryTitle}
                getLearningMeta={getLearningMeta}
                onBack={() => navigate("/study")}
                onRestart={() => ReviewIdx(0)}
                onFinish={finishStudy}
                onPrevious={() => ReviewIdx(Math.max(0, reviewIdx - 1))}
                onNext={advanceStudy}
              />
            ) : mode ? (
              <ExerciseSessionView
                current={current ?? null}
                categoryTitle={categoryTitle}
                exerciseStep={exerciseStep}
                sessionTotal={sessionTotal}
                draft={draft}
                onDraftChange={D}
                onSubmit={submitAnswer}
                submitted={submitted}
                choices={exerciseChoices}
                answerCorrect={answerCorrect}
                showAnswer={show}
                onShowAnswer={() => A(true)}
                onRate={rate}
                onBack={() => navigate("/exercise")}
                onStudy={() => navigate("/study")}
              />
            ) : lesson ? (
              <LessonView
                lesson={lesson}
                index={lessonIndex}
                lessons={lessons}
                headings={lessonHeadings}
                content={parseLessonMarkdown(
                  getLessonContent(lesson),
                  lesson.n,
                  hideTranslations,
                )}
                hideTranslations={hideTranslations}
                onToggleTranslations={() => {
                  const next = !hideTranslations;
                  HideTranslations(next);
                  writeStorage("kotoba-hide-translations", String(next));
                }}
                onBack={() => navigate("/lessons")}
                onOpen={openLesson}
              />
            ) : section === "Argomenti" ? (
              <TopicsView
                sections={topicSections}
                activeTopic={activeTopic}
                selectedTopic={selectedTopic}
                query={query}
                cards={visibleTopicCards}
                onSelectTopic={selectTopic}
                onQuery={Q}
              />
            ) : section === "Lezioni" ? (
              <LessonsView
                lessons={lessons}
                visibleLessons={visibleLessons}
                query={query}
                onQuery={Q}
                onOpen={openLesson}
              />
            ) : section === "Studia" ? (
              <StudyView
                toolbar={batchSelector}
                phase={phase}
                deck={reviewDeck}
                unlearnedCount={unlearnedCards.length}
                nextStage={nextLearningStage}
                categoryTitle={categoryTitle}
                getLearningMeta={getLearningMeta}
                onBeginBatch={beginBatch}
                onStartStudy={() => navigate("/study/session")}
                onStartExercise={() => navigate("/exercise/session")}
              />
            ) : section === "Esercitati" ? (
              <ExerciseView
                toolbar={batchSelector}
                phase={phase}
                deckSize={reviewDeck.length}
                unlearnedCount={unlearnedCards.length}
                onContinueExercise={() => navigate("/exercise/session")}
                onContinueStudy={() => navigate("/study/session")}
                onGoStudy={() => navigate("/study")}
              />
            ) : section === "Impostazioni" ? (
              settingsPage === "data" ? (
                <DataSettingsView
                  exportText={exportText}
                  importText={importText}
                  notice={dataNotice}
                  resetArmed={resetArmed}
                  onBack={() => navigate("/settings")}
                  onExport={exportSession}
                  onCopy={copyExport}
                  onImportText={ImportText}
                  onImport={importSession}
                  onArmReset={ResetArmed}
                  onReset={resetSession}
                />
              ) : (
                <SettingsView
                  page={settingsPage}
                  theme={theme}
                  palette={palette}
                  palettes={palettes}
                  practiceControl={batchSelector}
                  onNavigate={navigate}
                  onTheme={T}
                  onPalette={Palette}
                />
              )
            ) : (
              <>
                {batchSelector}
                <m.section className="journey-welcome study-home">
                  <div className="study-home-copy">
                    <h1>Apri Studio per iniziare.</h1>
                    <button
                      className="primary"
                      onClick={() => navigate("/study")}
                    >
                      <BookOpen size={16} /> Vai a Studio{" "}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </m.section>
              </>
            )}
          </m.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
