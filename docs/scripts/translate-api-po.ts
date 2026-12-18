/** Repair missing or suspect docs.api PO entries with the configured translation provider. */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AiTranslationAdapter } from "./api-translation.ts";
import { isPassthroughTranslation } from "@pantoken/translation-adapters";
import {
  assertGeneratedTranslation,
  splitGeneratedScope,
} from "../../tools/translation-adapters/src/generated-values.ts";
import { isWcagReference } from "./api-verbatim.ts";
import {
  LOCALE_VERBATIM_API_PROSE,
  PANTOKEN_VERBATIM_FLAG,
  refreshApiPot,
} from "./refresh-api-pot.ts";
import {
  mergePoWithTemplate,
  patchPoEntries,
  parsePo,
  readCatalog,
  refreshCoverageReports,
  serializePo,
  writeCatalog,
} from "@pantoken/i18n-engine";

const repoRoot = new URL("../../", import.meta.url).pathname;
const locale = process.env.DOCS_TRANSLATION_LOCALE ?? "hu";
const potPath = join(repoRoot, "l10n", "docs.api.pot");
// The drift-fix flow diffs docs/api against the on-disk POT without regenerating it first, so a POT
// that predates new/changed API content would never gain entries for those units — merge would have
// nothing to fill, leaving the drift permanently unfixable. Rebuild it here so it always matches
// the current EN API tree.
if (process.env.DOCS_API_PREPARED !== "1") refreshApiPot();
const path = join(repoRoot, "l10n", locale, "docs.api.po");
const originalCatalog = readCatalog(path) ?? "";
const requestedUnits = process.env.DOCS_TRANSLATION_UNITS
  ? (JSON.parse(process.env.DOCS_TRANSLATION_UNITS) as Array<{ msgctxt?: string; msgid: string }>)
  : undefined;
const selected = requestedUnits
  ? new Set(requestedUnits.map((unit) => `${unit.msgctxt ?? ""}\u0000${unit.msgid}`))
  : undefined;
await mergePoWithTemplate(path, potPath);
const entries = parsePo(readFileSync(path, "utf8"));
const persist = (): void => {
  writeCatalog(
    path,
    selected
      ? patchPoEntries(
          originalCatalog,
          entries.filter(
            (entry) =>
              !entry.obsolete && selected.has(`${entry.msgctxt ?? ""}\u0000${entry.msgid}`),
          ),
        )
      : serializePo(entries),
  );
  refreshCoverageReports(join(repoRoot, "i18n.config.json"));
};
const localeVerbatimSources = new Set(LOCALE_VERBATIM_API_PROSE.get(locale) ?? []);
let markedVerbatim = false;
for (const entry of entries) {
  if (selected && !selected.has(`${entry.msgctxt ?? ""}\u0000${entry.msgid}`)) continue;
  const requiredVerbatim =
    entry.flags.includes(PANTOKEN_VERBATIM_FLAG) ||
    localeVerbatimSources.has(entry.msgid) ||
    isWcagReference(entry.msgid);
  if (
    !entry.obsolete &&
    requiredVerbatim &&
    (entry.msgstr === "" ||
      entry.fuzzy ||
      entry.msgstr.trim().toLowerCase() === entry.msgid.trim().toLowerCase())
  ) {
    entry.msgstr = entry.msgid;
    entry.fuzzy = false;
    entry.flags = entry.flags.filter((flag) => flag !== "fuzzy");
    if (!entry.flags.includes(PANTOKEN_VERBATIM_FLAG))
      entry.flags = [...entry.flags, PANTOKEN_VERBATIM_FLAG];
    markedVerbatim = true;
  }
}
if (markedVerbatim || selected) persist();
const allowsVerbatim = (entry: (typeof entries)[number]): boolean =>
  /^en(?:-|$)/u.test(locale) ||
  entry.flags.includes(PANTOKEN_VERBATIM_FLAG) ||
  localeVerbatimSources.has(entry.msgid) ||
  isWcagReference(entry.msgid);
const needsTranslation = (entry: (typeof entries)[number]): boolean =>
  !entry.obsolete &&
  (entry.msgstr === "" ||
    entry.fuzzy ||
    (!allowsVerbatim(entry) && isPassthroughTranslation(entry.msgid, entry.msgstr)));
const missing = entries.filter(
  (entry) =>
    needsTranslation(entry) &&
    (selected === undefined || selected.has(`${entry.msgctxt ?? ""}\u0000${entry.msgid}`)),
);
const translatedIds = new Set<string>();

if (missing.length > 0) {
  const adapter = new AiTranslationAdapter(locale);
  const byId = new Map(missing.map((entry) => [`${entry.msgctxt ?? ""}\0${entry.msgid}`, entry]));
  const persistChunk = (translations: Record<string, string>): void => {
    for (const [id, value] of Object.entries(translations)) {
      const entry = byId.get(id);
      if (entry === undefined || value.trim() === "") continue;
      const translation = splitGeneratedScope(entry.msgid).prefix + value;
      if (allowsVerbatim(entry) || !isPassthroughTranslation(entry.msgid, translation)) {
        assertGeneratedTranslation(entry.msgid, translation);
        entry.msgstr = translation;
        entry.fuzzy = false;
        entry.flags = entry.flags.filter((flag) => flag !== "fuzzy");
        translatedIds.add(id);
      }
    }
    persist();
  };
  await adapter.translateBatch(
    missing.map((entry) => ({
      id: `${entry.msgctxt ?? ""}\0${entry.msgid}`,
      text: splitGeneratedScope(entry.msgid).text,
    })),
    persistChunk,
  );
}

console.log(
  `${locale}: filled ${translatedIds.size}; remaining ${entries.filter(needsTranslation).length}`,
);
const remainingSelected = entries.filter(
  (entry) =>
    needsTranslation(entry) &&
    (selected === undefined || selected.has(`${entry.msgctxt ?? ""}\u0000${entry.msgid}`)),
);
const available = new Set(
  entries
    .filter((entry) => !entry.obsolete)
    .map((entry) => `${entry.msgctxt ?? ""}\u0000${entry.msgid}`),
);
const unavailable = selected ? [...selected].filter((key) => !available.has(key)) : [];
if (remainingSelected.length > 0 || unavailable.length > 0) {
  const message = `${locale}: ${remainingSelected.length} selected API translation(s) still need review or translation; ${unavailable.length} selected unit(s) absent from the current API catalog`;
  if (process.env.DOCS_TRANSLATION_ALLOW_PARTIAL === "1") {
    console.error(message);
    process.exitCode = 2;
  } else {
    throw new Error(message);
  }
}
