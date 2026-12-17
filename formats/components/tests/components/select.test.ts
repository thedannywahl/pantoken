import { expect, test } from "vite-plus/test";
import { selectCss } from "../../src/index.ts";

test("selectCss is an experimental @supports enhancement of simple-select using options-item tokens", () => {
  const css = selectCss({ prefix: "instui" });
  // Everything is gated behind the experimental customizable-select feature query.
  expect(css).toContain("@supports (appearance: base-select)");
  expect(css).toContain("appearance: base-select");
  expect(css).toContain("@scope (.instui-simple-select)");
  expect(css).toMatch(/&::picker\(select\)/u);
  expect(css).toMatch(/&\s+option/u);
  expect(css).toMatch(/&\s+option::checkmark/u);
  // Options are painted from the options-item token family (panel + hover + selected).
  expect(css).toContain("var(--instui-component-options-item-background)");
  expect(css).toContain("var(--instui-component-options-item-highlighted-background)");
  expect(css).toContain("var(--instui-component-options-item-selected-background)");
  // Selected state includes highlighted-background for hover/focus states.
  expect(css).toContain("var(--instui-component-options-item-selected-highlighted-background)");
  // It targets simple-select — no new component class.
  expect(css).not.toContain(".instui-select ");
});

test("selected option uses a theme-aware trailing check and retains a visible focus outline", () => {
  const css = selectCss({ prefix: "custom" });
  expect(css).toContain("@scope (.custom-simple-select)");
  expect(css).toContain("var(--instui-component-options-item-selected-indicator-color)");
  expect(css).toContain("var(--instui-icon-check)");
  expect(css).toContain("margin-inline-start: auto");
  expect(css).toContain("order: 1");
  expect(css).toContain("max-inline-size: 100vw");
  expect(css).toContain("overflow-wrap: anywhere");
  expect(css).toContain("@media (forced-colors: active)");
  expect(css).toContain("forced-color-adjust: preserve-parent-color");
  expect(css).toMatch(/option:focus\s*\{[^}]*--instui-focus-outline-width/u);
  expect(css).not.toContain("outline: none");
  expect(css).not.toContain("stroke='%23ffffff'");
});

test("disabled options keep disabled styling when selected or hovered", () => {
  const css = selectCss();
  expect(css).toContain("option:not(:disabled):hover");
  expect(css).toContain("option:checked:not(:disabled):hover");
  expect(css).toMatch(
    /option:checked:disabled\s*\{[^}]*--instui-component-options-item-background[^}]*--instui-component-text-input-text-disabled-color[^}]*cursor:\s*not-allowed/u,
  );
  expect(css).toMatch(
    /option:checked:disabled\s*\{[^}]*forced-colors: active[^}]*color:\s*GrayText/u,
  );
  expect(css).toMatch(/option:disabled::checkmark\s*\{[^}]*color:\s*inherit/u);
});
