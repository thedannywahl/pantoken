/** Keep docs.demos PO catalogs and localized demo assets synchronized. */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
  loadConfig,
  parsePo,
  runExtractMessages,
  runTranslateMessages,
} from "@pantoken/i18n-engine";
import { NON_ROOT_LOCALES, parseRequestedLocales } from "../.vitepress/i18n.ts";
import { listDemoNames, loadDemoI18n, renderDemoI18n } from "./demo-i18n.ts";

const repoRoot = new URL("../../", import.meta.url).pathname;
const docsRoot = join(repoRoot, "docs");
const config = loadConfig(join(repoRoot, "i18n.config.json"));
const names = listDemoNames(join(docsRoot, "demos"));

const renderOnly = process.env.DOCS_TRANSLATION_RENDER_ONLY === "1";
if (!renderOnly) runExtractMessages(config, repoRoot, "docs.demos");
for (const locale of parseRequestedLocales(process.env.DOCS_TRANSLATION_LOCALE, NON_ROOT_LOCALES)) {
  if (!renderOnly) await runTranslateMessages(config, repoRoot, "docs.demos", locale);
  const entries = parsePo(readFileSync(join(repoRoot, "l10n", locale, "docs.demos.po"), "utf8"));
  const translations = new Map(
    entries
      .filter((entry) => entry.msgstr !== "" && entry.msgctxt !== undefined)
      .map((entry) => [entry.msgctxt!, entry.msgstr]),
  );
  const outDir = join(docsRoot, locale, "demos");
  mkdirSync(outDir, { recursive: true });
  const written = new Set<string>();
  for (const name of names) {
    const demo = loadDemoI18n(join(docsRoot, "demos", name));
    const strings = Object.fromEntries(
      Object.entries(demo.strings).map(([key, source]) => {
        const translation = translations.get(`docs.demos:${name}:${key}`);
        if (renderOnly && translation === undefined)
          throw new Error(`${locale}: missing demo translation ${name}:${key}`);
        return [key, translation ?? source];
      }),
    );
    writeFileSync(join(outDir, `${name}.html`), renderDemoI18n(demo.template, strings));
    written.add(`${name}.html`);
    for (const [file, source] of Object.entries(demo.assets)) {
      written.add(`${name}.${file.slice(file.lastIndexOf(".") + 1)}`);
      writeFileSync(
        join(outDir, `${name}.${file.slice(file.lastIndexOf(".") + 1)}`),
        renderDemoI18n(source, strings),
      );
    }
  }
  if (renderOnly)
    for (const file of readdirSync(outDir))
      if (file.endsWith(".html") && !written.has(file)) rmSync(join(outDir, file));
}
