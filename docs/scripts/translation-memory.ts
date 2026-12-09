/**
 * A content-addressed translation memory plus the batch driver both locale pipelines share.
 *
 * The pipelines used to re-translate every file on every run — one `claude -p` spawn per API
 * markdown file and per sidebar label. This module cuts that to the diff: each translatable unit is
 * keyed by a hash of its source text, so unchanged content is served from a committed cache and only
 * new or edited units reach the adapter. API catalogs use PO entries keyed by kind and source. Small units (sidebar labels) are objectified into a single
 * batched request; large markdown is translated per file on a miss to keep fidelity.
 *
 * The flow is: diff (hash vs. cache) → objectify (batch the misses) → translate → destructure (map
 * results back by hash) → save (prune to the units seen this run, write the catalog). API cache hits
 * require active, non-fuzzy prose entries; stale translations stay misses until reviewed or translated.
 *
 * @module
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  isPassthroughTranslation,
  resolveVerbatimAction,
  TranslationMemory as SharedTranslationMemory,
  sha256,
  type VerbatimPolicy,
} from "@pantoken/translation-adapters";
import type { TranslationAdapter } from "./api-translation.ts";
import { GLOSSARY_TERMS } from "./glossary.ts";
import {
  parsePo,
  readCatalog,
  refreshCoverageReports,
  serializePo,
  writeCatalog,
  type PoEntry,
} from "@pantoken/i18n-engine";
import {
  assertGeneratedTranslation,
  splitGeneratedScope,
} from "../../tools/translation-adapters/src/generated-values.ts";

/** Match a translation's trailing-newline shape to its source string. */
export function alignTrailingNewline(source: string, translation: string): string {
  if (translation === "") return translation;
  return translation.replace(/\n+$/u, "") + (/\n+$/u.exec(source)?.[0] ?? "");
}

/**
 * A translatable unit. `markdown` is translated per file (whole-file, e.g. guides); `text` (short
 * labels) and `prose` (block-level API/cssdoc prose) units are batched together into one request.
 */
export interface TranslationUnit {
  kind: "markdown" | "text" | "prose";
  source: string;
  /** Only used to label markdown units in adapter prompts/logs. */
  filePath?: string;
}

/** The cache directory (committed — it's the reusable translation memory, not a build artifact). */
const cacheDir = join(import.meta.dirname, "..", "i18n-cache");

/**
 * Marks a stored translation that is deliberately byte-identical to its English source — a cognate
 * the translator really did return ("Interfaces" in French). Without it the passthrough guard would
 * reject the cached value on every later run and pay to retranslate it forever.
 */
const VERBATIM_FLAG = "pantoken-verbatim";
const GLOSSARY_TEXT = new Set(GLOSSARY_TERMS.map(({ term }) => term));

/** The stable content key for a unit: `sha256(kind \0 source)`, hex. */
export function keyFor(kind: string, source: string): string {
  return sha256(`${kind}\0${source}`);
}

/** The JSON-backend companion key recording that a unit's stored value is a deliberate passthrough. */
function verbatimKey(kind: string, source: string): string {
  return `${VERBATIM_FLAG}\0${keyFor(kind, source)}`;
}

/** Docs facade: `(kind, source)` API over JSON memory, or PO memory for the API surface. */
export class TranslationMemory {
  private readonly _mem?: SharedTranslationMemory;
  private readonly _poEntries?: PoEntry[];
  private readonly _poByKey?: Map<string, PoEntry>;
  private readonly _obsoletePoByKey?: Map<string, PoEntry>;
  private readonly _poPath?: string;
  private _poHits = 0;
  get path(): string {
    return this._mem?.path ?? this._poPath!;
  }
  get hits(): number {
    return this._mem?.hits ?? this._poHits;
  }
  misses = 0;

  private constructor(
    mem: SharedTranslationMemory | undefined,
    poPath?: string,
    poEntries?: PoEntry[],
  ) {
    this._mem = mem;
    this._poPath = poPath;
    this._poEntries = poEntries;
    this._obsoletePoByKey = poEntries
      ? new Map(
          poEntries
            .filter((entry) => entry.obsolete)
            .map((entry) => [`${entry.msgctxt ?? ""}\0${entry.msgid}`, entry]),
        )
      : undefined;
    this._poByKey = poEntries
      ? new Map(
          poEntries
            // Structural terms are omitted from the API POT, so msgmerge archives their
            // translations even while the glossary still uses them. Prose stays active-only.
            .filter(
              (entry) =>
                !entry.obsolete ||
                (entry.msgctxt === "docs.api:text" && GLOSSARY_TEXT.has(entry.msgid)),
            )
            .sort((a, b) => Number(b.obsolete) - Number(a.obsolete))
            .map((entry) => [`${entry.msgctxt ?? ""}\0${entry.msgid}`, entry]),
        )
      : undefined;
  }

  /** Load (or start) the memory for a docs namespace. The API namespace uses a PO catalog. */
  static load(locale: string, namespace: string): TranslationMemory {
    if (namespace === "api") {
      const poPath = join(import.meta.dirname, "..", "..", "l10n", locale, "docs.api.po");
      return new TranslationMemory(undefined, poPath, parsePo(readCatalog(poPath) ?? ""));
    }
    const path = join(cacheDir, `${locale}.${namespace}.json`);
    return new TranslationMemory(
      SharedTranslationMemory.open(path, { prune: namespace !== "api" }),
    );
  }

  get(kind: string, source: string): string | undefined {
    // DOCS_TRANSLATION_FORCE turns every lookup into a miss, so `:force` really does retranslate.
    if (process.env.DOCS_TRANSLATION_FORCE === "1") return undefined;
    if (this._poByKey) {
      const entry = this._poByKey.get(`docs.api:${kind}\0${source}`);
      const translation = entry && !entry.fuzzy ? entry.msgstr : undefined;
      if (translation !== undefined && translation !== "")
        assertGeneratedTranslation(source, translation);
      if (translation) this._poHits++;
      return translation || undefined;
    }
    const translation = this._mem!.get(keyFor(kind, source));
    if (translation !== undefined) assertGeneratedTranslation(source, translation);
    return translation;
  }

  set(kind: string, source: string, translation: string, options?: { verbatim?: boolean }): void {
    assertGeneratedTranslation(source, translation);
    const verbatim = options?.verbatim === true;
    if (this._poByKey) {
      this.setPoTranslation(kind, source, translation, verbatim);
    } else {
      this._mem!.set(keyFor(kind, source), translation);
      if (verbatim) this._mem!.set(verbatimKey(kind, source), "1");
    }
    this.misses++;
  }

  private setPoTranslation(
    kind: string,
    source: string,
    translation: string,
    verbatim: boolean,
  ): void {
    const key = `docs.api:${kind}\0${source}`;
    let entry = this._poByKey!.get(key) ?? this._obsoletePoByKey!.get(key);
    if (!entry) {
      entry = {
        msgid: source,
        msgstr: "",
        msgctxt: `docs.api:${kind}`,
        references: [],
        flags: [],
        fuzzy: false,
        obsolete: false,
      };
      this._poEntries!.push(entry);
    }
    entry.obsolete = false;
    this._poByKey!.set(key, entry);
    this._obsoletePoByKey!.delete(key);
    entry.msgstr = alignTrailingNewline(source, translation);
    entry.fuzzy = false;
    const flags = new Set(entry.flags);
    flags.delete("fuzzy");
    if (verbatim) flags.add(VERBATIM_FLAG);
    entry.flags = [...flags];
  }

  /** True when the stored translation for `source` was deliberately accepted as identical to English. */
  isVerbatim(kind: string, source: string): boolean {
    if (this._poByKey) {
      return (
        this._poByKey.get(`docs.api:${kind}\0${source}`)?.flags.includes(VERBATIM_FLAG) === true
      );
    }
    const key = verbatimKey(kind, source);
    if (!this._mem!.has(key)) return false;
    // Re-set rather than get: marks the marker used (so pruning keeps it) without counting a hit.
    this._mem!.set(key, "1");
    return true;
  }

  save(): void {
    if (this._poEntries && this._poPath) {
      mkdirSync(dirname(this._poPath), { recursive: true });
      writeCatalog(this._poPath, serializePo(this._poEntries));
      refreshCoverageReports(join(import.meta.dirname, "..", "..", "i18n.config.json"));
    } else this._mem!.save();
  }
}

/**
 * Translate a set of units against the memory. Returns a map keyed by `keyFor(kind, source)` so
 * callers can look up each unit's translation (identical sources collapse to one entry).
 *
 * Diff: cache hits are served immediately. Objectify + translate: `text` misses are deduped and sent
 * to {@link TranslationAdapter.translateBatch} in one request; `markdown` misses are translated per
 * file. Destructure + save: results are written back into the memory keyed by content hash.
 */
export interface TranslateOptions {
  /**
   * Persist the memory after each markdown miss, so a long run (e.g. hundreds of API files) is
   * resumable: if a translation fails partway, the completed work is already saved and a re-run
   * serves it from cache. Off by default.
   */
  autosave?: boolean;
  /**
   * Bypass the cache entirely: every unit is retranslated (and its cached value overwritten) even
   * when an unchanged cache hit already exists. Use this to force a fresh pass over already-cached
   * content (e.g. after fixing an adapter bug that produced bad translations). Defaults to the
   * `DOCS_TRANSLATION_FORCE` environment variable (`"1"` → `true`), so every caller —
   * `translate-guides.ts`, `translate-chrome.ts`, `translate-demos.ts`,
   * `build-api-locales.ts` — honors it without a code change.
   */
  force?: boolean;
  /**
   * Source strings allowed to legitimately match their translation verbatim (e.g. a code sample or
   * proper noun repeated across locales). Exempt from the passthrough guard: identical output for
   * these is cached normally, never stripped or warned about.
   */
  verbatimSources?: ReadonlySet<string>;
  /** Source strings copied directly into the result/cache without invoking the translation adapter. */
  requiredVerbatimSources?: ReadonlySet<string>;
  /** Fallback policy for source-identical translations by locale. */
  defaultVerbatim?: VerbatimPolicy;
  /** Locale resolved against {@link defaultVerbatim}. */
  locale?: string;
}

/** True when an identical source value is explicitly allowed by the translation options. */
function allowsVerbatim(source: string, options: TranslateOptions): boolean {
  return (
    options.requiredVerbatimSources?.has(source) === true ||
    options.verbatimSources?.has(source) === true ||
    (options.locale !== undefined &&
      resolveVerbatimAction(options.defaultVerbatim, options.locale) === "allow")
  );
}

/** Format optional locale and source provenance for a translation diagnostic. */
function translationContext(unit: TranslationUnit, options: TranslateOptions): string {
  const context = [options.locale, unit.filePath].filter((value) => value !== undefined).join(" ");
  return context === "" ? "" : ` [${context}]`;
}

function storeRequiredVerbatim(memory: TranslationMemory, unit: TranslationUnit): void {
  const cached = memory.get(unit.kind, unit.source);
  if (cached !== unit.source || !memory.isVerbatim(unit.kind, unit.source)) {
    memory.set(unit.kind, unit.source, unit.source, { verbatim: true });
  }
}

function isApprovedCacheValue(
  memory: TranslationMemory,
  unit: TranslationUnit,
  cached: string,
  options: TranslateOptions,
): boolean {
  return (
    allowsVerbatim(unit.source, options) ||
    memory.isVerbatim(unit.kind, unit.source) ||
    !isPassthroughTranslation(unit.source, cached)
  );
}

function cachedTranslation(
  memory: TranslationMemory,
  unit: TranslationUnit,
  options: TranslateOptions,
): string | undefined {
  const cached = memory.get(unit.kind, unit.source);
  if (cached === undefined) return undefined;
  if (isApprovedCacheValue(memory, unit, cached, options)) return cached;
  console.warn(
    `  !${translationContext(unit, options)} cached ${unit.kind} translation for ${JSON.stringify(splitGeneratedScope(unit.source).text.slice(0, 40))} looks untranslated; retranslating`,
  );
  return undefined;
}

function autosaveMemory(memory: TranslationMemory, options: TranslateOptions): void {
  if (options.autosave) memory.save();
}

/**
 * Serve cache hits straight into `result` and return the deduped misses — one unit per unseen content
 * key, so an identical string (e.g. a repeated sidebar label) translates once. With `force`, every
 * cache lookup is skipped so every unit comes back as a miss instead.
 */
function diffAgainstCache(
  memory: TranslationMemory,
  units: readonly TranslationUnit[],
  result: Map<string, string>,
  force: boolean,
  options: TranslateOptions,
): TranslationUnit[] {
  const unique = new Map<string, TranslationUnit>();
  for (const unit of units) {
    const key = keyFor(unit.kind, unit.source);
    if (options.requiredVerbatimSources?.has(unit.source) === true) {
      storeRequiredVerbatim(memory, unit);
      result.set(key, unit.source);
      continue;
    }
    const cached = force ? undefined : cachedTranslation(memory, unit, options);
    if (cached !== undefined) {
      result.set(key, cached);
      continue;
    }
    if (!unique.has(key)) unique.set(key, unit);
  }
  return [...unique.values()];
}

async function translateMarkdownUnit(
  adapter: TranslationAdapter,
  unit: TranslationUnit,
  options: TranslateOptions,
): Promise<string | undefined> {
  const translated = await adapter.translateMarkdown(unit.source, unit.filePath ?? "");
  if (allowsVerbatim(unit.source, options)) return translated;
  if (!isPassthroughTranslation(unit.source, translated)) return translated;
  console.warn(
    `  ! skipped ${unit.filePath ?? "a markdown unit"}: looks untranslated (identical to source), will retry next run`,
  );
  return undefined;
}

/** Translate each markdown miss per-file into `memory`/`result`; log and skip individual failures. */
async function translateMarkdownMisses(
  adapter: TranslationAdapter,
  memory: TranslationMemory,
  result: Map<string, string>,
  markdownMisses: readonly TranslationUnit[],
  options: TranslateOptions,
): Promise<void> {
  // Markdown: per-file (keeps fidelity; batching large bodies risks the model dropping structure).
  // A single file's failure is logged and skipped rather than aborting the whole run.
  for (const [index, unit] of markdownMisses.entries()) {
    try {
      const translated = await translateMarkdownUnit(adapter, unit, options);
      if (translated === undefined) continue;
      memory.set("markdown", unit.source, translated);
      result.set(keyFor("markdown", unit.source), translated);
      autosaveMemory(memory, options);
      // Markdown misses are per-file network round-trips (slow); log each one so long
      // runs don't sit silently — unlike the batched text/prose path, there's no other
      // progress signal until the whole file set for a locale finishes.
      console.log(
        `  … ${index + 1}/${markdownMisses.length} ${unit.filePath ?? "markdown unit"} translated`,
      );
    } catch (error) {
      console.warn(
        `  ! skipped ${unit.filePath ?? "a markdown unit"}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}

function persistBatchUnit(
  memory: TranslationMemory,
  result: Map<string, string>,
  unit: TranslationUnit,
  value: string,
  options: TranslateOptions,
  adapterProducedChanges: boolean,
): boolean {
  const id = keyFor(unit.kind, unit.source);
  const verbatim = isPassthroughTranslation(unit.source, value);
  if (
    (!adapterProducedChanges || splitGeneratedScope(unit.source).prefix !== "") &&
    !allowsVerbatim(unit.source, options) &&
    verbatim
  ) {
    console.warn(
      `  !${translationContext(unit, options)} ${unit.kind} unit looks untranslated (identical to source), not cached: ${JSON.stringify(splitGeneratedScope(unit.source).text.slice(0, 40))}`,
    );
    result.set(id, unit.source);
    return false;
  }
  memory.set(unit.kind, unit.source, value, { verbatim });
  result.set(id, value);
  return true;
}

/**
 * Translate the batchable (text + prose) misses in one objectified request (fewer round-trips),
 * streaming persistence + progress into `memory`/`result`. With `autosave`, a long cold run stays
 * resumable (a kill keeps completed chunks) and logs progress, instead of writing nothing until the
 * whole batch returns.
 */
async function translateBatchableMisses(
  adapter: TranslationAdapter,
  memory: TranslationMemory,
  result: Map<string, string>,
  batchable: readonly TranslationUnit[],
  options: TranslateOptions,
): Promise<void> {
  if (batchable.length === 0) return;
  const items = batchable.map((u) => ({
    id: keyFor(u.kind, u.source),
    text: splitGeneratedScope(u.source).text,
  }));
  const byId = new Map(items.map((item, index) => [item.id, batchable[index]]));
  const consumed = new Set<string>();
  const persist = (partial: Record<string, string>): void => {
    // The passthrough guard exists to catch an adapter that silently echoes its input. A chunk in
    // which some units did change proves the adapter worked, so an identical unit in it is a real
    // cognate ("Interfaces" in French) and is cached like any translation. The glossary adapter is
    // excluded: it changes known terms and passes the rest through by design, so its passthroughs
    // must stay misses for a later AI run.
    const adapterProducedChanges =
      adapter.translatesProse !== false &&
      Object.entries(partial).some(([id, value]) => {
        const unit = byId.get(id);
        return (
          unit !== undefined &&
          !isPassthroughTranslation(splitGeneratedScope(unit.source).text, value)
        );
      });
    const added = Object.entries(partial).reduce((count, [id, value]) => {
      const unit = byId.get(id);
      if (unit === undefined || consumed.has(id)) return count;
      consumed.add(id);
      return (
        count +
        Number(
          persistBatchUnit(
            memory,
            result,
            unit,
            splitGeneratedScope(unit.source).prefix + value,
            options,
            adapterProducedChanges,
          ),
        )
      );
    }, 0);
    if (added === 0) return; // e.g. the final sweep re-seeing an already-persisted chunk
    autosaveMemory(memory, options);
    if (items.length > 1) {
      console.log(`  … ${consumed.size}/${items.length} labels + prose blocks translated`);
    }
  };

  const batched = adapter.translateBatch
    ? await adapter.translateBatch(items, persist)
    : Object.fromEntries(
        await Promise.all(
          items.map(async (i) => [i.id, await adapter.translateText(i.text)] as const),
        ),
      );
  // Cover adapters that didn't stream through the callback (the per-item fallback above).
  persist(batched);
  // Anything still missing — a chunk that errored out, or a key the model dropped — renders as its
  // source text this run but is NOT cached, so it stays a miss and is retried next run rather than
  // being frozen as English in the committed memory.
  for (const unit of batchable) {
    const key = keyFor(unit.kind, unit.source);
    if (consumed.has(key)) continue;
    consumed.add(key);
    result.set(key, unit.source);
  }
}

/**
 * Translate a set of units, serving cache hits from `memory` and translating the misses through
 * `adapter`. Returns a map from each unit's key to its translated (or passthrough) text.
 *
 * @param adapter - The translation engine for cache misses.
 * @param memory - The persisted translation cache.
 * @param units - The units to translate.
 * @param options - Optional translation settings.
 * @returns A map keyed by each unit's cache key.
 */
export async function translateUnits(
  adapter: TranslationAdapter,
  memory: TranslationMemory,
  units: readonly TranslationUnit[],
  options: TranslateOptions = {},
): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  const force = options.force ?? process.env.DOCS_TRANSLATION_FORCE === "1";

  const misses = diffAgainstCache(memory, units, result, force, options);
  const markdownMisses = misses.filter((u) => u.kind === "markdown");
  const textMisses = misses.filter((u) => u.kind === "text");
  const proseMisses = misses.filter((u) => u.kind === "prose");

  await translateMarkdownMisses(adapter, memory, result, markdownMisses, options);

  // Poison-cache guard: an adapter that can't translate prose (the glossary) would only pass a prose
  // block through near-unchanged. Serve that passthrough into the rendered file, but DON'T cache it —
  // caching it under the prose key would permanently mask the block from a later claude run, since the
  // content hash wouldn't change. It must stay a miss.
  const batchable = [...textMisses];
  if (adapter.translatesProse === false) {
    for (const unit of proseMisses) result.set(keyFor("prose", unit.source), unit.source);
  } else {
    batchable.push(...proseMisses);
  }

  await translateBatchableMisses(adapter, memory, result, batchable, options);

  return result;
}
