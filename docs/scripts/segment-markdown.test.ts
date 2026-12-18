import { describe, expect, test } from "vite-plus/test";
import {
  JS_CALLOUT_MARKER,
  type Segment,
  type TranslationKind,
  collectUnits,
  reassemble,
  segmentMarkdown,
} from "./segment-markdown.ts";

test("known group metadata uses glossary labels without changing the source-link translation key", () => {
  const source = "**Source:** [base.css](https://example.com/base.css)";
  const input = `**Group:** Boilerplates · ${source}`;
  const segments = segmentMarkdown(input);
  expect(collectUnits(segments)).toEqual([
    { text: "Group", kind: "glossary" },
    { text: "Boilerplates", kind: "glossary" },
    { text: source, kind: "prose" },
  ]);
  expect(reassemble(segments, (text) => text)).toBe(input);
  expect(
    reassemble(segments, (text, kind) => {
      if (kind === "prose") {
        expect(text).toBe(source);
        return "**Forrás:** [base.css](https://example.com/base.css)";
      }
      return text === "Group" ? "Csoport" : "Alapstílusok";
    }),
  ).toBe("**Csoport:** Alapstílusok · **Forrás:** [base.css](https://example.com/base.css)");
});

test("unknown group metadata and accompanying prose remain prose translation units", () => {
  const input =
    "**Group:** Bespoke patterns · **Source:** [base.css](https://example.com/base.css)";
  expect(collectUnits(segmentMarkdown(input))).toEqual([{ text: input, kind: "prose" }]);
  const withProse =
    "**Group:** Boilerplates · **Source:** [base.css](https://example.com/base.css)\nAn authored explanation.";
  expect(collectUnits(segmentMarkdown(withProse))).toEqual([{ text: withProse, kind: "prose" }]);
});

/** A cssdoc component page (mirrors `docs/api/css/button.md`, incl. an escaped `\|` token value). */
const CSSDOC_PAGE = [
  "# CSS: button",
  "",
  "`.instui-button` — An accessible action control, styled from the token palette.",
  "",
  "**Source:** [button.ts](https://example.com/button.ts)",
  "",
  "## Accessibility",
  "",
  "Drive the `-toggle` variant's pressed state with `aria-pressed`.",
  "",
  "## Usage",
  "",
  "```css",
  '@import "@pantoken/components/button.css";',
  "```",
  "",
  "## Modifiers",
  "",
  "| Modifier | Description |",
  "| --- | --- |",
  "| `.-color-ai` | An AI action. |",
  "| `.-color-danger` | A destructive action. |",
  "| `.-size-lg` | — |",
  "",
  "## Tokens consumed",
  "",
  "| Token | Type | Value |",
  "| --- | --- | --- |",
  "| `--instui-font-family-base` | `[ <font-family-name> \\| <generic-font-family> ]#` | `Arial` |",
  "",
  "## Related",
  "",
  "- [close-button](/api/css/close-button.md) — The icon-only dismiss button.",
  "",
].join("\n");

/** A TypeDoc function page (mirrors `docs/api/bundlers/next/src/functions/withPantoken.md`). */
const TYPEDOC_PAGE = [
  "[pantoken](../../../../index.md) / [bundlers/next/src](../index.md) / withPantoken",
  "",
  "# Function: withPantoken()",
  "",
  "> **withPantoken**(`nextConfig?`, `options?`): [`NextConfigLike`](../interfaces/NextConfigLike.md)",
  "",
  '<span class="instui-pill -color-danger pantoken-doc-tag">Experimental</span>',
  "",
  "Wrap a Next.js config so the Instructure UI packages are transpiled.",
  "",
  "## Parameters",
  "",
  "### nextConfig?",
  "",
  "[`NextConfigLike`](../interfaces/NextConfigLike.md) = `{}`",
  "",
  "The existing Next config (default `{}`).",
  "",
  "## Examples",
  "",
  "**Wrap your next.config.mjs**",
  "",
  "```js",
  'import { withPantoken } from "@pantoken/next";',
  "",
  "export default withPantoken({ reactStrictMode: true });",
  "```",
  "",
].join("\n");

const identity = (text: string): string => text;

test("preserves standalone generated metadata without creating a prose unit", () => {
  const markdown = "<!-- pantoken-generated-values -->\n\n<!-- unrelated metadata -->";
  const segments = segmentMarkdown(markdown);
  expect(collectUnits(segments)).toEqual([]);
  expect(reassemble(segments, identity)).toBe(markdown);
});

/** Find the single segment whose text contains `needle`. */
const find = (segments: Segment[], needle: string): Segment => {
  const match = segments.filter((s) => "text" in s && s.text.includes(needle));
  expect(match.length, `exactly one segment contains ${JSON.stringify(needle)}`).toBe(1);
  return match[0];
};

describe("segmentMarkdown / reassemble round-trip", () => {
  for (const [name, page] of [
    ["cssdoc page", CSSDOC_PAGE],
    ["typedoc page", TYPEDOC_PAGE],
  ] as const) {
    test(`is lossless for a ${name}`, () => {
      expect(reassemble(segmentMarkdown(page), identity)).toBe(page);
    });
  }

  test("is lossless for empty and whitespace-only input", () => {
    for (const md of ["", "\n", "\n\n\n", "no trailing newline"]) {
      expect(reassemble(segmentMarkdown(md), identity)).toBe(md);
    }
  });
});

describe("classification", () => {
  const cssdoc = segmentMarkdown(CSSDOC_PAGE);
  const typedoc = segmentMarkdown(TYPEDOC_PAGE);

  test("section headings are glossary", () => {
    expect(find(cssdoc, "## Accessibility").kind).toBe("glossary");
    expect(find(cssdoc, "## Usage").kind).toBe("glossary");
    expect(find(typedoc, "# Function: withPantoken()").kind).toBe("glossary");
  });

  test("description paragraphs and captions are prose", () => {
    expect(find(cssdoc, "An accessible action control").kind).toBe("prose");
    expect(find(typedoc, "Wrap a Next.js config").kind).toBe("prose");
    expect(find(typedoc, "The existing Next config").kind).toBe("prose");
    expect(find(typedoc, "**Wrap your next.config.mjs**").kind).toBe("prose");
    expect(find(cssdoc, "The icon-only dismiss button").kind).toBe("prose");
  });

  test("stability-badge pills are glossary", () => {
    expect(find(typedoc, "pantoken-doc-tag").kind).toBe("glossary");
  });

  test("stability badges after CSS selectors are glossary metadata", () => {
    const source =
      '`.instui-banner` · <span class="instui-pill -color-warning pantoken-doc-tag">beta</span>';
    const segments = segmentMarkdown(source);
    expect(find(segments, "pantoken-doc-tag").kind).toBe("glossary");
    expect(collectUnits(segments)).toEqual([{ text: source, kind: "glossary" }]);
    expect(reassemble(segments, identity)).toBe(source);
  });

  test("fenced code, signatures, breadcrumbs, and type lines are preserved", () => {
    expect(find(typedoc, "> **withPantoken**").kind).toBe("preserve");
    expect(find(typedoc, "[pantoken](../../../../index.md)").kind).toBe("preserve");
    expect(find(typedoc, "import { withPantoken }").kind).toBe("preserve"); // inside a fence
    expect(find(typedoc, "= `{}`").kind).toBe("preserve"); // link + inline-code only
    expect(find(cssdoc, '@import "@pantoken/components').kind).toBe("preserve");
  });

  test("prompt fences translate their body but preserve the fence markers", () => {
    const page = [
      "Before.",
      "",
      "```prompt",
      "Ask the agent to set up pantoken.",
      "```",
      "",
      "After.",
    ].join("\n");
    const segments = segmentMarkdown(page);
    const prompt = segments.find((segment) => segment.kind === "prompt");
    expect(prompt).toMatchObject({
      kind: "prompt",
      opening: "```prompt",
      body: "Ask the agent to set up pantoken.",
      closing: "```",
    });
    expect(collectUnits(segments)).toContainEqual({
      kind: "prose",
      text: "Ask the agent to set up pantoken.",
    });
    expect(reassemble(segments, (text) => `HU: ${text}`)).toContain(
      "```prompt\nHU: Ask the agent to set up pantoken.\n```",
    );
  });

  test("html fences translate visible text nodes and preserve markup", () => {
    const page = [
      "```html",
      '<div class="instui-button-group">',
      "  <!-- Primary stays a comment -->",
      '  <button class="instui-button" aria-label="Primary">Primary</button>',
      '  <button class="instui-button -color-secondary">Secondary</button>',
      "  <code>Primary</code>",
      "  <style>.Primary { color: red; }</style>",
      "  <script>const Primary = true;</script>",
      "</div>",
      "```",
    ].join("\n");
    const segments = segmentMarkdown(page);
    const html = segments.find((segment) => segment.kind === "html");

    expect(html?.kind).toBe("html");
    expect(collectUnits(segments)).toEqual([
      { text: "Primary", kind: "prose", translateCodeShaped: true },
      { text: "Secondary", kind: "prose", translateCodeShaped: true },
    ]);
    expect(reassemble(segments, identity)).toBe(page);
    expect(
      reassemble(segments, (text) =>
        text === "Primary" ? "Primær" : text === "Secondary" ? "Sekundær" : text,
      ),
    ).toBe(
      page
        .replace(">Primary</button>", ">Primær</button>")
        .replace(">Secondary</button>", ">Sekundær</button>"),
    );
  });

  test("non-html and unclosed html fences remain preserved", () => {
    const page = ["```css", ".Primary {}", "```", "", "```html", "<p>Primary</p>"].join("\n");
    const segments = segmentMarkdown(page);

    expect(segments.some((segment) => segment.kind === "html")).toBe(false);
    expect(collectUnits(segments)).toEqual([]);
    expect(reassemble(segments, () => "TRANSLATED")).toBe(page);
  });

  test("tables become table segments", () => {
    const tables = cssdoc.filter((s) => s.kind === "table");
    expect(tables.length).toBe(2);
  });

  test("a standalone -flag paragraph (e.g. -nocard before an @example fence) is preserved", () => {
    const page = ["## Examples", "", "-nocard", "```html", "<div></div>", "```", ""].join("\n");
    const segments = segmentMarkdown(page);
    expect(find(segments, "-nocard").kind).toBe("preserve");
    expect(reassemble(segments, identity)).toBe(page);
  });

  test("multiple -flag tokens on one line are also preserved", () => {
    expect(find(segmentMarkdown("-nocard -noshow\n"), "-nocard -noshow").kind).toBe("preserve");
  });

  test("translates rendered example text without translating preview flags", () => {
    const page =
      "-nocard\n```html\n<button>Visible label</button>\n```\n\n### Nested label\n```html\n<label>Another label</label>\n```\n";
    const segments = segmentMarkdown(page);
    const units = collectUnits(segments);
    expect(units.map((unit) => unit.text)).toContain("Visible label");
    expect(units.map((unit) => unit.text)).toContain("Another label");
    expect(units.some((unit) => unit.text.includes("-nocard"))).toBe(false);
    expect(reassemble(segments, identity)).toBe(page);
  });
});

describe("the js-requirement callout", () => {
  const page = [
    "# CSS: alert",
    "",
    "Summary.",
    "",
    JS_CALLOUT_MARKER,
    "> [!TIP]",
    "> **JS Enhancement** — Pair it with `@pantoken/interactions`. See the [modifier table below](#modifiers).",
    "",
    "## Modifiers",
    "",
  ].join("\n");

  test("splits into a glossary label and a prose note", () => {
    const segments = segmentMarkdown(page);
    const callout = segments.find((s) => s.kind === "callout");
    expect(callout).toBeDefined();
    if (callout?.kind !== "callout") throw new Error("expected a callout segment");
    expect(callout.label).toBe("JS Enhancement");
    expect(callout.note).toBe(
      "Pair it with `@pantoken/interactions`. See the [modifier table below](#modifiers).",
    );

    const units = collectUnits(segments);
    expect(units).toContainEqual({ text: "JS Enhancement", kind: "glossary" });
    expect(units).toContainEqual({
      text: "Pair it with {{ptk_code_0}}. See the [modifier table below]({{ptk_code_1}}).",
      kind: "prose",
    });
  });

  test("round-trips losslessly with the identity resolver", () => {
    expect(reassemble(segmentMarkdown(page), identity)).toBe(page);
  });

  test("resolves the label and note independently on translation", () => {
    const resolve = (text: string, kind: TranslationKind): string =>
      kind === "glossary"
        ? "JS-bővítmény"
        : text.startsWith("Pair it with")
          ? "Párosítsd a {{ptk_code_0}}-szal. [Modositok]({{ptk_code_1}})."
          : text;
    const out = reassemble(segmentMarkdown(page), resolve);
    expect(out).toContain("> **JS-bővítmény** — Párosítsd a `@pantoken/interactions`-szal.");
  });

  test("falls back to preserve when the shape doesn't match (e.g. no [!TIP] line)", () => {
    const malformed = [JS_CALLOUT_MARKER, "> **JS Enhancement** — note.", ""].join("\n");
    const segments = segmentMarkdown(malformed);
    expect(segments.some((s) => s.kind === "callout")).toBe(false);
  });
});

describe("tables", () => {
  const cssdoc = segmentMarkdown(CSSDOC_PAGE);
  const tables = cssdoc.filter((s): s is Extract<Segment, { kind: "table" }> => s.kind === "table");
  const modifiers = tables[0];
  const tokens = tables[1];

  test("Modifiers table flags its Description column", () => {
    expect(modifiers.descCols).toEqual([1]);
  });

  test("Tokens table has no prose column", () => {
    expect(tokens.descCols).toEqual([]);
  });

  test("units cover header labels + prose cells, but not code columns or em-dash cells", () => {
    const units = collectUnits([modifiers]);
    const texts = units.map((u) => u.text);
    expect(texts).toContain("Modifier"); // header label → glossary
    expect(texts).toContain("Description");
    expect(texts).toContain("An AI action."); // description cell → prose
    expect(texts).toContain("A destructive action.");
    expect(texts).not.toContain("`.-color-ai`"); // code column, never translated
    expect(texts).not.toContain("—"); // empty description cell, skipped
    const proseTexts = units.filter((u) => u.kind === "prose").map((u) => u.text);
    expect(proseTexts).toEqual(["An AI action.", "A destructive action."]);
  });

  test("reassembly translates header + Description cells only, keeping code + structure", () => {
    const resolve = (text: string, kind: TranslationKind): string =>
      kind === "prose" ? `HU(${text})` : `[${text}]`;
    const out = renderOne(modifiers, resolve);
    expect(out).toBe(
      [
        "| [Modifier] | [Description] |",
        "| --- | --- |",
        "| `.-color-ai` | HU(An AI action.) |",
        "| `.-color-danger` | HU(A destructive action.) |",
        "| `.-size-lg` | — |",
      ].join("\n"),
    );
  });

  test("a table with an escaped pipe round-trips exactly", () => {
    const out = renderOne(tokens, identity);
    expect(out).toBe(
      [
        "| Token | Type | Value |",
        "| --- | --- | --- |",
        "| `--instui-font-family-base` | `[ <font-family-name> \\| <generic-font-family> ]#` | `Arial` |",
      ].join("\n"),
    );
  });

  test("a table that can't rebuild exactly falls back to preserve", () => {
    // Ragged padding the rebuilder would normalize → preserved whole instead of reformatted.
    const ragged = ["|A|B|", "| --- | --- |", "|  x  |  y  |"].join("\n");
    const segments = segmentMarkdown(ragged);
    expect(segments.some((s) => s.kind === "table")).toBe(false);
    expect(reassemble(segments, identity)).toBe(ragged);
  });

  test("preserves original table spacing when translating cells", () => {
    // Wide-spaced table like docs/compatibility.md: spacing should be preserved even after translating cells
    const wideSpaced = [
      "| Package | Description |",
      "| --- | --- |",
      "| `@instructure/ui-icons` | Some icons package |",
    ].join("\n");
    const segments = segmentMarkdown(wideSpaced);
    const tableSegment = segments.find((s) => s.kind === "table");
    expect(tableSegment?.kind).toBe("table");

    // Translate with a function that changes cell content
    const resolve = (text: string, _kind: TranslationKind): string =>
      text.includes("icons") ? "TRANSLATED_ICONS" : text;
    const out = reassemble([tableSegment!], resolve);

    // Spacing should match the input, not be normalized to minimal
    expect(out).toBe(
      [
        "| Package | Description |",
        "| --- | --- |",
        "| `@instructure/ui-icons` | TRANSLATED_ICONS |",
      ].join("\n"),
    );
  });
});

/** Reassemble a single segment in isolation (no inter-segment newline joins). */
function renderOne(segment: Segment, resolve: (t: string, k: TranslationKind) => string): string {
  return reassemble([segment], resolve);
}

describe("accessibility audit tables", () => {
  const table = [
    "<!-- accessibility-audit:start -->",
    '<table class="pantoken-a11y-table">',
    '<tr><th scope="row"><span class="pantoken-a11y-check">color-contrast</span></th><td><span class="instui-pill pantoken-doc-tag">Fail</span></td></tr>',
    "<tr><td><p><strong>Rebrand (light):</strong> Text <code>.-color-ai</code> is too faint.</p></td></tr>",
    "</table>",
    "<!-- accessibility-audit:end -->",
  ].join("\n");

  test("translates visible text, not markup or code", () => {
    const segments = segmentMarkdown(table);
    expect(segments.map((segment) => segment.kind)).toEqual(["audit"]);
    const texts = collectUnits(segments).map((unit) => unit.text);
    expect(texts).toContain("Fail");
    expect(texts).toContain(" Text ");
    expect(texts).not.toContain(".-color-ai");
    const out = reassemble(segments, (text) => (text === "Fail" ? "Hiba" : text));
    expect(out).toContain(">Hiba</span>");
    expect(out.replace("Hiba", "Fail")).toBe(table);
  });
});
