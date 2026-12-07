import { matchPath } from "react-router-dom";
import type { Lesson } from "../data/domain";
import type { LearningPhase } from "../logic/state/types";

export { type SectionName, type SettingsPage } from "../views/types";
import type { SectionName, SettingsPage } from "../views/types";

export type RouteResolution =
  | { kind: "landing" }
  | { kind: "redirect"; to: string }
  | { kind: "study-session" }
  | { kind: "exercise-session" }
  | { kind: "lesson"; lesson: Lesson }
  | { kind: "section"; section: SectionName; settingsPage: SettingsPage };

const sectionRoutes: Array<[string, SectionName]> = [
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

function settingsPageForPath(path: string): SettingsPage {
  if (path === "/settings/themes") return "themes";
  if (path === "/settings/data") return "data";
  if (path === "/settings/about") return "about";
  return "menu";
}

export function resolveRoute(
  path: string,
  phase: LearningPhase,
  sessionDeckSize: number,
  reviewDeckSize: number,
  lessons: readonly Lesson[],
): RouteResolution {
  if (path === "/" || path === "/home") return { kind: "landing" };
  if (path === "/review") return { kind: "redirect", to: "/study" };
  if (path === "/session") {
    return {
      kind: "redirect",
      to: phase === "study" ? "/study/session" : "/exercise/session",
    };
  }
  if (path === "/review/session") {
    return { kind: "redirect", to: "/study/session" };
  }
  if (path === "/exercise/session") {
    if (!sessionDeckSize) {
      return {
        kind: "redirect",
        to: phase === "complete" ? "/study" : "/exercise",
      };
    }
    if (phase !== "exercise") {
      return { kind: "redirect", to: "/study/session" };
    }
    return { kind: "exercise-session" };
  }
  if (path === "/study/session") {
    return reviewDeckSize
      ? { kind: "study-session" }
      : { kind: "redirect", to: "/study" };
  }

  const lessonMatch = matchPath(
    { path: "/lessons/:lessonId", end: true },
    path,
  );
  if (lessonMatch) {
    const lesson = lessons.find(
      (item) => String(item.n) === lessonMatch.params.lessonId,
    );
    return lesson
      ? { kind: "lesson", lesson }
      : { kind: "redirect", to: "/lessons" };
  }

  const route = sectionRoutes.find(([routePath]) => routePath === path);
  if (!route) return { kind: "redirect", to: "/study" };
  return {
    kind: "section",
    section: route[1],
    settingsPage: settingsPageForPath(path),
  };
}
