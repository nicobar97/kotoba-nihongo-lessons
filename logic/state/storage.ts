export function readStorage(key: string, fallback: string): string {
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {}
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function readLessonScrollPositions(): Record<string, number> {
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
