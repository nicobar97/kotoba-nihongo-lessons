import React, { createElement, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  useLocation,
  useNavigate,
  useSearchParams,
  matchPath,
} from "react-router-dom";
import {
  BookOpen,
  PenLine,
  Search,
  ArrowRight,
  ChevronLeft,
  Check,
  X,
  Bookmark,
  Play,
  Shuffle,
  Settings,
  Layers,
  Palette as PaletteIcon,
  Database,
  Copy,
  RotateCcw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  AnimatePresence,
  LazyMotion,
  MotionConfig,
  domAnimation,
} from "motion/react";
import type { Variants } from "motion/react";
import * as m from "motion/react-m";
import AnswerInput from "./AnswerInput.tsx";
import LandingPage from "./LandingPage.tsx";
import { cards, lessons } from "./study-data.ts";
import { annotateLearningCards, learningStages } from "./curriculum.ts";
import type {
  CardType,
  Difficulty,
  LearningCardMeta,
  LearningPhase,
  LearningSnapshot,
  LegacySessionSnapshot,
  Lesson,
  ProgressEntry,
  ProgressMap,
  ExerciseChoice,
  SessionExport,
  SectionName,
  SettingsPage as SettingsPageName,
  StudyCard,
  ThemeName,
} from "./domain.ts";
import "./style.css";
import "./workbook.css";
import "./theme-palette.css";
import "./landing.css";

const notes = import.meta.glob<string>("./lezioni/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});
const learningMeta = annotateLearningCards(cards, notes);
function getLearningMeta(card: StudyCard): LearningCardMeta {
  return learningMeta.get(card)!;
}
const categoryTitle: Record<CardType, string> = {
  grammatica: "Grammatica",
  vocabolario: "Vocabolario",
  kanji: "Kanji",
  verbi: "Verbi e aggettivi",
};
function readStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}
function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}
function readLessonScrollPositions(): Record<string, number> {
  try {
    const saved: unknown = JSON.parse(
      readStorage("kotoba-lesson-scroll-v1", "{}"),
    );
    if (!isRecord(saved)) return {};
    return Object.fromEntries(
      Object.entries(saved).flatMap(([key, value]) => {
        const position =
          typeof value === "number" || typeof value === "string"
            ? Number(value)
            : Number.NaN;
        return Number.isFinite(position) ? [[key, position]] : [];
      }),
    );
  } catch {
    return {};
  }
}
interface Palette {
  id: string;
  name: string;
  jp: string;
  colors: [string, string, string];
}
type BatchSize = 5 | 10 | 15 | 20;
const palettes: Palette[] = [
  {
    id: "classic",
    name: "Giappone classico",
    jp: "日本",
    colors: ["#bd293a", "#191619", "#f5dfe5"],
  },
  {
    id: "kyoto",
    name: "Porpora di Kyoto",
    jp: "京紫",
    colors: ["#745399", "#30233f", "#eadff4"],
  },
  {
    id: "kabuki",
    name: "Kabuki",
    jp: "歌舞伎",
    colors: ["#c5283d", "#151515", "#87a878"],
  },
  {
    id: "indigo",
    name: "Japan Blue",
    jp: "藍色",
    colors: ["#315b78", "#1f3444", "#b9d1df"],
  },
  {
    id: "kasane",
    name: "Kasane",
    jp: "重ね",
    colors: ["#d77d98", "#78936a", "#f7e4ea"],
  },
  {
    id: "hanafuda",
    name: "Hanafuda",
    jp: "花札",
    colors: ["#bb3942", "#567b52", "#dfb254"],
  },
  {
    id: "shibui",
    name: "Shibui",
    jp: "渋い",
    colors: ["#9a584d", "#718174", "#688293"],
  },
  {
    id: "sumi",
    name: "Sumi e carta",
    jp: "墨絵",
    colors: ["#44403e", "#8b7162", "#d8c8ae"],
  },
];
const cardKeys = new WeakMap<StudyCard, string>(),
  duplicateCounts = new Map<string, number>();
cards.forEach((card) => {
  const base = `${card.type}|${card.source}|${card.jp}`,
    ordinal = duplicateCounts.get(base) || 0;
  duplicateCounts.set(base, ordinal + 1);
  cardKeys.set(card, `${base}|${ordinal}`);
});
function progressKey(card: StudyCard): string {
  return cardKeys.get(card)!;
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function finiteNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}
function readProgressEntry(value: unknown): ProgressEntry | null {
  if (!isRecord(value)) return null;
  const known = typeof value.known === "boolean" ? value.known : undefined;
  return {
    ...(known === undefined ? {} : { known }),
    learned:
      typeof value.learned === "boolean" ? value.learned : Boolean(known),
    streak: Math.max(0, finiteNumber(value.streak)),
    at: finiteNumber(value.at),
    due: finiteNumber(value.due),
  };
}
function isLearningPhase(value: unknown): value is LearningPhase {
  return (
    value === "empty" ||
    value === "study" ||
    value === "exercise" ||
    value === "complete"
  );
}
function isBatchSize(value: number): value is BatchSize {
  return value === 5 || value === 10 || value === 15 || value === 20;
}
function readSession(): LegacySessionSnapshot | null {
  try {
    const saved: unknown = JSON.parse(readStorage("kotoba-session-v1", "null"));
    if (!isRecord(saved)) return null;
    return {
      deck: Array.isArray(saved.deck)
        ? saved.deck.filter((key): key is string => typeof key === "string")
        : undefined,
      idx: Number.isInteger(saved.idx) ? Number(saved.idx) : undefined,
      category: typeof saved.category === "string" ? saved.category : undefined,
      show: typeof saved.show === "boolean" ? saved.show : undefined,
      draft: typeof saved.draft === "string" ? saved.draft : undefined,
      submitted:
        typeof saved.submitted === "boolean" ? saved.submitted : undefined,
      updatedAt: Number.isFinite(saved.updatedAt)
        ? Number(saved.updatedAt)
        : undefined,
      completed:
        typeof saved.completed === "boolean" ? saved.completed : undefined,
    };
  } catch {
    return null;
  }
}
function readLearning(): LearningSnapshot | null {
  try {
    const saved: unknown = JSON.parse(
      readStorage("kotoba-learning-v1", "null"),
    );
    if (!isRecord(saved) || !Array.isArray(saved.deck)) return null;
    if (!isLearningPhase(saved.phase)) return null;
    const batchSize = Number(saved.batchSize);
    return {
      deck: saved.deck.filter((key): key is string => typeof key === "string"),
      phase: saved.phase,
      studyIndex: Number.isInteger(saved.studyIndex)
        ? Math.max(0, Number(saved.studyIndex))
        : 0,
      exerciseIndex: Number.isInteger(saved.exerciseIndex)
        ? Math.max(0, Number(saved.exerciseIndex))
        : 0,
      exerciseStep: Number.isInteger(saved.exerciseStep)
        ? Math.max(0, Number(saved.exerciseStep))
        : 0,
      sessionTotal: Number.isInteger(saved.sessionTotal)
        ? Math.max(0, Number(saved.sessionTotal))
        : 0,
      batchSize: isBatchSize(batchSize) ? batchSize : 10,
      updatedAt: Number.isFinite(saved.updatedAt)
        ? Number(saved.updatedAt)
        : undefined,
    };
  } catch {
    return null;
  }
}
const appRoutes: Array<[string, SectionName]> = [
  ["/home", "Home"],
  ["/study", "Studia"],
  ["/exercise", "Esercitati"],
  ["/topics", "Argomenti"],
  ["/lessons", "Lezioni"],
  ["/settings", "Impostazioni"],
  ["/settings/themes", "Impostazioni"],
  ["/settings/data", "Impostazioni"],
  ["/settings/about", "Impostazioni"],
];
function readProgress(): ProgressMap {
  try {
    const current: unknown = JSON.parse(
      readStorage("kotoba-progress-v2", "null"),
    );
    if (isRecord(current)) {
      return Object.fromEntries(
        Object.entries(current).flatMap(([key, value]) => {
          const entry = readProgressEntry(value);
          return entry ? [[key, entry]] : [];
        }),
      );
    }
  } catch {}
  let legacy: Record<string, unknown> = {};
  try {
    const saved: unknown = JSON.parse(readStorage("kotoba-progress", "{}"));
    if (isRecord(saved)) legacy = saved;
  } catch {}
  const migrated: ProgressMap = {},
    claimed = new Set<string>();
  for (const card of cards) {
    const saved = legacy[card.jp];
    if (saved && !claimed.has(card.jp)) {
      const entry =
        typeof saved === "boolean"
          ? { known: saved, learned: saved }
          : readProgressEntry(saved);
      if (entry) migrated[progressKey(card)] = entry;
      claimed.add(card.jp);
    }
  }
  writeStorage("kotoba-progress-v2", JSON.stringify(migrated));
  return migrated;
}
function App() {
  const location = useLocation(),
    navigate = useNavigate(),
    [searchParams, setSearchParams] = useSearchParams();
  const savedJourney = readLearning(),
    legacySession = readSession(),
    savedDeckKeys =
      savedJourney?.deck ||
      (legacySession?.deck?.length && !legacySession.completed
        ? legacySession.deck
        : []),
    restoredDeck = savedDeckKeys
      .map((key) => cards.find((card) => progressKey(card) === key))
      .filter((card): card is StudyCard => card !== undefined);
  const [section, S] = useState<SectionName>("Studia"),
    [mode, M] = useState(false),
    [reviewMode, ReviewMode] = useState(false),
    [phase, Phase] = useState<LearningPhase>(
      () =>
        savedJourney?.phase ||
        (legacySession?.deck?.length && !legacySession.completed
          ? "study"
          : "empty"),
    ),
    [batchSize, BatchSize] = useState<BatchSize>(() => {
      const value = Number(readStorage("kotoba-batch-size", "10"));
      return isBatchSize(value) ? value : 10;
    }),
    [reviewIdx, ReviewIdx] = useState(() => savedJourney?.studyIndex ?? 0),
    [reviewDeck, ReviewDeck] = useState(restoredDeck),
    [idx, I] = useState(() => savedJourney?.exerciseIndex ?? 0),
    [show, A] = useState(() => !!legacySession?.show),
    [lesson, L] = useState<Lesson | null>(null),
    [draft, D] = useState(() => legacySession?.draft || ""),
    [submitted, Sub] = useState(() => !!legacySession?.submitted),
    [theme, T] = useState<ThemeName>(() => {
      const saved = readStorage("kotoba-theme", "light");
      return saved === "dark" || saved === "dim" ? saved : "light";
    }),
    [palette, Palette] = useState(() =>
      readStorage("kotoba-palette", "classic"),
    ),
    [settings, SettingsOpen] = useState(false),
    [settingsPage, SettingsPage] = useState<SettingsPageName>("menu"),
    [progress, P] = useState(readProgress),
    [sessionDeck, Deck] = useState(restoredDeck);
  const [exerciseStep, ExerciseStep] = useState(
      () => savedJourney?.exerciseStep ?? 0,
    ),
    [sessionTotal, SessionTotal] = useState(
      () => savedJourney?.sessionTotal ?? savedDeckKeys.length,
    );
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
    const lessonMatch = matchPath(
      { path: "/lessons/:lessonId", end: true },
      route,
    );
    if (route === "/" || route === "/home") {
      M(false);
      ReviewMode(false);
      S("Home");
      SettingsOpen(false);
      L(null);
      return;
    }
    if (route === "/review") {
      navigate("/study", { replace: true });
      return;
    }
    if (route === "/session") {
      navigate(phase === "study" ? "/study/session" : "/exercise/session", {
        replace: true,
      });
      return;
    }
    if (route === "/review/session") {
      navigate("/study/session", { replace: true });
      return;
    }
    if (route === "/exercise/session") {
      ReviewMode(false);
      M(true);
      S("Esercitati");
      SettingsOpen(false);
      L(null);
      if (!sessionDeck.length) {
        navigate(phase === "complete" ? "/study" : "/exercise", {
          replace: true,
        });
        return;
      }
      if (phase !== "exercise") {
        navigate("/study/session", { replace: true });
        return;
      }
      return;
    }
    if (route === "/study/session") {
      M(false);
      ReviewMode(true);
      S("Studia");
      SettingsOpen(false);
      L(null);
      if (!reviewDeck.length) {
        navigate("/study", { replace: true });
        return;
      }
      return;
    }
    ReviewMode(false);
    M(false);
    if (lessonMatch) {
      const found = lessons.find(
        (item) => String(item.n) === lessonMatch.params.lessonId,
      );
      if (found) {
        S("Lezioni");
        L(found);
        SettingsOpen(false);
        return;
      }
      navigate("/lessons", { replace: true });
      return;
    }
    L(null);
    const mapped = appRoutes.find(([path]) => path === route);
    if (!mapped) {
      navigate("/study", { replace: true });
      return;
    }
    S(mapped[1]);
    const isSettings = route.startsWith("/settings");
    SettingsOpen(isSettings);
    SettingsPage(
      route === "/settings/themes"
        ? "themes"
        : route === "/settings/data"
          ? "data"
          : route === "/settings/about"
            ? "about"
            : "menu",
    );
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
  useEffect(() => {
    const keys = reviewDeck.map(progressKey);
    const saved = {
      deck: keys,
      phase,
      studyIndex: reviewIdx,
      exerciseIndex: idx,
      exerciseStep,
      sessionTotal,
      batchSize,
      updatedAt: Date.now(),
    };
    writeStorage("kotoba-learning-v1", JSON.stringify(saved));
    writeStorage(
      "kotoba-review-v1",
      JSON.stringify({
        deck: keys,
        idx: reviewIdx,
        updatedAt: Date.now(),
        completed: phase === "complete",
      }),
    );
    writeStorage(
      "kotoba-session-v1",
      JSON.stringify({
        deck: keys,
        idx,
        category: "Tutto",
        show,
        draft,
        submitted,
        updatedAt: Date.now(),
        completed: phase === "complete",
      }),
    );
  }, [
    reviewDeck,
    phase,
    reviewIdx,
    idx,
    exerciseStep,
    sessionTotal,
    batchSize,
    show,
    draft,
    submitted,
  ]);
  useEffect(() => {
    writeStorage("kotoba-batch-size", String(batchSize));
  }, [batchSize]);
  useEffect(() => {
    const canvas =
      { light: "#ffffff", dark: "#171619", dim: "#000000" }[theme] || "#ffffff";
    document.documentElement.style.backgroundColor = canvas;
    document.body.style.backgroundColor = canvas;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", canvas);
  }, [theme]);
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
  const deck = mode ? sessionDeck : [];
  const current: StudyCard | null =
    mode && idx < deck.length ? (deck[idx] ?? null) : null;
  const unlearnedCards = cards.filter(
      (card) =>
        !(
          progress[progressKey(card)]?.learned ??
          progress[progressKey(card)]?.known
        ),
    ),
    batchSizes: BatchSize[] = [5, 10, 15, 20],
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
  function beginBatch(): void {
    const variety = new Map(
        unlearnedCards.map((card) => [card, Math.random()]),
      ),
      difficultyRank: Record<Difficulty, number> = {
        Facile: 0,
        Intermedio: 1,
        Difficile: 2,
      },
      pool = [...unlearnedCards].sort(
        (a, b) =>
          getLearningMeta(a).lesson - getLearningMeta(b).lesson ||
          difficultyRank[getLearningMeta(a).difficulty] -
            difficultyRank[getLearningMeta(b).difficulty] ||
          variety.get(a)! - variety.get(b)!,
      ),
      seen = new Set(),
      uniquePool = pool.filter((card) => {
        const key = [
          normalizeAnswer(card.jp),
          normalizeAnswer(card.it),
          normalizeAnswer(card.reading || ""),
        ].join("|");
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      }),
      next = uniquePool.slice(0, batchSize);
    ReviewDeck(next);
    Deck(next);
    ReviewIdx(0);
    I(0);
    ExerciseStep(0);
    SessionTotal(next.length);
    A(false);
    D("");
    Sub(false);
    Phase(next.length ? "study" : "complete");
    M(false);
    ReviewMode(false);
    L(null);
    navigate(next.length ? "/study/session" : "/study");
  }
  function finishStudy(): void {
    Phase("exercise");
    I(0);
    ExerciseStep(0);
    SessionTotal(reviewDeck.length);
    A(false);
    D("");
    Sub(false);
    navigate("/exercise/session");
  }
  function advanceStudy(): void {
    if (reviewIdx + 1 >= reviewDeck.length) {
      finishStudy();
      return;
    }
    ReviewIdx(reviewIdx + 1);
  }
  function rate(remembered: boolean): void {
    if (!current) return;
    ExerciseStep(exerciseStep + 1);
    const key = progressKey(current),
      prior = progress[key] || {},
      streak = remembered ? (prior.streak || 0) + 1 : 0;
    const days = remembered ? Math.min(30, Math.max(1, streak * streak)) : 0;
    const next = {
        ...progress,
        [key]: {
          ...prior,
          known: remembered,
          learned: remembered,
          streak,
          at: Date.now(),
          due: Date.now() + days * 86400000,
        },
      },
      remaining = remembered
        ? sessionDeck.filter((card) => progressKey(card) !== key)
        : sessionDeck,
      nextIndex = remembered ? idx : idx + 1;
    P(next);
    writeStorage("kotoba-progress-v2", JSON.stringify(next));
    D("");
    Sub(false);
    A(false);
    if (!remaining.length) {
      Deck([]);
      ReviewDeck([]);
      I(0);
      ReviewIdx(0);
      Phase("complete");
      navigate("/study");
      return;
    }
    Deck(remaining);
    ReviewDeck(remaining);
    if (nextIndex >= remaining.length) {
      I(0);
      ReviewIdx(0);
      Phase("study");
      navigate("/study/session");
      return;
    }
    I(nextIndex);
  }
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
  function submitAnswer(): void {
    Sub(true);
    A(true);
  }
  function normalizeAnswer(text: string): string {
    return text
      .normalize("NFKC")
      .toLowerCase()
      .replace(/[\s、。,.!?！？・]/g, "");
  }
  const answerCorrect =
    !!current &&
    (normalizeAnswer(draft) === normalizeAnswer(current.jp) ||
      (!!current.reading &&
        normalizeAnswer(draft) === normalizeAnswer(current.reading)));
  const exerciseChoices: ExerciseChoice[] = (() => {
    if (!current) return [];
    const answer = normalizeAnswer(current.jp),
      options = [{ text: current.jp, correct: true }],
      seen = new Set([answer]);
    for (
      let offset = 1;
      offset < cards.length && options.length < 4;
      offset++
    ) {
      const card = cards[(cards.indexOf(current) + offset) % cards.length]!;
      const key = normalizeAnswer(card.jp);
      if (card.type === current.type && key.length > 1 && !seen.has(key)) {
        seen.add(key);
        options.push({ text: card.jp, correct: false });
      }
    }
    const correctOption = options.shift()!;
    const position = idx % 4;
    options.splice(position, 0, correctOption);
    return options;
  })();
  function lessonContent(item: Lesson): string {
    const key = Object.keys(notes).find((k) =>
      k.includes(String(item.n).padStart(2, "0") + "_"),
    );
    return key ? (notes[key] ?? "") : "";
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
    ? lessonContent(lesson)
        .split("\n")
        .filter((line) => /^#{2,3}\s+/.test(line))
        .map((line) => line.replace(/^#+\s*/, ""))
    : [];
  function inlineText(value: string, key: string): ReactNode[] {
    return value
      .split(/(\*\*[^*]+\*\*|`[^`]+`|==[^=]+==)/g)
      .map((part, i) =>
        part.startsWith("**") ? (
          <strong key={`${key}-${i}`}>{part.slice(2, -2)}</strong>
        ) : part.startsWith("`") ? (
          <code key={`${key}-${i}`}>{part.slice(1, -1)}</code>
        ) : part.startsWith("==") ? (
          <mark key={`${key}-${i}`}>{part.slice(2, -2)}</mark>
        ) : (
          part
        ),
      );
  }
  function markdown(text: string): ReactNode[] {
    const lines = text.split("\n"),
      blocks: ReactNode[] = [];
    let i = 0,
      heading = 0;
    while (i < lines.length) {
      const t = lines[i]!.trim();
      if (!t) {
        i++;
        continue;
      }
      if (/^[-*_]{3,}$/.test(t)) {
        blocks.push(<hr key={`hr-${i}`} />);
        i++;
        continue;
      }
      if (/^#{1,6}\s/.test(t)) {
        const depth = Math.min(t.match(/^#+/)![0].length + 1, 6),
          title = t.replace(/^#+\s*/, ""),
          id = `lesson-${lesson?.n}-${heading++}-${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`,
          Tag = `h${depth}` as keyof React.JSX.IntrinsicElements;
        blocks.push(createElement(Tag, { key: id, id }, inlineText(title, id)));
        i++;
        continue;
      }
      if (/^[-*]\s+/.test(t)) {
        const items = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]!)) {
          items.push(lines[i++]!.replace(/^\s*[-*]\s+/, ""));
        }
        blocks.push(
          <ul key={`list-${i}`}>
            {items.map((item, j) => (
              <li key={j}>{inlineText(item, `list-${i}-${j}`)}</li>
            ))}
          </ul>,
        );
        continue;
      }
      if (/^>\s?/.test(t)) {
        const quote = [];
        while (i < lines.length && /^>\s?/.test(lines[i]!))
          quote.push(lines[i++]!.replace(/^>\s?/, ""));
        blocks.push(
          <blockquote key={`quote-${i}`}>
            {quote.map((row, j) => (
              <p key={j}>{inlineText(row, `quote-${i}-${j}`)}</p>
            ))}
          </blockquote>,
        );
        continue;
      }
      const entry = t.match(/^(.+?)\s+(?:—|–|=)\s+(.+)$/);
      if (entry && /[ぁ-ゟ゠-ヿ一-龯]/u.test(entry[1]!)) {
        blocks.push(
          <p key={`entry-${i}`} className="note-entry">
            <span lang="ja">{inlineText(entry[1]!, `entry-${i}`)}</span>
            <span className="note-translation" aria-hidden={hideTranslations}>
              {hideTranslations ? (
                <span className="translation-hidden">••••••</span>
              ) : (
                inlineText(entry[2]!, `translation-${i}`)
              )}
            </span>
          </p>,
        );
        i++;
        continue;
      }
      const paragraph: string[] = [];
      while (
        i < lines.length &&
        lines[i]!.trim() &&
        !/^#{1,6}\s|^[-*]\s+|^>\s?|^[-*_]{3,}$/.test(lines[i]!.trim()) &&
        !(
          /^(.+?)\s+(?:—|–|=)\s+(.+)$/.test(lines[i]!.trim()) &&
          /[ぁ-ゟ゠-ヿ一-龯]/u.test(
            lines[i]!.trim().split(/\s+(?:—|–|=)\s+/)[0]!,
          )
        )
      )
        paragraph.push(lines[i++]!.trim());
      blocks.push(
        <p key={`p-${i}`}>{inlineText(paragraph.join(" "), `p-${i}`)}</p>,
      );
    }
    return blocks;
  }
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
  const settingsContent = (
    <section className="settings-page">
      <div className="library-hero settings-hero">
        <span className="eyebrow">PREFERENZE</span>
        <h1>
          {settingsPage === "themes"
            ? "Tema e colori"
            : settingsPage === "about"
              ? "Il progetto"
              : "Impostazioni"}
        </h1>
      </div>
      {settingsPage === "menu" ? (
        <>
          <section className="settings-section settings-general">
            <h2>Pratica</h2>
            {batchSelector}
            <button
              className="settings-menu-item settings-data-link"
              onClick={() => navigate("/settings/data")}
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
              onClick={() => navigate("/settings/themes")}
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
              onClick={() => navigate("/settings/about")}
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
      ) : settingsPage === "about" ? (
        <>
          <button className="back" onClick={() => navigate("/settings")}>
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
          <button className="back" onClick={() => navigate("/settings")}>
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
                  className={
                    "appearance-card " + (theme === id ? "selected" : "")
                  }
                  aria-pressed={theme === id}
                  onClick={() => {
                    T(id);
                    writeStorage("kotoba-theme", id);
                  }}
                >
                  <span className={"appearance-preview " + id}>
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
                  className={
                    "palette-card " + (palette === item.id ? "selected" : "")
                  }
                  aria-pressed={palette === item.id}
                  onClick={() => {
                    Palette(item.id);
                    writeStorage("kotoba-palette", item.id);
                  }}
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
  const dataSettingsContent = (
    <section className="settings-page">
      <div className="library-hero settings-hero">
        <span className="eyebrow">DATI</span>
        <h1>Esporta / importa dati</h1>
        <p>Trasferisci progressi e gruppo con un codice Base64.</p>
      </div>
      <button className="back" onClick={() => navigate("/settings")}>
        <ChevronLeft size={17} /> Torna alle impostazioni
      </button>
      <section className="settings-section">
        <h2>Esporta la sessione</h2>
        <p>
          Include progressi, gruppo attivo e dimensione pratica. Il codice non è
          cifrato.
        </p>
        <button className="primary" onClick={exportSession}>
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
            <button className="outline" onClick={copyExport}>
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
            onChange={(event) => ImportText(event.target.value)}
            rows={5}
            maxLength={2000000}
            placeholder="Incolla qui il codice"
          />
        </label>
        <button
          className="primary"
          disabled={!importText.trim()}
          onClick={importSession}
        >
          <Database size={16} /> Importa sessione
        </button>
        {dataNotice && (
          <p className="data-notice" role="status" aria-live="polite">
            {dataNotice}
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
            <button className="outline" onClick={() => ResetArmed(false)}>
              Annulla
            </button>
            <button className="danger-button" onClick={resetSession}>
              <RotateCcw size={15} /> Conferma reset
            </button>
          </div>
        ) : (
          <button className="danger-button" onClick={() => ResetArmed(true)}>
            <RotateCcw size={15} /> Resetta il percorso
          </button>
        )}
      </section>
    </section>
  );

  const screenMotion = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
    transition: { duration: 0.2, ease: "easeOut" as const },
  };
  const listMotion: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.045, delayChildren: 0.025 },
    },
  };
  const itemMotion: Variants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } },
  };
  if (route === "/" || route === "/home")
    return <LandingPage theme={theme} palette={palette} />;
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
              <div className="exercise review-session">
                <button className="back" onClick={() => navigate("/study")}>
                  <ChevronLeft size={17} /> Torna a Studio
                </button>
                <div className="exercise-head">
                  <span>
                    {reviewCurrent
                      ? "Gruppo · " +
                        (reviewIdx + 1) +
                        " di " +
                        reviewDeck.length
                      : "Studio completato"}
                  </span>
                  <span className="progress">
                    <i
                      style={{
                        width: reviewDeck.length
                          ? `${(Math.min(reviewIdx + 1, reviewDeck.length) / reviewDeck.length) * 100}%`
                          : "0%",
                      }}
                    />
                  </span>
                </div>
                <div className="card">
                  <AnimatePresence mode="wait" initial={false}>
                    {reviewCurrent ? (
                      <m.div
                        key={progressKey(reviewCurrent)}
                        className="review-card-content"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                      >
                        <div className="card-top">
                          <span className="tag">
                            {categoryTitle[reviewCurrent.type] ||
                              reviewCurrent.type}
                          </span>
                          <span>
                            LEZIONE {getLearningMeta(reviewCurrent).lesson} ·{" "}
                            {getLearningMeta(
                              reviewCurrent,
                            ).difficulty.toUpperCase()}
                          </span>
                        </div>
                        <p className="review-prompt">Italiano</p>
                        <h2>{reviewCurrent.it}</h2>
                        <div className="review-answer">
                          <span className="review-prompt">Giapponese</span>
                          <strong lang="ja">{reviewCurrent.jp}</strong>
                          {reviewCurrent.reading && (
                            <span lang="ja">{reviewCurrent.reading}</span>
                          )}
                        </div>
                      </m.div>
                    ) : (
                      <m.div
                        key="study-complete"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <span className="eyebrow">GRUPPO COMPLETATO</span>
                        <h2>Hai studiato tutte le schede.</h2>
                        <p>
                          Ora fai l’esercitazione e segna quelle che ricordi.
                        </p>
                        <div className="welcome-actions">
                          <button
                            className="outline"
                            onClick={() => ReviewIdx(0)}
                          >
                            <ChevronLeft size={16} /> Rivedi il gruppo
                          </button>
                          <button className="primary" onClick={finishStudy}>
                            <PenLine size={16} /> Vai all’esercitazione
                          </button>
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
                {reviewCurrent && (
                  <div className="review-controls">
                    <button
                      className="outline"
                      disabled={reviewIdx === 0}
                      onClick={() => ReviewIdx(Math.max(0, reviewIdx - 1))}
                    >
                      <ChevronLeft size={16} /> Indietro
                    </button>
                    <button className="primary" onClick={advanceStudy}>
                      {reviewIdx === reviewDeck.length - 1
                        ? "Vai all’esercitazione"
                        : "Prossimo elemento"}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                )}
              </div>
            ) : mode ? (
              <div className="exercise exercise-session">
                <button className="back" onClick={() => navigate("/exercise")}>
                  <ChevronLeft size={17} /> Esci dalla sessione
                </button>
                <div className="exercise-head">
                  <span>
                    {current
                      ? "DOMANDA " +
                        String(exerciseStep + 1).padStart(2, "0") +
                        " / " +
                        String(sessionTotal).padStart(2, "0") +
                        " · " +
                        (categoryTitle[current.type] || current.type)
                      : "Sessione completata"}
                  </span>
                  <span className="progress">
                    <i
                      style={{
                        width: sessionTotal
                          ? `${(Math.min(exerciseStep + 1, sessionTotal) / sessionTotal) * 100}%`
                          : "0%",
                      }}
                    />
                  </span>
                </div>
                <div className="card exercise-card">
                  <AnimatePresence mode="wait" initial={false}>
                    {current ? (
                      <m.div
                        key={progressKey(current)}
                        className="study-card-content"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.18, ease: "easeOut" }}
                      >
                        <div className="exercise-prompt-label">
                          <span lang="it">IN GIAPPONESE</span>
                          <span className="exercise-step">
                            {exerciseStep + 1}
                            <i>/</i>
                            {sessionTotal}
                          </span>
                        </div>
                        <h2>{current.it}</h2>
                        <p className="exercise-instruction">
                          Scegli una risposta o passa alla scrittura.
                        </p>
                        <AnswerInput
                          value={draft}
                          onChange={D}
                          onSubmit={submitAnswer}
                          disabled={submitted}
                          choices={exerciseChoices}
                          correct={answerCorrect}
                        />
                        <AnimatePresence initial={false}>
                          {submitted && (
                            <m.div
                              className={
                                "answer-feedback " +
                                (answerCorrect ? "is-correct" : "is-incorrect")
                              }
                              role="status"
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -3 }}
                              transition={{ duration: 0.16 }}
                            >
                              {answerCorrect
                                ? "Esatto."
                                : "La risposta corretta è qui sotto."}
                            </m.div>
                          )}
                        </AnimatePresence>
                        <AnimatePresence initial={false}>
                          {show && (
                            <m.div
                              className="answer"
                              initial={{ opacity: 0, y: 7 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -4 }}
                              transition={{ duration: 0.2, ease: "easeOut" }}
                            >
                              <b lang="ja">{current.jp}</b>
                              {current.reading && (
                                <span lang="ja">{current.reading}</span>
                              )}
                              <small>
                                Risposta attesa ·{" "}
                                {current.source.replaceAll("_", " ")}
                              </small>
                            </m.div>
                          )}
                        </AnimatePresence>
                        {!show && (
                          <button
                            className="exercise-skip"
                            onClick={() => A(true)}
                          >
                            Non la ricordo ancora
                          </button>
                        )}
                        {show && (
                          <m.div
                            className="rating"
                            initial={{ opacity: 0, y: 7 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, delay: 0.04 }}
                          >
                            <m.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => rate(false)}
                            >
                              <X /> Da ripassare
                            </m.button>
                            <m.button
                              whileTap={{ scale: 0.98 }}
                              onClick={() => rate(true)}
                            >
                              <Check />{" "}
                              {submitted && !answerCorrect
                                ? "Imparata comunque"
                                : "Imparata"}
                            </m.button>
                          </m.div>
                        )}
                      </m.div>
                    ) : (
                      <m.div
                        key="complete"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                      >
                        <h2>Sessione completata</h2>
                        <button
                          className="primary"
                          onClick={() => navigate("/study")}
                        >
                          Torna a Studio
                        </button>
                      </m.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            ) : lesson ? (
              <div className="lesson-detail">
                <button className="back" onClick={() => navigate("/lessons")}>
                  <ChevronLeft size={17} /> Torna alle lezioni
                </button>
                <div className="lesson-tools">
                  <span>
                    APPUNTO {lessonIndex + 1} / {lessons.length}
                  </span>
                  <button
                    className="outline"
                    aria-pressed={hideTranslations}
                    onClick={() => {
                      const next = !hideTranslations;
                      HideTranslations(next);
                      writeStorage("kotoba-hide-translations", String(next));
                    }}
                  >
                    {hideTranslations
                      ? "Mostra le traduzioni"
                      : "Nascondi le traduzioni"}
                  </button>
                </div>
                <m.div
                  className="lesson-paper"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.22 }}
                >
                  <span className="eyebrow">
                    APPUNTI ORIGINALI · LEZIONE{" "}
                    {String(lesson.n).padStart(2, "0")}
                  </span>
                  <h1>{lesson.title}</h1>
                  <p className="lesson-topics">{lesson.topics}</p>
                  {lessonHeadings.length > 1 && (
                    <nav
                      className="lesson-toc"
                      aria-label="Indice della lezione"
                    >
                      <span>IN QUESTA LEZIONE</span>
                      {lessonHeadings.map((title, i) => (
                        <button
                          key={i}
                          onClick={() =>
                            document
                              .getElementById(
                                `lesson-${lesson.n}-${i}-${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`,
                              )
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              })
                          }
                        >
                          {title}
                        </button>
                      ))}
                    </nav>
                  )}
                  <div className="note-content">
                    {markdown(
                      lessonContent(lesson) ||
                        "Questa lezione non è presente negli appunti.",
                    )}
                  </div>
                  <div className="lesson-pagination">
                    <button
                      className="outline"
                      disabled={!lessons[lessonIndex - 1]}
                      onClick={() =>
                        lessons[lessonIndex - 1] &&
                        openLesson(lessons[lessonIndex - 1]!)
                      }
                    >
                      <ChevronLeft size={16} />{" "}
                      {lessons[lessonIndex - 1]?.title || "Prima lezione"}
                    </button>
                    <button
                      className="primary"
                      disabled={!lessons[lessonIndex + 1]}
                      onClick={() =>
                        lessons[lessonIndex + 1] &&
                        openLesson(lessons[lessonIndex + 1]!)
                      }
                    >
                      {lessons[lessonIndex + 1]?.title || "Fine appunti"}{" "}
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </m.div>
              </div>
            ) : section === "Argomenti" ? (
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
                      <button className="back" onClick={() => selectTopic("")}>
                        <ChevronLeft size={17} /> Tutti gli argomenti
                      </button>
                      <div className="search lesson-search">
                        <Search size={16} />
                        <input
                          aria-label="Cerca in questo argomento"
                          placeholder="Cerca una parola o una traduzione…"
                          value={query}
                          onChange={(e) => Q(e.target.value)}
                        />
                        {query && (
                          <button
                            className="search-clear"
                            aria-label="Cancella ricerca"
                            onClick={() => Q("")}
                          >
                            ×
                          </button>
                        )}
                      </div>
                      <div className="lesson-result-count" aria-live="polite">
                        {query
                          ? visibleTopicCards.length + " risultati"
                          : visibleTopicCards.length + " elementi"}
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
                    {topicSections.map((item) => (
                      <m.button
                        key={item.type}
                        variants={itemMotion}
                        whileTap={{ scale: 0.99 }}
                        className="topic-card"
                        onClick={() => selectTopic(item.type)}
                      >
                        <span className="topic-glyph" lang="ja">
                          {item.glyph}
                        </span>
                        <span className="topic-card-copy">
                          <b>{item.label}</b>
                          <small>Schede per argomento</small>
                        </span>
                        <span className="topic-count">
                          {item.count} elementi
                        </span>
                        <ArrowRight size={17} />
                      </m.button>
                    ))}
                  </m.div>
                ) : visibleTopicCards.length ? (
                  <m.div
                    className="topic-entry-list"
                    variants={listMotion}
                    initial="hidden"
                    animate="show"
                  >
                    {visibleTopicCards.map((card, index) => (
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
                          {card.reading && (
                            <small lang="ja">{card.reading}</small>
                          )}
                        </span>
                        <span className="topic-entry-translation">
                          {card.it}
                        </span>
                      </m.article>
                    ))}
                  </m.div>
                ) : (
                  <div className="empty-search" role="status">
                    <Search size={20} />
                    <b>Nessun risultato</b>
                    <button className="outline" onClick={() => Q("")}>
                      Mostra tutte
                    </button>
                  </div>
                )}
              </>
            ) : section === "Lezioni" ? (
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
                      onChange={(e) => Q(e.target.value)}
                    />
                    {query && (
                      <button
                        className="search-clear"
                        aria-label="Cancella ricerca"
                        onClick={() => Q("")}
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
                    {visibleLessons.map((l) => (
                      <m.button
                        key={l.n}
                        variants={itemMotion}
                        whileTap={{ scale: 0.99 }}
                        className="lesson-list-card"
                        onClick={() => openLesson(l)}
                      >
                        <span className="lesson-number">
                          {String(l.n).padStart(2, "0")}
                        </span>
                        <span className="lesson-list-copy">
                          <b>{l.title}</b>
                          <small>{l.topics}</small>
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
                    <button className="outline" onClick={() => Q("")}>
                      Mostra tutte le lezioni
                    </button>
                  </m.div>
                )}
              </>
            ) : section === "Studia" ? (
              <>
                <div className="journey-toolbar">{batchSelector}</div>
                {reviewDeck.length ? (
                  <m.section
                    className="journey-welcome"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <span className="eyebrow">
                      <BookOpen size={14} />{" "}
                      {phase === "exercise"
                        ? "GRUPPO PRONTO PER L’ESERCITAZIONE"
                        : "STUDIO"}
                    </span>
                    <h1>
                      {phase === "exercise"
                        ? "Ora prova a ricordare."
                        : "Il prossimo gruppo."}
                    </h1>
                    <p>
                      {phase === "exercise"
                        ? "Segna come imparate le schede che ricordi. Le altre restano nel gruppo."
                        : "Segna come imparate le schede che ricordi; le altre restano nel gruppo."}
                    </p>
                    <div className="journey-actions">
                      {phase === "exercise" ? (
                        <button
                          className="primary"
                          onClick={() => navigate("/exercise/session")}
                        >
                          <PenLine size={16} /> Inizia l’esercitazione{" "}
                          <ArrowRight size={16} />
                        </button>
                      ) : (
                        <button
                          className="primary"
                          onClick={() => navigate("/study/session")}
                        >
                          <BookOpen size={16} /> Continua lo studio{" "}
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                    <div className="journey-list">
                      {reviewDeck.map((card, index) => (
                        <div className="journey-item" key={progressKey(card)}>
                          <span className="journey-item-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="journey-item-copy">
                            <small>
                              {categoryTitle[card.type] || card.type} · Lezione{" "}
                              {getLearningMeta(card).lesson} ·{" "}
                              {getLearningMeta(card).difficulty}
                            </small>
                            <b lang="ja">{card.jp}</b>
                            {card.reading && (
                              <span lang="ja">{card.reading}</span>
                            )}
                          </span>
                          <span className="journey-item-translation">
                            {card.it}
                          </span>
                        </div>
                      ))}
                    </div>
                  </m.section>
                ) : (
                  <m.section
                    className="journey-welcome study-home"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="study-home-copy">
                      <span className="eyebrow">
                        FASE {nextLearningStage.id}/6 ·{" "}
                        {nextLearningStage.title.toUpperCase()}
                      </span>
                      <h1>
                        {unlearnedCards.length === 0
                          ? "Hai imparato tutte le schede."
                          : phase === "complete"
                            ? "Hai finito il gruppo."
                            : "Crea un gruppo di schede."}
                      </h1>
                      <p>
                        {unlearnedCards.length === 0
                          ? "Non ci sono altre schede da studiare."
                          : phase === "complete"
                            ? "Puoi creare un nuovo gruppo di schede."
                            : "Le schede seguono l’ordine delle lezioni. Quelle già imparate non vengono riproposte."}
                      </p>
                      {unlearnedCards.length > 0 && (
                        <button className="primary" onClick={beginBatch}>
                          <Shuffle size={16} />
                          {phase === "complete"
                            ? "Nuovo gruppo"
                            : "Crea gruppo"}
                          <ArrowRight size={16} />
                        </button>
                      )}
                    </div>
                  </m.section>
                )}
              </>
            ) : section === "Esercitati" ? (
              <>
                <div className="journey-toolbar">{batchSelector}</div>
                <m.section
                  className="journey-welcome exercise-welcome"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  <h1>
                    {phase === "exercise" && reviewDeck.length
                      ? "Ripassa le schede del gruppo."
                      : phase === "study" && reviewDeck.length
                        ? "Finisci lo studio per iniziare."
                        : unlearnedCards.length
                          ? "Non hai ancora un gruppo pronto."
                          : "Hai imparato tutte le schede."}
                  </h1>
                  <p>
                    {phase === "exercise" && reviewDeck.length
                      ? "Rispondi scegliendo una frase o scrivendola in giapponese."
                      : phase === "study" && reviewDeck.length
                        ? "Completa lo studio del gruppo per iniziare l’esercitazione."
                        : unlearnedCards.length
                          ? "Crea un gruppo in Studio prima di esercitarti."
                          : "Non ci sono schede da esercitare."}
                  </p>
                  {phase === "exercise" && reviewDeck.length ? (
                    <button
                      className="primary"
                      onClick={() => navigate("/exercise/session")}
                    >
                      <Play size={16} /> Continua l’esercitazione{" "}
                      <ArrowRight size={16} />
                    </button>
                  ) : phase === "study" && reviewDeck.length ? (
                    <button
                      className="primary"
                      onClick={() => navigate("/study/session")}
                    >
                      <BookOpen size={16} /> Vai a Studio{" "}
                      <ArrowRight size={16} />
                    </button>
                  ) : unlearnedCards.length > 0 ? (
                    <button
                      className="primary"
                      onClick={() => navigate("/study")}
                    >
                      <BookOpen size={16} /> Vai a Studio{" "}
                      <ArrowRight size={16} />
                    </button>
                  ) : null}
                </m.section>
              </>
            ) : section === "Impostazioni" ? (
              settingsPage === "data" ? (
                dataSettingsContent
              ) : (
                settingsContent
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
createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <LazyMotion features={domAnimation} strict>
        <App />
      </LazyMotion>
    </MotionConfig>
  </BrowserRouter>,
);
