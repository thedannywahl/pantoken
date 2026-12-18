/** Render a prepared content space without translating or creating a source-locale tree. */
import { join } from "node:path";
import { contentLocales, loadConfig, runRenderContent } from "@pantoken/i18n-engine";

const root = join(import.meta.dirname, "../..");
const config = loadConfig(join(root, "i18n.config.json"));
const space = process.argv[2];
if (!space || config.spaces[space]?.kind !== "content" || space === "docs.api")
  throw new Error(`Expected a non-API content space, got "${space}"`);

for (const locale of contentLocales(config, root, space)) {
  if (locale === config.source) continue;
  const result = await runRenderContent(config, root, space, locale);
  console.log(`${space} (${locale}): rendered ${result.filesWritten.length} file(s)`);
}
