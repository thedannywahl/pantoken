import { expect, test } from "vite-plus/test";
import { progressCss } from "../../src/index.ts";
import { progress } from "../../src/components/progress/index.ts";
import { validate } from "../_validate.ts";
import { norm } from "../_css.ts";
import { parseCssDocs } from "@cssdoc/core";
import { Window } from "happy-dom";
import { resolveExampleTargets } from "@pantoken/utils/example-targets";
import { exampleHtml } from "../../scripts/audit-accessibility.ts";

test("progress: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(progress);
});

test("progress bar meter colours are distinct semantic backgrounds on the root, plus animate", () => {
  const css = norm(progressCss({ prefix: "instui" }));
  // Meter rules are nested inside @scope, paired with deprecated -meter-color-* aliases via :is().
  expect(css).toMatch(
    /&:is\(\.-color-success,\s*\.-meter-color-success\)\s*\{\s*--pantoken-progress-fill:\s*var\(--instui-color-background-success\)/u,
  );
  expect(css).toContain("var(--instui-color-background-error)");
  expect(css).toMatch(
    /&\.-should-animate\s*>\s*\.bar\s*\{\s*@media \(prefers-reduced-motion: no-preference\)\s*\{\s*transition:\s*all\s*0\.5s/u,
  );
  expect(css).toContain("--value: var(--value-now)");
  expect(css).toContain("--min: 0");
  expect(css).toContain("--max: var(--value-max)");
  expect(css).toContain("(var(--value) - var(--min)) / (var(--max) - var(--min))");
  expect(css).toContain("@element progress,meter");
  // Two named @structure variants (cssdoc 0.11's @variant), named for the markup pattern (either can
  // host a <progress> or <meter>), not the element itself.
  expect(css).toContain(
    "@structure * @variant nested-label { * label { * .instui-progress { * .bar {} * .value {} * } * } * } * @variant external-label { * label {} * .instui-progress { * .bar {} * .value {} * } * } *",
  );
  expect(css).toContain('<label for="storage-used">Storage used</label>');
  expect(css).toContain('<meter id="storage-used"');
});

test("progress bar has sizes, the full meter palette, and an inverse scheme", () => {
  const css = norm(progressCss({ prefix: "instui" }));
  // Size modifiers are nested inside @scope with & selector.
  expect(css).toMatch(/&\.-size-sm\s*\{/u);
  expect(css).toMatch(/&\.-size-md\s*\{/u);
  expect(css).toMatch(/&\.-size-lg\s*\{/u);
  expect(css).toContain("@scope (.instui-progress)");
  // Meter colour modifiers are nested inside @scope, paired with deprecated -meter-color-* aliases.
  expect(css).toMatch(
    /&:is\(\.-color-info,\s*\.-meter-color-info\)\s*\{[\s\S]*--pantoken-progress-fill:/u,
  );
  expect(css).toMatch(
    /&:is\(\.-color-warning,\s*\.-meter-color-warning,\s*\.-meter-color-alert\)/u,
  );
  expect(css).toMatch(/&:is\(\.-color-danger,\s*\.-meter-color-danger\)/u);
  // color="primary-inverse": full border + inverse track/meter, overriding meterColor.
  expect(css).toMatch(/&\.-color-primary-inverse\s*\{[\s\S]*border-color:/u);
  expect(css).toContain("var(--instui-component-progress-bar-border-color)");
  expect(css).toContain("var(--instui-component-progress-bar-track-color-inverse)");
  // All rules nested inside @scope with & selector for root and child elements.
  expect(css).toMatch(/@scope\s*\(\.instui-progress\)\s*\{[\s\S]*&\s*\{[\s\S]*&\s*>\s*\.value/u);
});

test("progress bar can render its value overlaid inside the track via -render-value-inside", () => {
  const css = norm(progressCss({ prefix: "instui" }));
  expect(css).toMatch(
    /&\.-render-value-inside\s*>\s*\.value\s*\{\s*position:\s*absolute;\s*inset:\s*0;[\s\S]*display:\s*flex/u,
  );
  expect(css).toContain("align-items: center; justify-content: flex-start;");
});

test("progress bar falls back to a custom :indeterminate state for a valueless <progress>", () => {
  const css = norm(progressCss({ prefix: "instui" }));
  expect(css).toMatch(/&:indeterminate\s*>\s*\.bar/u);
  expect(css).toContain("animation: pantoken-progress-indeterminate");
  expect(css).toMatch(/&:indeterminate\s*>\s*\.value \{ visibility: hidden; \}/u);
});

test("inverse progress values use a readable system-color surface with more contrast", () => {
  const css = norm(progressCss({ prefix: "instui" }));
  expect(css).toContain("@media (prefers-contrast: more)");
  expect(css).toContain("color: CanvasText;");
  expect(css).toContain("background: Canvas;");
  expect(css).toContain("-webkit-text-fill-color: currentColor;");
  expect(css).toContain("&.-color-inverse:is(progress,meter)");
  expect(css).toContain("&.-color-primary-inverse:is(progress,meter)");
});

test("indeterminate progress audit example uses a visible label, not fallback text", () => {
  const [record] = parseCssDocs(progressCss({ prefix: "instui" }));
  const exampleIndex = resolveExampleTargets(record!).automatica11y[0]!;
  const example = exampleHtml(record!.examples[exampleIndex]!.text);
  const window = new Window();
  try {
    window.document.body.innerHTML = example;
    const indicator = window.document.querySelector("progress:not([value])");
    expect(indicator).not.toBeNull();
    expect(indicator!.textContent.trim()).toBe("");
    expect(indicator!.closest("label")?.textContent).toContain("Finding files");
  } finally {
    void window.happyDOM.abort();
  }
});
