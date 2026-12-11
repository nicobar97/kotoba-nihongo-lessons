import { createElement } from "react";
import type { ReactNode } from "react";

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
export function parseLessonMarkdown(
  text: string,
  lessonId: number,
  hideTranslations: boolean,
): ReactNode[] {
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
        id = `lesson-${lessonId}-${heading++}-${title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-")}`,
        Tag = `h${depth}` as keyof React.JSX.IntrinsicElements;
      blocks.push(createElement(Tag, { key: id, id }, inlineText(title, id)));
      i++;
      continue;
    }
    const standaloneTranslation = t.match(/^—\s+(.+)$/);
    if (standaloneTranslation) {
      blocks.push(
        <p
          key={`translation-${i}`}
          className="note-translation note-translation-block"
          aria-hidden={hideTranslations}
        >
          {hideTranslations ? (
            <span className="translation-hidden">••••••</span>
          ) : (
            inlineText(standaloneTranslation[1]!, `translation-${i}`)
          )}
        </p>,
      );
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
      !/^—\s+.+$/.test(lines[i]!.trim()) &&
      !(
        /^(.+?)\s+(?:—|–|=)\s+(.+)$/.test(lines[i]!.trim()) &&
        /[ぁ-ゟ゠-ヿ一-龯]/u.test(lines[i]!.trim().split(/\s+(?:—|–|=)\s+/)[0]!)
      )
    )
      paragraph.push(lines[i++]!.trim());
    blocks.push(
      <p key={`p-${i}`}>{inlineText(paragraph.join(" "), `p-${i}`)}</p>,
    );
  }
  return blocks;
}
