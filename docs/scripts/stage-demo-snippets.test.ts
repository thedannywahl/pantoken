import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vite-plus/test";
import { copyLocalizedDemos } from "./stage-demo-snippets.ts";

test("stages localized demo assets and removes obsolete siblings", () => {
  const root = mkdtempSync(join(tmpdir(), "pantoken-demos-"));
  try {
    const source = join(root, "source");
    const output = join(root, "output");
    mkdirSync(source);
    mkdirSync(output);
    writeFileSync(join(source, "tabs.html"), "<button>Onglet</button>");
    writeFileSync(join(source, "tabs.js"), 'console.log("Onglet");');
    writeFileSync(join(source, "tabs.css"), ".tab { color: red; }");
    writeFileSync(join(source, "calendar.html"), "<div>Calendrier</div>");
    writeFileSync(join(source, "unrelated.js"), "not a demo sibling");
    writeFileSync(join(output, "calendar.js"), "obsolete");

    expect(copyLocalizedDemos(source, output)).toBe(2);
    expect(readFileSync(join(output, "tabs.html"), "utf8")).toBe("<button>Onglet</button>");
    expect(readFileSync(join(output, "tabs.js"), "utf8")).toBe('console.log("Onglet");');
    expect(readFileSync(join(output, "tabs.css"), "utf8")).toBe(".tab { color: red; }");
    expect(() => readFileSync(join(output, "calendar.js"))).toThrowError(/ENOENT/);
    expect(() => readFileSync(join(output, "unrelated.js"))).toThrowError(/ENOENT/);

    rmSync(join(source, "tabs.js"));
    copyLocalizedDemos(source, output);
    expect(() => readFileSync(join(output, "tabs.js"))).toThrowError(/ENOENT/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
