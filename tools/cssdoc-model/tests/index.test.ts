import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { CSSDOC_MODEL_SCHEMA_VERSION } from "@cssdoc/core";
import { buildCssDocModel, writeCssDocModel } from "../src/index.ts";

const FIXTURE = `/**\n * @component widget\n * @modifier -color-danger — Danger.\n */\n.widget {}\n.widget.-color-danger {}`;

test("buildCssDocModel parses one or more generated CSS files with the given convention", () => {
  const dir = mkdtempSync(join(tmpdir(), "cssdoc-model-"));
  const file = join(dir, "generated.css");
  writeFileSync(file, FIXTURE);

  const model = buildCssDocModel([file], { modifierConvention: "rscss" });
  expect(model).toHaveLength(1);
  expect(model[0].name).toBe("widget");
  expect(model[0].modifiers.map((m) => m.name)).toContain("-color-danger");
});

test("writeCssDocModel writes a versioned provider model, creating the destination directory", () => {
  const dir = mkdtempSync(join(tmpdir(), "cssdoc-model-out-"));
  const outPath = join(dir, "nested", "model.json");
  const file = join(dir, "generated.css");
  writeFileSync(file, FIXTURE);
  writeCssDocModel(buildCssDocModel([file]), outPath);
  const written = JSON.parse(readFileSync(outPath, "utf8"));
  expect(written).toMatchObject({
    modelSchemaVersion: CSSDOC_MODEL_SCHEMA_VERSION,
    entries: [{ name: "widget" }],
  });
});
