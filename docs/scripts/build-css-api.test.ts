import { afterAll, beforeAll, describe, expect, test } from "vite-plus/test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { CssDocConfigFile, loadProject } from "@cssdoc/config";
import { parseCssDocs, type CssDocEntry, type CssModifier } from "@cssdoc/core";
import { emitCssApi } from "@cssdoc/typedoc";
import type { Token } from "@pantoken/tokens";
import { elevation } from "../../formats/components/src/declarations/elevation/index.ts";
import { bannerCss } from "../../formats/components/src/components/banner/index.ts";
import { focus } from "../../formats/components/src/declarations/focus/index.ts";
import { base } from "../../formats/components/src/rules/base/index.ts";
import { prose } from "../../formats/components/src/rules/prose/index.ts";
import { gap } from "../../formats/components/src/utilities/gap/index.ts";
import { spacing } from "../../formats/components/src/utilities/spacing/index.ts";
import { collectUnits, segmentMarkdown } from "./segment-markdown.ts";
import {
  annotateJsRequirement,
  assertNoUnknownReferences,
  classNames,
  componentSources,
  indexLocalVars,
  inferSyntax,
  makeImportSnippet,
  makeResolveSource,
  makeSourceResolver,
  pluginRecords,
  resolveSyntax,
  resolveToken,
  sourceMap,
  syntaxFromChain,
  writeCssIndexBlurb,
} from "./build-css-api.ts";

// A minimal IR token. Reference tokens carry syntax "*"; a concrete leaf carries a real syntax/value.
const tok = (name: string, extra: Partial<Token> = {}): Token => ({
  name,
  syntax: "*",
  inherits: true,
  value: "",
  ...extra,
});
const asEntry = (
  name: string,
  kind: CssDocEntry["kind"],
  modifiers: readonly Partial<CssModifier>[] = [],
): CssDocEntry => ({ name, kind, modifiers }) as CssDocEntry;

const repoRoot = join(import.meta.dirname, "..", "..");
let configuration: ReturnType<CssDocConfigFile["toConfiguration"]>;
let tmp: string;

beforeAll(() => {
  configuration = CssDocConfigFile.loadForFolder(repoRoot).toConfiguration();
  tmp = mkdtempSync(join(tmpdir(), "pantoken-cssapi-"));
});
afterAll(() => {
  rmSync(tmp, { recursive: true, force: true });
});

test("filters whole cssdoc examples before extracting page translations", () => {
  const css = join(tmp, "example-audiences.css");
  writeFileSync(
    css,
    [
      "/**",
      " * @component audience-test",
      " * @example automatica11y -",
      " * ### Audit caption",
      " * ```html",
      " * <button>Audit fixture</button>",
      " * ```",
      " * @example canvas-rce -",
      " * ```html",
      " * <button>Canvas only</button>",
      " * ```",
      " * @example canvas-rce,docs -",
      " * ```html",
      " * <button>Shared example</button>",
      " * ```",
      " * @example -",
      " * ```html",
      " * <button>Unlabeled example</button>",
      " * ```",
      " */",
      ".pfx-audience-test { color: red; }",
    ].join("\n"),
  );
  const result = emitCssApi({
    css: readFileSync(css, "utf8"),
    sourceKey: "example-audiences.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
  });

  const page = readFileSync(result.pages[0]!, "utf8");
  expect(page).not.toMatch(/Audit caption|Audit fixture|Canvas only|labels=\[/u);
  expect(collectUnits(segmentMarkdown(page)).map(({ text }) => text)).toEqual(
    expect.arrayContaining(["Shared example", "Unlabeled example"]),
  );
});

test("preserves self-hosted demo fences in CSS examples", () => {
  const css = [
    "/**",
    " * @component demo-test - Test.",
    " * @example docs -",
    " * ```demo",
    " * self:button",
    " * ```",
    " */",
    ".demo-test {}",
  ].join("\n");
  const result = emitCssApi({
    css,
    sourceKey: "demo-test.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
  });
  expect(readFileSync(result.pages[0]!, "utf8")).toContain("```demo\nself:button\n```");
});

test("renders beta-stage component documentation with the beta badge", () => {
  const css = "/** @component beta-test - Test.\n * @stage beta\n */\n.beta-test {}";
  const result = emitCssApi({
    css,
    sourceKey: "beta-test.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
    classNames,
  });
  expect(result.entries[0]?.releaseStage).toBe("beta");
  expect(readFileSync(result.pages[0]!, "utf8")).toContain(
    '<span class="instui-pill -color-warning pantoken-doc-tag">beta</span>',
  );
  const stable = emitCssApi({
    css: "/** @component stable-test - Test. */\n.stable-test {}",
    sourceKey: "stable-test.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
    classNames,
  });
  expect(stable.entries[0]?.releaseStage).toBeUndefined();
  expect(readFileSync(stable.pages[0]!, "utf8")).not.toContain("pantoken-doc-tag");
});

test("renders the canonical Banner with its beta badge", () => {
  const result = emitCssApi({
    css: bannerCss({ prefix: "instui" }),
    sourceKey: "banner.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
    classNames,
  });
  expect(result.entries.find((entry) => entry.name === "banner")?.releaseStage).toBe("beta");
  expect(readFileSync(result.pages[0]!, "utf8")).toContain(
    '<span class="instui-pill -color-warning pantoken-doc-tag">beta</span>',
  );
});

test.each([prose, gap, spacing])("emits the $name generated CSS demo", (record) => {
  const result = emitCssApi({
    css: record.rules("instui-"),
    sourceKey: `${record.name}.css`,
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
  });
  expect(readFileSync(result.pages[0]!, "utf8")).toContain(
    `\`\`\`demo\nself:${record.name}\n\`\`\``,
  );
});

test.each([
  [focus, "--instui-focus-outline-color", "self:focus-outline"],
  [elevation, "--instui-elevation-resting", "self:elevation"],
])("preserves $name declaration prose in generated CSS", (record, property, demo) => {
  const entry = parseCssDocs(record.rules("instui-"), { configuration })[0];
  expect(entry?.summary).toBeTruthy();
  expect(entry?.cssPropertiesDeclared).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: property, description: expect.any(String) }),
    ]),
  );
  expect(entry?.examples.some(({ text }) => text.includes(demo))).toBe(true);
});

test("preserves Pendo's actual substring-selector variants in the beta model", () => {
  const css = readFileSync(join(repoRoot, "renderers/pendo/src/css/container.css"), "utf8");
  const entry = parseCssDocs(css).find(({ name }) => name === "pendo-container");
  expect(entry?.modifiers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: "survey",
        selector: "._pendo-guide-walkthrough_",
        description: expect.stringContaining("Survey guide"),
      }),
      expect.objectContaining({
        name: "info",
        selector: '[class*="-info"]',
        description: expect.stringContaining("Informational"),
      }),
      expect.objectContaining({
        name: "banner-popover-survey",
        selector: '[class*="instui-banner"]',
        description: expect.stringContaining("popover or survey"),
      }),
    ]),
  );
});

test("preserves Pendo picker compatibility guidance without claiming root pseudo-elements", () => {
  const css = readFileSync(join(repoRoot, "renderers/pendo/src/css/inputs.css"), "utf8");
  const entry = parseCssDocs(css, { configuration })[0];
  const result = emitCssApi({
    css,
    sourceKey: "pendo-inputs.css",
    outputDirectory: tmp,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
  });
  const page = readFileSync(result.pages[0]!, "utf8");
  expect(page).toContain("`::picker-icon`");
  expect(page).toContain("`::checkmark`");
  expect(
    entry?.pseudoElements.some(({ name }) => ["picker-icon", "checkmark"].includes(name)),
  ).toBe(false);
  expect(entry?.parts).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: "poll-label",
        description: "Form-field label container above a poll group.",
      }),
      expect.objectContaining({ selector: '[class$="-description"]' }),
    ]),
  );
});

test("component authoring sources resolve membership without generated duplicates", () => {
  const project = loadProject(
    CssDocConfigFile.loadFile(join(repoRoot, "formats/components/cssdoc.jsonc")),
  );
  const entries = project.workspace.sources.flatMap(({ index }) => index.entries);
  expect(entries.filter(({ name }) => name === "tabs")).toHaveLength(1);
  expect(entries.find(({ name }) => name === "tabs.tab")?.membership).toMatchObject({
    status: "resolved",
    parent: { name: "tabs", sourceKey: "src/components/tabs/tabs.css" },
  });
  expect(
    project.workspace.sources.some(({ sourceKey }) => sourceKey?.startsWith("generated/")),
  ).toBe(false);
});

test("transition state modifiers retain their descriptions in the beta model", () => {
  const css = readFileSync(
    join(repoRoot, "formats/components/src/utilities/transition/transition.css"),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration }).find(({ name }) => name === "transition");
  expect(entry?.modifiers).toHaveLength(24);
  expect(entry?.modifiers.every(({ description }) => Boolean(description))).toBe(true);
});

test("alert timeout examples and interaction metadata use real CSS-backed variants", () => {
  const css = readFileSync(
    join(repoRoot, "formats/components/src/components/alert/alert.css"),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  for (const seconds of [1, 2, 3, 4, 5]) {
    expect(entry?.modifiers).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: `-timeout-${seconds}`, interaction: true }),
      ]),
    );
    expect(css).toContain(`--timeout: ${seconds * 1000};`);
  }
  expect(entry?.modifiers.some(({ name }) => name === "-timeout")).toBe(false);
  expect(entry?.examples.some(({ text }) => text.includes('pfx-alert -timeout-5"'))).toBe(true);
});

test.each([
  [
    "formats/components/src/components/button/button.css",
    ["disabled", "aria-disabled=true", "aria-pressed=true"],
    "pressed",
  ],
  [
    "formats/components/src/components/tabs/members/tab/tab.css",
    ["disabled", "aria-disabled=true", "aria-selected=true"],
    "selected",
  ],
])("retains actual state descriptions for %s", (path, names, obsoleteName) => {
  const entry = parseCssDocs(readFileSync(join(repoRoot, path), "utf8"), { configuration })[0];
  for (const name of names) {
    expect(entry?.states).toEqual(
      expect.arrayContaining([expect.objectContaining({ name, description: expect.any(String) })]),
    );
  }
  expect(entry?.states?.some(({ name }) => name === obsoleteName)).toBe(false);
});

test.each([
  ["drawer-layout", "Set the host's `open` attribute", ["open", "should-overlay-tray"]],
  ["pages", "Set `hidden` on a slotted `[data-page]`", ["hidden"]],
  ["tooltip", "The `.tip` is revealed", ["show"]],
])("retains %s guidance without publishing unsupported root states", (name, guidance, states) => {
  const css = readFileSync(
    join(repoRoot, `renderers/web-components/src/elements/${name}.css`),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  expect(entry?.remarks).toContain(guidance);
  expect(entry?.states?.some(({ name: state }) => states.includes(state))).toBe(false);
});

test.each(["global-nav-bar", "side-nav-bar"])(
  "retains child icon guidance for %s without claiming a root modifier",
  (name) => {
    const css = readFileSync(
      join(repoRoot, `formats/components/src/components/${name}/${name}.css`),
      "utf8",
    );
    const entry = parseCssDocs(css, { configuration })[0];
    expect(entry?.remarks).toContain(
      "Use a `pfx-icon` with an `-icon-*` class to render a glyph in each nav item.",
    );
    expect(entry?.modifiers.some(({ name: modifier }) => modifier.startsWith("-icon-"))).toBe(
      false,
    );
  },
);

test.each([
  ["modal", "-density-compact", "modal.header"],
  ["table", "-hover", "table.row"],
  ["tabs", "-variant-secondary", "tabs.tab"],
])("retains %s cross-record modifier guidance as prose", (name, modifier, member) => {
  const css = readFileSync(
    join(repoRoot, `formats/components/src/components/${name}/${name}.css`),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  expect(entry?.remarks).toContain(modifier);
  expect(entry?.remarks).toContain(member);
  expect(entry?.modifiers.some((item) => item.name === modifier)).toBe(false);
});

test.each([
  ["checkbox", "The input's `::before`"],
  ["form-field-group", "The legend's `::after`"],
  ["form-field-messages", "Each error or success message's `::before`"],
  ["form-field", "The label's `::after`"],
  ["input-group", "The inner input's `::placeholder`"],
  ["number-input", "Each spinner button's `::before`"],
  ["radio-input-group", "The legend's `::after`"],
  ["range-input", "The value bubble's `::before`"],
  ["toggle-details", "The summary's `::before`"],
  ["toggle-group", "The summary row's `::before`"],
  ["tree-browser", "Each collection's `::before`"],
])("retains %s child pseudo-element guidance as prose", (name, guidance) => {
  const css = readFileSync(
    join(repoRoot, `formats/components/src/components/${name}/${name}.css`),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  expect(entry?.remarks).toContain(guidance);
  expect(entry?.pseudoElements).toEqual([]);
});

test("table structure describes the base shape without a hover variant", () => {
  const css = readFileSync(
    join(repoRoot, "formats/components/src/components/table/table.css"),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  expect(entry?.structure?.[0]).toMatchObject({
    selector: ".pfx-table",
    children: expect.arrayContaining([expect.objectContaining({ selector: "tbody" })]),
  });
});

test.each([
  ["calendar", "day", "`.grid`"],
  ["tabs", "tab", "`.list`"],
])("%s member guidance points to the parent's complete structure", (parent, member, container) => {
  const root = `formats/components/src/components/${parent}`;
  const parentEntry = parseCssDocs(readFileSync(join(repoRoot, root, `${parent}.css`), "utf8"), {
    configuration,
  })[0];
  const memberEntry = parseCssDocs(
    readFileSync(join(repoRoot, root, "members", member, `${member}.css`), "utf8"),
    { configuration },
  )[0];
  expect(parentEntry?.structure?.length).toBeGreaterThan(0);
  expect(memberEntry?.remarks).toContain(container);
  expect(memberEntry?.remarks).toContain("parent");
});

test("row-header guidance describes the shared stacked label selector", () => {
  const css = readFileSync(
    join(repoRoot, "formats/components/src/components/table/members/row-header/row-header.css"),
    "utf8",
  );
  const entry = parseCssDocs(css, { configuration })[0];
  expect(entry?.remarks).toContain("`data-label` via `::before`");
  expect(entry?.pseudoElements).toEqual([]);
});

test.each([
  [
    "breadcrumb/breadcrumb.css",
    ["-size-sm", "-size-md", "-size-lg"],
    ["component:breadcrumb.link"],
  ],
  ["global-nav-bar/global-nav-bar.css", ["-minimized"], ["component:global-nav-bar.item"]],
  ["side-nav-bar/side-nav-bar.css", ["-minimized"], ["component:side-nav-bar.item"]],
  ["list/list.css", ["-size-sm", "-size-md", "-size-lg"], ["component:list.item"]],
  [
    "list/members/item/item.css",
    ["-delimiter-solid", "-delimiter-dashed", "-ordered"],
    ["component:list.item"],
  ],
  [
    "modal/modal.css",
    ["-color-inverse"],
    ["component:modal.header", "component:modal.body", "component:modal.footer"],
  ],
  ["modal/modal.css", ["-overflow-fit"], ["component:modal.body"]],
  [
    "table/table.css",
    ["-layout-stacked"],
    [
      "component:table.head",
      "component:table.body",
      "component:table.row",
      "component:table.cell",
      "component:table.col-header",
      "component:table.row-header",
    ],
  ],
])("retains structured modifier effects from %s", (path, names, targets) => {
  const css = readFileSync(join(repoRoot, "formats/components/src/components", path), "utf8");
  const entry = parseCssDocs(css, { configuration })[0];
  for (const name of names) {
    const modifier = entry?.modifiers.find((item) => item.name === name);
    expect(modifier?.description).not.toContain("@affects");
    expect(modifier?.affects?.map(({ target }) => target)).toEqual(targets);
    expect(modifier?.affects?.every(({ description }) => Boolean(description))).toBe(true);
  }
});

test.each([
  ["formats/components/src/components/alert/alert.css", "button-group", "two action buttons"],
  [
    "plugins/pantoken/custom-components/src/components/banner/banner.css",
    "button-group",
    "banner action buttons",
  ],
  [
    "plugins/pantoken/custom-components/src/components/segmented-control/segmented-control.css",
    "viewport",
    "Clips the segment row",
  ],
])("attaches CSS-backed part prose from %s", (path, name, description) => {
  const entry = parseCssDocs(readFileSync(join(repoRoot, path), "utf8"), { configuration })[0];
  expect(entry?.parts).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name, description: expect.stringContaining(description) }),
    ]),
  );
});

describe("inferSyntax", () => {
  test("url / data values", () => {
    expect(inferSyntax("url(#glyph)")).toBe("<url>");
    expect(inferSyntax("data:image/svg+xml,foo")).toBe("<url>");
  });
  test("colour values (hex, rgb, oklch, and light-dark pairs)", () => {
    expect(inferSyntax("#fff")).toBe("<color>");
    expect(inferSyntax("rgb(0, 0, 0)")).toBe("<color>");
    expect(inferSyntax("oklch(0.6 0.1 200)")).toBe("<color>");
    expect(inferSyntax("light-dark(#fff, #000)")).toBe("<color>");
  });
  test("color-mix is a color even when its arguments are unresolved references or keywords", () => {
    expect(inferSyntax("color-mix(in srgb, var(--base) 20%, transparent)")).toBe("<color>");
    expect(inferSyntax("color-mix(in srgb, currentColor 20%, transparent)")).toBe("<color>");
    expect(inferSyntax("color-mix(in srgb, red 20%, blue)")).toBe("<color>");
  });
  test("length values (px, rem, viewport units)", () => {
    expect(inferSyntax("16px")).toBe("<length>");
    expect(inferSyntax("1.5rem")).toBe("<length>");
    expect(inferSyntax("100vh")).toBe("<length>");
    // A trailing `%` isn't matched (the unit regex requires a word boundary the `%` can't provide).
    expect(inferSyntax("50%")).toBeUndefined();
  });
  test("time values", () => {
    expect(inferSyntax("200ms")).toBe("<time>");
    expect(inferSyntax("0.3s")).toBe("<time>");
  });
  test("integer vs number", () => {
    expect(inferSyntax("42")).toBe("<integer>");
    expect(inferSyntax("-3")).toBe("<integer>");
    expect(inferSyntax("1.5")).toBe("<number>");
    expect(inferSyntax("0.25")).toBe("<number>");
  });
  test("keyword / empty values are unresolvable", () => {
    expect(inferSyntax("solid")).toBeUndefined();
    expect(inferSyntax("")).toBeUndefined();
  });
  test("leading/trailing whitespace is trimmed before matching", () => {
    expect(inferSyntax("  #abc  ")).toBe("<color>");
  });
});

describe("syntaxFromChain", () => {
  test("returns the first concrete syntax on the token itself", () => {
    const lookup = new Map([["--a", tok("--a", { syntax: "<color>" })]]);
    expect(syntaxFromChain("--a", lookup)).toBe("<color>");
  });
  test("follows refersTo past `*` aliases to a concrete syntax", () => {
    const lookup = new Map([
      ["--a", tok("--a", { syntax: "*", refersTo: "--b" })],
      ["--b", tok("--b", { syntax: "<length>" })],
    ]);
    expect(syntaxFromChain("--a", lookup)).toBe("<length>");
  });
  test("infers from the terminal value when no concrete syntax exists", () => {
    const lookup = new Map([
      ["--a", tok("--a", { syntax: "*", refersTo: "--b" })],
      ["--b", tok("--b", { syntax: "*", value: "16px" })],
    ]);
    expect(syntaxFromChain("--a", lookup)).toBe("<length>");
  });
  test("a reference cycle terminates and yields undefined", () => {
    const lookup = new Map([
      ["--a", tok("--a", { syntax: "*", refersTo: "--b" })],
      ["--b", tok("--b", { syntax: "*", refersTo: "--a" })],
    ]);
    expect(syntaxFromChain("--a", lookup)).toBeUndefined();
  });
  test("a missing token yields undefined", () => {
    expect(syntaxFromChain("--nope", new Map())).toBeUndefined();
  });
});

describe("resolveSyntax", () => {
  const empty = new Map<string, Token>();
  const noLocals = new Map<string, string>();
  const id = (v: string): string => v;

  test("the chained syntax wins", () => {
    const lookup = new Map([["--a", tok("--a", { syntax: "<color>" })]]);
    expect(resolveSyntax("--a", lookup, noLocals, id)).toBe("<color>");
  });
  test("falls back to the by-name property grammar (font-family)", () => {
    expect(resolveSyntax("--instui-heading-font-family", empty, noLocals, id)).toBe(
      "[ <font-family-name> | <generic-font-family> ]#",
    );
  });
  test("border-style tokens use line-style without classifying unrelated keywords", () => {
    expect(resolveSyntax("--instui-component-pill-border-style", empty, noLocals, id)).toBe(
      "<line-style>",
    );
    expect(
      resolveSyntax(
        "--instui-component-list-item-delimiter-dashed-border-style",
        empty,
        noLocals,
        id,
      ),
    ).toBe("<line-style>");
    expect(inferSyntax("none")).toBeUndefined();
  });
  test("falls back to inferring from a sheet-local value", () => {
    const locals = new Map([["--instui-elevation-x", "0 1px 2px #000"]]);
    // Not a known token, no property-grammar match → infer from the resolved local (a colour shadow).
    expect(resolveSyntax("--instui-elevation-x", empty, locals, id)).toBe("none | <shadow>#");
  });
  test("a local value with no grammar match infers the primitive type", () => {
    const locals = new Map([["--x-plain", "12px"]]);
    expect(resolveSyntax("--x-plain", empty, locals, id)).toBe("<length>");
  });
  test("undefined when nothing can be derived", () => {
    expect(resolveSyntax("--x-plain", empty, noLocals, id)).toBeUndefined();
  });
});

describe("resolveToken", () => {
  const id = (v: string): string => v;
  const noLocals = new Map<string, string>();

  test("returns both syntax and resolved value from the IR", () => {
    const lookup = new Map([["--a", tok("--a", { syntax: "<color>", value: "#123456" })]]);
    expect(resolveToken("--a", lookup, noLocals, id)).toEqual({
      syntax: "<color>",
      value: "#123456",
    });
  });
  test.each([
    ["--instui-component-base-button-primary-ghost-hover-background", "<color>"],
    ["--instui-component-pill-base-border-color", "<color>"],
    ["--instui-component-pill-border-style", "<line-style>"],
    ["--instui-component-list-item-delimiter-dashed-border-style", "<line-style>"],
  ])("returns a type and concrete value for the shipped token %s", (name, syntax) => {
    const result = resolveToken(name);
    expect(result?.syntax).toBe(syntax);
    expect(result?.value).toBeTruthy();
    expect(result?.value).not.toContain("var(");
  });
  test("reads the value from sheet-local vars when not in the IR", () => {
    const locals = new Map([["--x-plain", "8px"]]);
    expect(resolveToken("--x-plain", new Map(), locals, id)).toEqual({
      syntax: "<length>",
      value: "8px",
    });
  });
  test("returns a syntax-only object when no value is available", () => {
    const result = resolveToken("--instui-heading-font-family", new Map(), noLocals, id);
    expect(result).toEqual({
      syntax: "[ <font-family-name> | <generic-font-family> ]#",
      value: undefined,
    });
  });
  test("undefined when neither syntax nor value can be derived", () => {
    expect(resolveToken("--totally-unknown", new Map(), noLocals, id)).toBeUndefined();
  });
});

describe("indexLocalVars", () => {
  test("indexes custom-property declarations across texts (first wins)", () => {
    const target = new Map<string, string>();
    indexLocalVars(["--a: 1px; --b: red;", ":root { --c: 2rem; }", "--a: 99px;"], target);
    expect(target.get("--a")).toBe("1px"); // first definition wins
    expect(target.get("--b")).toBe("red");
    expect(target.get("--c")).toBe("2rem");
  });
});

describe("pluginRecords", () => {
  test("returns the five CSS-emitting plugin records", () => {
    const records = pluginRecords();
    expect(records).toHaveLength(5);
    expect(records.map((r) => r.sheet)).toContain("visual-debug.css");
    expect(records.find((r) => r.sheet === "visual-debug.css")?.import).toBe(
      "@pantoken/plugin-visual-debug/visual-debug.css",
    );
    expect(records.map((r) => r.sheet)).toContain("custom-components.css");
    expect(records.find((r) => r.sheet === "custom-components.css")?.import).toBe(
      "@pantoken/plugin-custom-components/custom-components.css",
    );
    expect(records.map((r) => r.sheet)).toContain("layouts.css");
    expect(records.find((r) => r.sheet === "layouts.css")?.import).toBe(
      "@pantoken/plugin-layouts/layouts.css",
    );
  });
});

describe("makeResolveSource", () => {
  test("links a known record to its GitHub blob, labelled with the filename", () => {
    const resolve = makeResolveSource(new Map([["button", "formats/components/src/button.css"]]));
    const link = resolve(asEntry("button", "component"));
    expect(link?.href).toBe(
      "https://github.com/thedannywahl/pantoken/blob/main/formats/components/src/button.css",
    );
    expect(link?.label).toBe("button.css");
  });
  test("returns undefined for an unmapped record", () => {
    const resolve = makeResolveSource(new Map());
    expect(resolve(asEntry("ghost", "component"))).toBeUndefined();
  });
});

describe("sourceMap", () => {
  test("maps each record name to its file (first definition wins), skipping tag-less files", () => {
    const dir = mkdtempSync(join(tmp, "sm-"));
    const a = join(dir, "a.css");
    const b = join(dir, "b.css");
    const c = join(dir, "c.css");
    const dup = join(dir, "dup.css");
    writeFileSync(a, "/**\n * @component button\n */\n.button {}\n");
    writeFileSync(
      b,
      "/**\n * @utility view\n */\n.view {}\n/** @component breadcrumb.link */\n.link {}\n",
    );
    writeFileSync(c, ".no-record {}\n");
    writeFileSync(dup, "/**\n * @component button\n */\n.button {}\n");

    const map = sourceMap([a, b, c, dup]);
    expect(map.get("button")?.endsWith("a.css")).toBe(true); // first wins over dup
    expect(map.get("view")?.endsWith("b.css")).toBe(true);
    expect(map.get("breadcrumb.link")?.endsWith("b.css")).toBe(true);
    expect(map.has("no-record")).toBe(false);
  });
});

test("authored boilerplates emit separately from components with source links and one sheet import", () => {
  const dir = mkdtempSync(join(tmp, "boilerplates-"));
  const sheets: Record<string, string> = {
    "base.css": base.rules("instui-"),
    "prose.css": prose.rules("instui-"),
    "components.css": "/**\n * @component button\n */\n.instui-button {}\n",
  };
  const sheetNames = Object.keys(sheets);
  for (const sheet of sheetNames) {
    const path = join(dir, sheet);
    writeFileSync(path, sheets[sheet]);
  }
  writeFileSync(join(dir, "typedoc-sidebar.json"), "[]");
  const projectConfig = join(dir, "cssdoc.json");
  writeFileSync(
    projectConfig,
    JSON.stringify({
      configVersion: 1,
      sources: sheetNames,
      tagDefinitions: [{ tagName: "boilerplate", syntaxKind: "record", recordKind: "component" }],
    }),
  );
  const sources = sourceMap([
    join(repoRoot, "formats/components/src/rules/base/base.css"),
    join(repoRoot, "formats/components/src/rules/prose/index.ts"),
  ]);
  const result = emitCssApi({
    project: loadProject(CssDocConfigFile.loadFile(projectConfig)),
    outputDirectory: dir,
    configFile: CssDocConfigFile.loadForFolder(repoRoot),
    groups: ["Components", "Boilerplates"],
    resolveSource: makeResolveSource(sources),
    importSnippet: makeImportSnippet(
      sheetNames,
      [],
      (record) => record.sheet,
      configuration,
      (sheet) => readFileSync(join(dir, sheet), "utf8"),
    ),
  });

  const sidebar = JSON.parse(readFileSync(join(dir, "typedoc-sidebar.json"), "utf8"));
  expect(sidebar[0].items.map((group: { text: string }) => group.text)).toEqual([
    "Overview",
    "Components",
    "Boilerplates",
  ]);
  expect(sidebar[0].items[1].items.map((entry: { text: string }) => entry.text)).toEqual([
    "button",
  ]);
  expect(sidebar[0].items[2].items.map((entry: { text: string }) => entry.text)).toEqual([
    "base",
    "prose",
  ]);
  expect(readFileSync(join(dir, "css/index.md"), "utf8")).toContain("## Boilerplates");
  for (const name of ["base", "prose"]) {
    const index = result.entries.findIndex((entry) => entry.name === name);
    expect(index).toBeGreaterThanOrEqual(0);
    expect(result.entries[index]).toMatchObject({ kind: "component", group: "Boilerplates" });
    expect(
      result.entries[index].prose?.some((item) => item.remarkKind === "a11y" && item.text.trim()),
    ).toBe(true);
    const page = readFileSync(result.pages[index], "utf8");
    expect(page.match(/@import /gu)).toHaveLength(1);
    expect(page).toContain(`@import "@pantoken/components/${name}.css";`);
    expect(page).toContain(`formats/components/src/rules/${name}/`);
    const units = collectUnits(segmentMarkdown(page));
    expect(units).toContainEqual({ kind: "glossary", text: "Boilerplates" });
    expect(units.some((unit) => unit.kind === "prose" && unit.text.includes("Boilerplates"))).toBe(
      false,
    );
  }
});

describe("componentSources", () => {
  test("collects .ts/.css from the four src dirs plus scripts/generate.ts, ignoring .md", () => {
    const root = mkdtempSync(join(tmp, "cs-"));
    for (const d of ["components", "utilities", "rules", "declarations"]) {
      mkdirSync(join(root, "src", d), { recursive: true });
    }
    mkdirSync(join(root, "scripts"), { recursive: true });
    writeFileSync(join(root, "src", "components", "a.ts"), "");
    writeFileSync(join(root, "src", "components", "a.css"), "");
    writeFileSync(join(root, "src", "components", "a.md"), "");
    writeFileSync(join(root, "src", "utilities", "b.css"), "");
    writeFileSync(join(root, "scripts", "generate.ts"), "");

    const files = componentSources(root);
    expect(files.some((f) => f.endsWith("src/components/a.ts"))).toBe(true);
    expect(files.some((f) => f.endsWith("src/components/a.css"))).toBe(true);
    expect(files.some((f) => f.endsWith("src/utilities/b.css"))).toBe(true);
    expect(files.some((f) => f.endsWith("scripts/generate.ts"))).toBe(true);
    expect(files.some((f) => f.endsWith(".md"))).toBe(false);
  });

  test("recurses into per-record directories, including nested members", () => {
    const root = mkdtempSync(join(tmp, "cs-nested-"));
    for (const d of ["components", "utilities", "rules", "declarations"]) {
      mkdirSync(join(root, "src", d), { recursive: true });
    }
    mkdirSync(join(root, "scripts"), { recursive: true });
    mkdirSync(join(root, "src", "components", "breadcrumb", "members", "link"), {
      recursive: true,
    });
    writeFileSync(join(root, "src", "components", "breadcrumb", "index.ts"), "");
    writeFileSync(join(root, "src", "components", "breadcrumb", "breadcrumb.css"), "");
    writeFileSync(join(root, "src", "components", "breadcrumb", "members", "link", "index.ts"), "");
    writeFileSync(join(root, "scripts", "generate.ts"), "");

    const files = componentSources(root);
    expect(files.some((f) => f.endsWith("components/breadcrumb/index.ts"))).toBe(true);
    expect(files.some((f) => f.endsWith("components/breadcrumb/breadcrumb.css"))).toBe(true);
    expect(files.some((f) => f.endsWith("members/link/index.ts"))).toBe(true);
  });
});

describe("makeSourceResolver", () => {
  test("resolves a component record to its source under the given root", () => {
    const root = mkdtempSync(join(tmp, "msr-"));
    for (const d of ["components", "utilities", "rules", "declarations"]) {
      mkdirSync(join(root, "src", d), { recursive: true });
    }
    mkdirSync(join(root, "scripts"), { recursive: true });
    writeFileSync(join(root, "scripts", "generate.ts"), "");
    writeFileSync(
      join(root, "src", "components", "button.css"),
      "/**\n * @component button\n */\n.button {}\n",
    );

    const resolve = makeSourceResolver(root, []); // no plugin records → no plugin source reads
    const link = resolve(asEntry("button", "component"));
    expect(link?.href).toContain("button.css");
    expect(link?.label).toBe("button.css");
    expect(resolve(asEntry("ghost", "component"))).toBeUndefined();
  });
});

describe("makeImportSnippet", () => {
  const COMPONENTS_CSS =
    "/**\n * @component button\n */\n.button { color: red; }\n/**\n * @component card\n */\n.card {}\n";
  const UTILITIES_CSS = "/**\n * @utility view\n */\n.view { display: block; }\n";
  const PLUGIN_CSS =
    "/**\n * @component zstack\n */\n.zstack { z-index: 1; }\n/**\n * @component card\n */\n.card {}\n";
  const pluginDefs = [
    {
      pkg: "plugins/pantoken/stacking",
      sheet: "stacking.css",
      import: "@pantoken/plugin-stacking/stacking.css",
    },
  ];

  const build = () =>
    makeImportSnippet(
      ["components.css", "utilities.css"],
      pluginDefs,
      (r) => r.sheet,
      configuration,
      (s) => (s === "components.css" ? COMPONENTS_CSS : UTILITIES_CSS),
      () => PLUGIN_CSS,
    );

  test("a plugin record's import wins", () => {
    expect(build()(asEntry("zstack", "utility"))).toBe(
      '@import "@pantoken/plugin-stacking/stacking.css";',
    );
  });
  test("the core component import wins when a legacy plugin exports the same record", () => {
    expect(build()(asEntry("card", "component"))).toBe(
      [
        '@import "@pantoken/components/components.css";',
        '@import "@pantoken/components/card.css";',
      ].join("\n"),
    );
  });
  test("uses each source's import when a core and plugin record share a name", () => {
    const resolve = build();
    expect(
      resolve({
        ...asEntry("card", "component"),
        source: { file: "plugins/pantoken/stacking/generated/stacking.css" },
      }),
    ).toBe('@import "@pantoken/plugin-stacking/stacking.css";');
    expect(
      resolve({
        ...asEntry("card", "component"),
        source: { file: "formats/components/generated/components.css" },
      }),
    ).toContain("@pantoken/components/card.css");
    expect(
      resolve({
        ...asEntry("view", "utility"),
        source: { file: "formats/components/generated/utilities.css" },
      }),
    ).toBe('@import "@pantoken/components/utilities.css";');
  });
  test("a component gets both the sheet import and its per-component subpath", () => {
    expect(build()(asEntry("button", "component"))).toBe(
      [
        '@import "@pantoken/components/components.css";',
        '@import "@pantoken/components/button.css";',
      ].join("\n"),
    );
  });
  test("a non-component record gets only the sheet import", () => {
    expect(build()(asEntry("view", "utility"))).toBe(
      '@import "@pantoken/components/utilities.css";',
    );
  });
  test("an unknown record yields undefined", () => {
    expect(build()(asEntry("ghost", "component"))).toBeUndefined();
  });
});

describe("assertNoUnknownReferences", () => {
  test("passes when there are no unknown --instui references", () => {
    expect(() => assertNoUnknownReferences(".x { color: red; }")).not.toThrow();
  });
  test("exempts the elevation and focus-outline sheet-local families", () => {
    expect(() =>
      assertNoUnknownReferences(
        ".x { box-shadow: var(--instui-elevation-foo); outline: var(--instui-focus-outline-bar); }",
      ),
    ).not.toThrow();
  });
  test("throws for a genuinely unknown token reference", () => {
    expect(() =>
      assertNoUnknownReferences(".x { color: var(--instui-definitely-not-a-real-token-xyz); }"),
    ).toThrow(/unknown token reference/u);
  });
});

describe("annotateJsRequirement", () => {
  const page = (dir: string, name: string, body: string): string => {
    const path = join(dir, `${name}.md`);
    writeFileSync(path, body);
    return path;
  };

  test("inserts a callout before the first section for js-only/both records, skips css-only", () => {
    const dir = mkdtempSync(join(tmp, "js-req-"));
    const jsOnly = page(dir, "drilldown", "# drilldown\n\nSummary.\n\n## Modifiers\n\n...\n");
    const both = page(dir, "modal", "# modal\n\n**Source:** [x](y)\n\n## Modifiers\n\n...\n");
    const cssOnly = page(dir, "badge", "# badge\n\nSummary.\n\n## Modifiers\n\n...\n");
    const capabilityMap = new Map([
      ["drilldown", "js-only"],
      ["modal", "both"],
      ["badge", "css-only"],
    ]);

    annotateJsRequirement(
      [
        asEntry("drilldown", "component"),
        asEntry("modal", "component"),
        asEntry("badge", "component"),
      ],
      [jsOnly, both, cssOnly],
      capabilityMap,
    );

    const jsOnlyMd = readFileSync(jsOnly, "utf8");
    const bothMd = readFileSync(both, "utf8");
    // js-only truly requires JS; both is CSS that works alone, JS only enhances it.
    expect(jsOnlyMd).toContain("**JS Requirement**");
    expect(bothMd).toContain("**JS Enhancement**");
    expect(readFileSync(cssOnly, "utf8")).not.toContain("[!TIP]");

    // Points at the modifier table below, not the CDN picker.
    expect(jsOnlyMd).toContain("[modifier table below](#modifiers)");
    expect(jsOnlyMd).not.toContain("CDN picker");
    expect(bothMd).not.toContain("CDN picker");
  });

  test("names @interaction-tagged modifiers instead of a generic notice", () => {
    const dir = mkdtempSync(join(tmp, "js-req-interaction-"));
    const single = page(dir, "alert", "# alert\n\nSummary.\n\n## Modifiers\n\n...\n");
    const multiple = page(dir, "widget", "# widget\n\nSummary.\n\n## Modifiers\n\n...\n");
    const capabilityMap = new Map([
      ["alert", "both"],
      ["widget", "both"],
    ]);

    annotateJsRequirement(
      [
        asEntry("alert", "component", [
          { name: "-timeout", interaction: true },
          { name: "-color-danger" },
        ]),
        asEntry("widget", "component", [
          { name: "-open", interaction: true },
          { name: "-should-animate", interaction: true },
        ]),
      ],
      [single, multiple],
      capabilityMap,
    );

    const singleMd = readFileSync(single, "utf8");
    const multipleMd = readFileSync(multiple, "utf8");
    expect(singleMd).toContain("Its `-timeout` modifier is driven by that behavior.");
    expect(singleMd).not.toContain("-color-danger");
    expect(multipleMd).toContain(
      "Its `-open` and `-should-animate` modifiers are driven by that behavior.",
    );
  });

  test("is idempotent", () => {
    const dir = mkdtempSync(join(tmp, "js-req-idem-"));
    const file = page(dir, "tooltip", "# tooltip\n\nSummary.\n\n## Modifiers\n\n...\n");
    const capabilityMap = new Map([["tooltip", "js-only"]]);

    annotateJsRequirement([asEntry("tooltip", "component")], [file], capabilityMap);
    const once = readFileSync(file, "utf8");
    annotateJsRequirement([asEntry("tooltip", "component")], [file], capabilityMap);
    expect(readFileSync(file, "utf8")).toBe(once);
  });
});

describe("writeCssIndexBlurb", () => {
  test("inserts the overview blurb after the standard heading (idempotently)", () => {
    const path = join(mkdtempSync(join(tmp, "blurb-")), "index.md");
    writeFileSync(path, "# CSS API reference\n\nGenerated tables follow.\n");
    writeCssIndexBlurb("css", path);
    const once = readFileSync(path, "utf8");
    expect(once).toContain("class-based component layer");
    expect(once.startsWith("# CSS API reference\n\n")).toBe(true);

    writeCssIndexBlurb("css", path); // second run is a no-op
    const twice = readFileSync(path, "utf8");
    expect(twice).toBe(once);
  });
  test("prepends a heading when the index doesn't start with one", () => {
    const path = join(mkdtempSync(join(tmp, "blurb2-")), "index.md");
    writeFileSync(path, "no heading here\n");
    writeCssIndexBlurb("css", path);
    const out = readFileSync(path, "utf8");
    expect(out.startsWith("# CSS API reference\n\n")).toBe(true);
    expect(out).toContain("class-based component layer");
    expect(out).toContain("no heading here");
  });
});
