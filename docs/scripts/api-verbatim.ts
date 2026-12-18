import { GLOSSARY_TERMS } from "./glossary.ts";

/** WCAG references contain identifiers, not prose to translate. */
export const isWcagReference = (source: string): boolean =>
  /^WCAG 2\.\d+ \d+\.\d+\.\d+(?:,\s*\d+\.\d+\.\d+)*$/u.test(source.trim());

const glossaryText = new Set(GLOSSARY_TERMS.map(({ term }) => term));
const isAsciiLetter = (char: string): boolean =>
  (char >= "A" && char <= "Z") || (char >= "a" && char <= "z");
const isIdentifierChar = (char: string): boolean =>
  isAsciiLetter(char) || (char >= "0" && char <= "9") || char === "_" || char === "$";
const isIdentifierSegmentChar = (char: string): boolean => isIdentifierChar(char) || char === "-";
const isIdentifierStart = (char: string): boolean =>
  isAsciiLetter(char) || char === "_" || char === "$";
const identifierEnd = (
  value: string,
  start: number,
  accepts: (char: string) => boolean,
): number => {
  let index = start;
  while (index < value.length && accepts(value[index])) index += 1;
  return index;
};
const isCodeShapedIdentifier = (value: string): boolean => {
  if (!isIdentifierStart(value[0])) return false;
  let index = identifierEnd(value, 1, isIdentifierChar);
  while ([".", "-"].includes(value[index])) {
    const segmentStart = index + 1;
    index = identifierEnd(value, segmentStart, isIdentifierSegmentChar);
    if (index === segmentStart) return false;
  }
  return /^(?:\(\))?\??$/u.test(value.slice(index));
};

/** TypeDoc readonly type declarations contain code, not prose. */
export const isVerbatimApiDeclaration = (source: string): boolean => {
  const text = source.trim();
  return (
    /^readonly\s+`[^`]+`(?:\[\])?$/u.test(text) ||
    /^readonly\s+\[`[^`]+`\]\([^)]+\)\[\](?:\s*=\s*`[^`]+`)?$/u.test(text)
  );
};

/** API declarations and code-shaped fragments that must not be translated. */
export const isRequiredVerbatimApiUnit = (source: string): boolean => {
  const text = source.trim();
  if (isWcagReference(text)) return true;
  const withoutListMarker = text.replace(/^(?:-|\*)\s+/u, "");
  const unwrapped = withoutListMarker.replace(/^\*\*(.+)\*\*$/u, "$1");
  if (unwrapped === "Token") return true;
  if (/^(?:https?:\/\/|www\.)\S+$/iu.test(unwrapped)) return true;
  if (/^\*\*Source:\*\*\s+\[[^\]]+\]\(https?:\/\//u.test(text)) return true;
  if (/^@(?:import|supports|media|scope)\b/u.test(unwrapped)) return true;
  if (/^(?:--[a-z][\w-]*|[a-z-]+):\s*[^\n]+\.?$/iu.test(unwrapped)) return true;
  if (isVerbatimApiDeclaration(unwrapped)) return true;
  return !glossaryText.has(unwrapped) && isCodeShapedIdentifier(unwrapped);
};
