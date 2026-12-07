import type { Lesson } from "./domain";

export const lessonNotes = import.meta.glob<string>("./lessons/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export function getLessonContent(lesson: Lesson): string {
  const key = Object.keys(lessonNotes).find((path) =>
    path.includes(String(lesson.n).padStart(2, "0") + "_"),
  );
  return key ? (lessonNotes[key] ?? "") : "";
}
