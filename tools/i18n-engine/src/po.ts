/**
 * A minimal gettext PO/POT reader/writer — Phase 2 of the localization-engine plan
 * (`.claude/plans/localization-engine.md`). Handles exactly the subset this engine emits: a header
 * entry, `msgid`/`msgstr` pairs (single- or multi-line quoted strings), `#:` reference comments,
 * `#,` flag comments (fuzzy + our own `no-c-format`), and `#~` obsolete entries. Real merging
 * (fuzzy-matching a reworded English string against its prior translation) is `msgmerge` itself —
 * this module never re-implements that algorithm.
 *
 * @module
 */
import { readFileSync, writeFileSync } from "node:fs";
import { catalogUnitKey } from "./units.ts";

/** One translatable entry. `msgstr` is `""` for an untranslated/obsolete-pending entry. */
export interface PoEntry {
  msgid: string;
  msgstr: string;
  /** Disambiguates a keyed message from a plain (content-addressed) one, e.g. a UI-string key like
   *  `"prevMonth"`. `undefined` for content spaces, which have no stable key of their own. */
  msgctxt?: string;
  /** Repo-relative source locations, e.g. `"docs/guide/getting-started.md:5"`. */
  references: readonly string[];
  /** PO flags, e.g. `["no-c-format", "fuzzy"]`. `fuzzy` is also exposed as {@link PoEntry.fuzzy}. */
  flags: readonly string[];
  /** `msgmerge` marks a reworded-source entry fuzzy so a human/model reviews it before trusting it. */
  fuzzy: boolean;
  /** A `#~` entry: no longer in the source, retained for history (`preserveObsolete`). */
  obsolete: boolean;
}

/** Escape a string for a PO double-quoted literal (backslash, quote, newline, tab). */
export function escapePoString(value: string): string {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replaceAll("\t", "\\t")
    .replaceAll("\n", "\\n");
}

/** Inverse of {@link escapePoString}. */
export function unescapePoString(value: string): string {
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === "\\" && i + 1 < value.length) {
      const next = value[i + 1];
      if (next === "n") {
        out += "\n";
        i += 1;
        continue;
      }
      if (next === "t") {
        out += "\t";
        i += 1;
        continue;
      }
      if (next === '"' || next === "\\") {
        out += next;
        i += 1;
        continue;
      }
    }
    out += value[i];
  }
  return out;
}

/** A quoted-string literal, e.g. `"hello \"world\""` — returns the unescaped content, or `null`. */
function parseQuotedLine(line: string): string | null {
  const match = /^"(.*)"$/su.exec(line.trim());
  return match ? unescapePoString(match[1]) : null;
}

/** Mutable state while scanning one PO entry's lines. */
interface ParseCursor {
  references: string[];
  flags: string[];
  obsolete: boolean;
  field: "none" | "msgctxt" | "msgid" | "msgstr";
  msgctxtParts: string[];
  msgidParts: string[];
  msgstrParts: string[];
}

function freshCursor(): ParseCursor {
  return {
    references: [],
    flags: [],
    obsolete: false,
    field: "none",
    msgctxtParts: [],
    msgidParts: [],
    msgstrParts: [],
  };
}

/** Push `cursor`'s completed entry onto `entries`, skipping the header (empty `msgid`). */
function pushEntry(cursor: ParseCursor, entries: PoEntry[]): void {
  const msgid = cursor.msgidParts.join("");
  if (msgid === "") return;
  entries.push({
    msgid,
    msgstr: cursor.msgstrParts.join(""),
    msgctxt: cursor.msgctxtParts.length > 0 ? cursor.msgctxtParts.join("") : undefined,
    references: cursor.references,
    flags: cursor.flags,
    fuzzy: cursor.flags.includes("fuzzy"),
    obsolete: cursor.obsolete,
  });
}

/** The parts array on `cursor` that a given field's continuation/quoted lines accumulate into. */
function partsFor(cursor: ParseCursor, field: "msgctxt" | "msgid" | "msgstr"): string[] {
  if (field === "msgctxt") return cursor.msgctxtParts;
  if (field === "msgid") return cursor.msgidParts;
  return cursor.msgstrParts;
}

/**
 * Apply one content line (a `#~` obsolete prefix, if any, is already stripped by the caller).
 * Starting a new `msgid` flushes the previous entry into `entries` and returns a fresh cursor,
 * carrying over any pending reference/flag/msgctxt comments and the current obsolete-prefix state.
 */
function applyContentLine(line: string, cursor: ParseCursor, entries: PoEntry[]): ParseCursor {
  for (const field of ["msgctxt", "msgid", "msgstr"] as const) {
    const prefix = `${field} `;
    if (!line.startsWith(prefix)) continue;
    const quoted = parseQuotedLine(line.slice(prefix.length));
    if (field !== "msgid") {
      cursor.field = field;
      if (quoted !== null) partsFor(cursor, field).push(quoted);
      return cursor;
    }
    pushEntry(cursor, entries);
    const next = freshCursor();
    next.references = cursor.references;
    next.flags = cursor.flags;
    next.obsolete = cursor.obsolete;
    next.msgctxtParts = cursor.msgctxtParts;
    next.field = "msgid";
    if (quoted !== null) next.msgidParts.push(quoted);
    return next;
  }
  const quoted = parseQuotedLine(line);
  if (quoted !== null && cursor.field !== "none") partsFor(cursor, cursor.field).push(quoted);
  return cursor;
}

/** Parse PO/POT source text into entries. The header entry (`msgid ""`) is dropped. */
export function parsePo(content: string): PoEntry[] {
  const entries: PoEntry[] = [];
  let cursor = freshCursor();

  for (const rawLine of content.split("\n")) {
    const line = rawLine.trimEnd();
    if (line.trim() === "") {
      pushEntry(cursor, entries);
      cursor = freshCursor();
      continue;
    }
    if (line.startsWith("#:")) {
      cursor.references.push(line.slice(2).trim());
      continue;
    }
    if (line.startsWith("#,")) {
      cursor.flags.push(
        ...line
          .slice(2)
          .split(",")
          .map((f) => f.trim())
          .filter(Boolean),
      );
      continue;
    }
    if (line.startsWith("#~")) {
      cursor.obsolete = true;
      cursor = applyContentLine(line.slice(2).trim(), cursor, entries);
      continue;
    }
    if (line.startsWith("#")) continue; // translator/extracted comment — not modeled
    cursor = applyContentLine(line, cursor, entries);
  }
  pushEntry(cursor, entries);
  return entries;
}

function serializeEntry(entry: PoEntry): string {
  const lines: string[] = [];
  const prefix = entry.obsolete ? "#~ " : "";
  for (const reference of entry.references) lines.push(`#: ${reference}`);
  if (entry.flags.length > 0) lines.push(`#, ${entry.flags.join(", ")}`);
  if (entry.msgctxt !== undefined)
    lines.push(`${prefix}msgctxt "${escapePoString(entry.msgctxt)}"`);
  lines.push(`${prefix}msgid "${escapePoString(entry.msgid)}"`);
  lines.push(`${prefix}msgstr "${escapePoString(entry.msgstr)}"`);
  return lines.join("\n");
}

/** The PO header block every catalog opens with (empty `msgid`, metadata `msgstr`). */
function header(): string {
  const revisionDate = new Date().toISOString().replace("T", " ").slice(0, 16) + "+0000";
  return [
    'msgid ""',
    'msgstr ""',
    '"Project-Id-Version: pantoken\\n"',
    `"PO-Revision-Date: ${revisionDate}\\n"`,
    '"Last-Translator: pantoken localization engine\\n"',
    '"Language-Team: pantoken\\n"',
    '"MIME-Version: 1.0\\n"',
    '"Content-Type: text/plain; charset=UTF-8\\n"',
    '"Content-Transfer-Encoding: 8bit\\n"',
    '"Language: und\\n"',
  ].join("\n");
}

/**
 * Serialize a POT template: one entry per unique `(msgctxt, msgid)` pair (later `references` for a
 * repeat are merged into the first occurrence), each stamped with `defaultFlags` (e.g.
 * `["no-c-format"]` — never `msgid_plural`, see the plan's "PO flags" section).
 */
export function serializePot(
  units: readonly {
    msgid: string;
    reference: string;
    msgctxt?: string;
    flags?: readonly string[];
  }[],
  defaultFlags: readonly string[] = [],
): string {
  const byKey = new Map<
    string,
    { msgid: string; msgctxt?: string; references: string[]; flags: string[] }
  >();
  for (const unit of units) {
    const key = catalogUnitKey(unit);
    const existing = byKey.get(key);
    if (existing) existing.references.push(unit.reference);
    else
      byKey.set(key, {
        msgid: unit.msgid,
        msgctxt: unit.msgctxt,
        references: [unit.reference],
        flags: [...(unit.flags ?? [])],
      });
  }
  const entries = [...byKey.values()].map(({ msgid, msgctxt, references, flags }): PoEntry => ({
    msgid,
    msgctxt,
    msgstr: "",
    references,
    flags: [...defaultFlags, ...flags],
    fuzzy: false,
    obsolete: false,
  }));
  return [header(), ...entries.map(serializeEntry)].join("\n\n") + "\n";
}

/** Serialize a full PO (translations + any preserved obsolete entries), non-header entries only. */
export function serializePo(entries: readonly PoEntry[]): string {
  return [header(), ...entries.map(serializeEntry)].join("\n\n") + "\n";
}

/** Replace exact active units without reformatting unrelated entries or headers. */
export function patchPoEntries(catalog: string, replacements: readonly PoEntry[]): string {
  const pending = new Map(replacements.map((entry) => [catalogUnitKey(entry), entry]));
  const blocks = catalog.split(/(\r?\n(?:[ \t]*\r?\n)+)/u);
  const active = new Set(pending.keys());
  for (const block of blocks) {
    const entry = parsePo(block)[0];
    if (entry && !entry.obsolete) active.add(catalogUnitKey(entry));
  }
  const history = new Map<string, string[]>();
  const remaining = blocks.map((block) => {
    const entry = parsePo(block)[0];
    if (!entry?.obsolete || !active.has(catalogUnitKey(entry))) return block;
    const key = catalogUnitKey(entry);
    const saved = history.get(key) ?? [];
    saved.push(
      "# Obsolete entry preserved before reactivation:",
      ...block
        .replace(/\r?\n$/u, "")
        .split("\n")
        .map((line) => `# ${line}`),
    );
    history.set(key, saved);
    return "";
  });
  const withHistory = (key: string, block: string): string => {
    const saved = history.get(key);
    if (!saved) return block;
    history.delete(key);
    return `${saved.join("\n")}\n${block}`;
  };
  const updated = remaining
    .map((block) => {
      const current = parsePo(block)[0];
      if (!current || current.obsolete) return block;
      const key = catalogUnitKey(current);
      const replacement = pending.get(key);
      if (!replacement) return withHistory(key, block);
      pending.delete(key);
      if (serializeEntry(current) === serializeEntry(replacement)) return withHistory(key, block);
      const comments = block
        .split("\n")
        .filter((line) => line.startsWith("#") && !line.startsWith("#:") && !line.startsWith("#,"));
      return withHistory(
        key,
        [...comments, serializeEntry(replacement)].join("\n") + (block.endsWith("\n") ? "\n" : ""),
      );
    })
    .join("");
  if (pending.size === 0) return updated;
  const base = updated === "" ? `${header()}\n` : updated;
  const separator = base.endsWith("\n\n") ? "" : base.endsWith("\n") ? "\n" : "\n\n";
  return (
    base +
    separator +
    [...pending.values()]
      .map((entry) => withHistory(catalogUnitKey(entry), serializeEntry(entry)))
      .join("\n\n") +
    "\n"
  );
}

const REVISION_DATE_LINE = /^"PO-Revision-Date:[^"]*"$/mu;

/**
 * `path`'s contents, or `undefined` when it doesn't exist. Deliberately reads and handles `ENOENT`
 * rather than asking `existsSync` first: a separate existence check leaves a window in which the
 * file can be created or removed before the read (CWE-367).
 */
export function readCatalog(path: string): string | undefined {
  try {
    return readFileSync(path, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return undefined;
    throw error;
  }
}

/**
 * Write a serialized catalog to `path`, but leave the file alone when `content` differs from it only
 * by the `PO-Revision-Date` {@link header} stamps on every serialization. Re-extracting a catalog is
 * idempotent, so an unconditional write would churn the timestamp — dirtying git and busting the
 * build cache — on every run that changed nothing. Returns whether it wrote.
 */
export function writeCatalog(path: string, content: string): boolean {
  const existing = readCatalog(path);
  if (existing !== undefined) {
    const existingDate = REVISION_DATE_LINE.exec(existing)?.[0];
    if (
      existingDate !== undefined &&
      content.replace(REVISION_DATE_LINE, existingDate) === existing
    )
      return false;
  }
  writeFileSync(path, content);
  return true;
}
