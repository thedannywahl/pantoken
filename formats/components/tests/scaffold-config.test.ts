import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { CssDocConfigFile, loadProject } from "@cssdoc/config";
import { parseCssDocs, toJson } from "@cssdoc/core";
import { expect, test } from "vite-plus/test";

test("scaffold cssdoc configs load the published Pantoken files", () => {
  const root = resolve(import.meta.dirname, "../../..");
  for (const template of [
    "packages/scaffold/templates/cssdoc.json.tmpl",
    "packages/scaffold-base/templates/cssdoc.jsonc.tmpl",
  ]) {
    expect(existsSync(join(root, template.slice(0, -".tmpl".length)))).toBe(false);
    const dir = mkdtempSync(join(tmpdir(), "pantoken-cssdoc-scaffold-"));
    try {
      const dist = join(dir, "node_modules/@pantoken/pantoken/dist");
      mkdirSync(dist, { recursive: true });
      copyFileSync(
        join(root, "packages/pantoken/src/cssdoc-base.json"),
        join(dist, "cssdoc-base.json"),
      );
      writeFileSync(
        join(dist, "model.json"),
        toJson(parseCssDocs("/** @component widget - A widget. */\n.widget {}")),
      );
      const config = join(dir, "cssdoc.jsonc");
      writeFileSync(config, readFileSync(join(root, template)));
      const project = loadProject(CssDocConfigFile.loadFile(config));
      expect(project.messages).toEqual([]);
      expect(project.providers.get("pantoken")?.sources.length).toBeGreaterThan(0);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

test.each([
  "formats/components/dist/model.json",
  "packages/pantoken/dist/model.json",
  "plugins/pantoken/custom-components/dist/model.json",
  "plugins/pantoken/layouts/dist/model.json",
])("loads the generated provider model %s", (modelPath) => {
  const root = resolve(import.meta.dirname, "../../..");
  const dir = mkdtempSync(join(tmpdir(), "pantoken-cssdoc-provider-"));
  try {
    copyFileSync(join(root, modelPath), join(dir, "model.json"));
    const config = join(dir, "cssdoc.jsonc");
    writeFileSync(
      config,
      JSON.stringify({
        configVersion: 1,
        providers: [{ id: "pantoken", path: "./model.json" }],
      }),
    );
    const project = loadProject(CssDocConfigFile.loadFile(config));
    expect(project.messages).toEqual([]);
    expect(project.providers.get("pantoken")?.sources.length).toBeGreaterThan(0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
