import { expect, test } from "vite-plus/test";
import { parseCssDocs } from "@cssdoc/core";
import { radioCss } from "../../src/index.ts";
import { radio } from "../../src/components/radio/index.ts";
import { validate } from "../_validate.ts";

test("radio: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(radio);
});

test("radio is a custom-appearance control with an inset dot and sizes", () => {
  const css = radioCss({ prefix: "instui" });
  expect(css).toContain("appearance: none");
  expect(css).toContain("var(--instui-component-radio-input-border-selected-color)");
  expect(css).toContain("var(--instui-component-radio-input-checked-inset-md)");
  // The dot-control sizes are scoped away from the toggle variant.
  expect(css).toMatch(/&:not\(\.-variant-toggle\):not\(\.-toggle\)\.-size-sm/u);
  expect(css).toMatch(/&:not\(\.-variant-toggle\):not\(\.-toggle\)\.-size-lg/u);
  expect(css).toContain("var(--instui-component-radio-input-background-disabled-color)");
});

test("radio has a variant=toggle segmented-button form with context colours and readonly", () => {
  const css = radioCss({ prefix: "instui" });
  // Dot-control rules are scoped away from the toggle variant (and its deprecated -toggle alias).
  expect(css).toMatch(/&:not\(\.-variant-toggle\):not\(\.-toggle\)\s+input\[type="radio"\]/u);
  // Toggle button + the four context fills.
  expect(css).toContain("&:is(.-variant-toggle, .-toggle)");
  expect(css).toContain("var(--instui-component-radio-input-toggle-background-off)");
  expect(css).toContain("&:is(.-variant-toggle, .-toggle).-context-success");
  expect(parseCssDocs(radio.rules("instui-"))[0]?.modifiers).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: "-toggle",
        alias: expect.objectContaining({ canonical: "-variant-toggle" }),
      }),
    ]),
  );
  expect(css).toContain("var(--instui-component-radio-input-toggle-background-danger)");
  expect(css).toContain("var(--instui-component-radio-input-toggle-background-warning)");
  expect(css).toContain("var(--instui-component-radio-input-toggle-handle-text)");
  // Readonly (standard form).
  expect(css).toContain("var(--instui-component-radio-input-label-readonly-color)");
});

test("disabled radios retain readable labels and selected toggles under contrast preferences", () => {
  const css = radioCss({ prefix: "instui" });
  expect(css).toContain("@media (prefers-contrast: more), (prefers-contrast: less)");
  expect(css).toContain(":scope:not(.-variant-toggle):not(.-toggle):has(input:disabled)");
  expect(css).toContain(":scope:is(.-variant-toggle, .-toggle):has(input:checked:disabled)");
  expect(css).toContain(":scope:not(.-variant-toggle):not(.-toggle):has(input:disabled):hover");
  expect(css).toContain("color: CanvasText;");
  expect(css).toContain("background: Canvas;");
  expect(css).toContain("-webkit-text-fill-color: currentColor;");
  expect(css).toContain("text-decoration: underline;");
});
