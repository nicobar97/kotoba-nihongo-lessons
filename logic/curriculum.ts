import type {
  LearningCardMeta,
  LearningStage,
  StudyCard,
} from "../data/domain";

// Relative progression inferred from the lesson notes. Checkpoint lessons 15 and 26
// contain practice only and therefore do not create new content bands.
export const practiceCheckpoints: readonly [15, 26] = [15, 26];

export const learningStages: LearningStage[] = [
  {
    id: 1,
    title: "Fondamenta",
    range: "Lezioni 1–14 · esercizi 15",
    start: 1,
    end: 14,
  },
  {
    id: 2,
    title: "Verbi e routine",
    range: "Lezioni 16–25 · esercizi 26",
    start: 16,
    end: 25,
  },
  {
    id: 3,
    title: "Passato e richieste",
    range: "Lezioni 27–34",
    start: 27,
    end: 34,
  },
  {
    id: 4,
    title: "Aggettivi e relazioni",
    range: "Lezioni 35–41",
    start: 35,
    end: 41,
  },
  {
    id: 5,
    title: "Vita quotidiana e viaggi",
    range: "Lezioni 42–49",
    start: 42,
    end: 49,
  },
  {
    id: 6,
    title: "Opinioni e discorso",
    range: "Lezioni 50–51",
    start: 50,
    end: 51,
  },
];

const fallbackLesson: Record<string, number> = {
  "01_frase_nominale_e_particelle": 1,
  "02_domande_e_dimostrativi": 3,
  "03_tempo_date_orari": 6,
  "04_verbi_base_masu": 16,
  "05_forme_utili": 27,
  "06_aggettivi": 35,
  "01_persone_paesi_professioni_famiglia": 1,
  "02_numeri_contatori_prezzi": 6,
  "03_luoghi_oggetti_casa_negozio": 8,
  "04_cibo_bevande_ristorante": 23,
  "05_viaggi_trasporti_tempo_libero": 20,
  kanji_per_tema: 51,
};

const normalize = (value: string): string =>
  value
    .normalize("NFKC")
    .replace(/（[^）]*）|\([^)]*\)/g, "")
    .replace(/[\s、。・（）()「」『』【】〈〉《》…！？!?.,:：—〜～\-]/g, "")
    .toLowerCase();

function difficultyOf(
  card: StudyCard,
  lesson: number,
): Pick<LearningCardMeta, "difficulty" | "scriptLoad"> {
  const text = card.jp || "";
  const clauses = (
    text.match(
      /と思います|と言いました|たことがあります|ことができます|ので|ながら|けれど|から/g,
    ) || []
  ).length;
  const kanji = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  const scriptLoad =
    kanji >= 3 ? "kanji" : /[ァ-ヺ]/.test(text) ? "katakana" : "kana";
  let score = lesson >= 42 ? 2 : lesson >= 16 ? 1 : 0;
  if (clauses >= 2 || (clauses === 1 && text.length > 18)) score += 1;
  if (card.type === "grammatica" && text.length > 26) score += 1;
  if (kanji >= 5) score += 1;
  const difficulty =
    score >= 3 ? "Difficile" : score >= 1 ? "Intermedio" : "Facile";
  return { difficulty, scriptLoad };
}

export function annotateLearningCards(
  cards: readonly StudyCard[],
  noteFiles: Record<string, string>,
): Map<StudyCard, LearningCardMeta> {
  const lessons = Object.entries(noteFiles)
    .map(([path, text]) => {
      const match = path.match(/\/(\d+)_/);
      return match ? { number: Number(match[1]), text: normalize(text) } : null;
    })
    .filter(
      (lesson): lesson is { number: number; text: string } => lesson !== null,
    )
    .sort((a, b) => a.number - b.number);

  return new Map(
    cards.map((card) => {
      const text = normalize(card.jp);
      const found =
        text.length >= 2
          ? lessons.find((lesson) => lesson.text.includes(text))
          : null;
      const lesson = found?.number ?? fallbackLesson[card.source] ?? 51;
      const stage =
        learningStages.find(
          (item) => lesson >= item.start && lesson <= item.end,
        ) || learningStages[learningStages.length - 1]!;
      return [card, { lesson, stage, ...difficultyOf(card, lesson) }];
    }),
  );
}
