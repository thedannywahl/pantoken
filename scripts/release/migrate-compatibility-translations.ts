import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NON_ROOT_LOCALES } from "../../docs/.vitepress/i18n.ts";
import {
  parsePo,
  serializePo,
  writeCatalog,
  type PoEntry,
} from "../../tools/i18n-engine/src/po.ts";
import { generatedFileMarkdown } from "../../tools/translation-adapters/src/generated-values.ts";
import {
  compatibilityMarkdown,
  compatibilityUnits,
  migrateCompatibilityTranslation,
  renderCompatibility,
  reuseCompatibilityRows,
} from "../../tools/translation-adapters/src/compatibility-markdown.ts";
import { runAsMain } from "./cli.ts";

const root = join(import.meta.dirname, "../..");

interface MigrationCatalog {
  locale: string;
  path: string;
  catalog: string;
  legacy?: { source: string; catalog: string };
}

interface MigrationPlan {
  pending: Array<{ path: string; content: string }>;
  incomplete: string[];
}

/** Prepare new row entries without modifying existing catalog records. */
export function migrateCompatibilityCatalog(
  catalog: string,
  source: string,
  legacy?: { source: string; catalog: string },
): { catalog: string; missing: number } {
  const entries = parsePo(catalog);
  const page = compatibilityMarkdown(source);
  const translations = new Map(
    entries
      .filter((entry) => !entry.obsolete && !entry.fuzzy && entry.msgstr !== "")
      .map((entry) => [entry.msgid, entry.msgstr]),
  );
  const addReviewed = (oldSource: string, oldEntries: readonly PoEntry[]): void => {
    const template = generatedFileMarkdown(oldSource).template;
    const entry = oldEntries.find(
      (item) => !item.obsolete && !item.fuzzy && item.msgid === template && item.msgstr !== "",
    );
    if (!entry) return;
    for (const [key, value] of migrateCompatibilityTranslation(oldSource, entry.msgstr)) {
      if (!translations.has(key)) translations.set(key, value);
    }
  };
  addReviewed(source, entries);
  if (legacy) addReviewed(legacy.source, parsePo(legacy.catalog));
  reuseCompatibilityRows(page, translations);
  const active = new Map(
    entries.filter((entry) => !entry.obsolete).map((entry) => [entry.msgid, entry]),
  );
  const additions: PoEntry[] = [];
  let missing = 0;
  for (const key of new Set(compatibilityUnits(page))) {
    const existing = active.get(key);
    if (existing) {
      if (existing.fuzzy || existing.msgstr === "") missing++;
      continue;
    }
    const msgstr = translations.get(key);
    if (msgstr === undefined) {
      missing++;
      continue;
    }
    additions.push({
      msgid: key,
      msgstr,
      references: ["compatibility.md"],
      flags: ["no-c-format"],
      fuzzy: false,
      obsolete: false,
    });
  }
  if (missing === 0)
    renderCompatibility(page, (unit) => {
      const translation = translations.get(unit);
      if (translation === undefined) throw new Error("Missing compatibility translation");
      return translation;
    });
  if (additions.length === 0) return { catalog, missing };
  const separator = catalog.endsWith("\n\n") ? "" : catalog.endsWith("\n") ? "\n" : "\n\n";
  return {
    catalog: catalog + separator + serializePo(additions).split("\n\n").slice(1).join("\n\n"),
    missing,
  };
}

/** Separate catalog changes from incomplete translations before applying writes. */
export function planCompatibilityTranslationMigration(
  source: string,
  catalogs: readonly MigrationCatalog[],
): MigrationPlan {
  const pending: MigrationPlan["pending"] = [];
  const incomplete: string[] = [];
  for (const { locale, path, catalog, legacy } of catalogs) {
    const result = migrateCompatibilityCatalog(catalog, source, legacy);
    if (result.missing) incomplete.push(`${locale}: ${result.missing} unit(s)`);
    if (result.catalog !== catalog) pending.push({ path, content: result.catalog });
  }
  return { pending, incomplete };
}

/** Parse the migration mode and optional immutable source references. */
export function parseMigrationArguments(args: readonly string[]): {
  mode: "--check" | "--write";
  sourceRef?: string;
  catalogRef?: string;
} {
  const [mode, sourceRef, catalogRef] = args;
  if (
    (mode !== "--check" && mode !== "--write") ||
    (args.length !== 1 && (args.length !== 3 || !sourceRef || !catalogRef))
  )
    throw new Error(
      "Usage: migrate-compatibility-translations.ts --check|--write [source-ref catalog-ref]",
    );
  return { mode, sourceRef, catalogRef };
}

interface LegacyMigrationContext {
  source: string;
  catalogRef: string;
}

function readLegacyContext(
  rootPath: string,
  args: { sourceRef?: string; catalogRef?: string },
): LegacyMigrationContext | undefined {
  if (args.sourceRef === undefined || args.catalogRef === undefined) return undefined;
  return {
    source: execFileSync("git", ["show", `${args.sourceRef}:docs/compatibility.md`], {
      cwd: rootPath,
      encoding: "utf8",
    }),
    catalogRef: args.catalogRef,
  };
}

function loadLegacyCatalog(
  rootPath: string,
  locale: string,
  context: LegacyMigrationContext,
): NonNullable<MigrationCatalog["legacy"]> {
  return {
    source: context.source,
    catalog: execFileSync("git", ["show", `${context.catalogRef}:l10n/${locale}/docs.guides.po`], {
      cwd: rootPath,
      encoding: "utf8",
      maxBuffer: 20_000_000,
    }),
  };
}

function loadMigrationCatalogs(
  rootPath: string,
  locales: readonly string[],
  legacyContext?: LegacyMigrationContext,
): MigrationCatalog[] {
  const catalogs: MigrationCatalog[] = [];
  for (const locale of locales) {
    const path = join(rootPath, "l10n", locale, "docs.guides.po");
    const catalog = readFileSync(path, "utf8");
    const legacy = legacyContext ? loadLegacyCatalog(rootPath, locale, legacyContext) : undefined;
    catalogs.push({ locale, path, catalog, ...(legacy === undefined ? {} : { legacy }) });
  }
  return catalogs;
}

function writePendingCatalogs(
  mode: "--check" | "--write",
  pending: MigrationPlan["pending"],
): void {
  if (mode === "--write") {
    for (const file of pending) writeCatalog(file.path, file.content);
  }
}

function reportMigration(mode: "--check" | "--write", plan: MigrationPlan): void {
  const action = mode === "--write" ? "updated" : "need updating";
  console.log(`Compatibility migration: ${plan.pending.length} catalog(s) ${action}`);
  if (mode === "--check" && plan.pending.length) process.exitCode = 1;
}

function completeMigration(mode: "--check" | "--write", plan: MigrationPlan): void {
  if (plan.incomplete.length)
    throw new Error(`Missing reviewed compatibility translations:\n${plan.incomplete.join("\n")}`);
  writePendingCatalogs(mode, plan.pending);
  reportMigration(mode, plan);
}

async function runMigration(): Promise<void> {
  const args = parseMigrationArguments(process.argv.slice(2));
  const source = readFileSync(join(root, "docs/compatibility.md"), "utf8");
  const legacy = readLegacyContext(root, args);
  const catalogs = loadMigrationCatalogs(root, NON_ROOT_LOCALES, legacy);
  const plan = planCompatibilityTranslationMigration(source, catalogs);
  completeMigration(args.mode, plan);
}

runAsMain(import.meta.url, runMigration);
