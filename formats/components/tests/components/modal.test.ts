import { expect, test } from "vite-plus/test";
import { parseCssDocs } from "@cssdoc/core";
import { Window } from "happy-dom";
import { modalBodyCss, modalCss, modalHeaderCss } from "../../src/index.ts";
import { modal } from "../../src/components/modal/index.ts";
import { collectExamples } from "../../scripts/audit-accessibility.ts";
import { norm } from "../_css.ts";
import { validate } from "../_validate.ts";

test("modal: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(modal);
});

test.each([
  ["modal", modalCss],
  ["modal.header", modalHeaderCss],
] as const)("%s audit examples expose their dialog titles as headings", (name, css) => {
  const examples = collectExamples(parseCssDocs(css({ prefix: "instui" })), [name]);
  expect(examples.length).toBeGreaterThan(0);
  const window = new Window();
  try {
    for (const example of examples) {
      window.document.body.innerHTML = example.html;
      const dialog = window.document.querySelector("dialog")!;
      const header = dialog.querySelector(".header")!;
      const heading = header.matches("h2") ? header : header.querySelector("h2");
      expect(heading?.textContent?.trim(), example.html).toBeTruthy();
      const labelId = dialog.getAttribute("aria-labelledby");
      if (labelId) expect(window.document.getElementById(labelId)).toBe(heading);
    }
  } finally {
    void window.happyDOM.abort();
  }
});

test("modal has sizes, a compact density, and an inverse scheme", () => {
  const css = norm(modalCss({ prefix: "instui" }));
  expect(css).toContain("@scope (.instui-modal)");
  expect(css).toMatch(/&\.-size-sm/u);
  expect(css).toMatch(/&\.-size-lg/u);
  expect(css).toMatch(/&\.-size-auto/u);
  expect(css).toMatch(/&\.-size-fullscreen/u);
  expect(norm(modalBodyCss({ prefix: "instui" }))).toContain(
    "var(--instui-component-modal-body-padding-compact)",
  );
  expect(css).toMatch(/&\.-color-inverse/u);
  expect(css).toContain("var(--instui-component-modal-inverse-background-color)");
  expect(css).toMatch(/dialog&\.-overflow-fit:not\(\[open\]\)\s*\{\s*display:\s*none/u);
  // Modals float, so they carry elevation (from the elevation plugin, like alert's shadow).
  expect(css).toContain("box-shadow: var(--instui-elevation-topmost)");
  // Native <dialog> support: UA reset + a ::backdrop dimmed by the Mask token.
  expect(css).toMatch(/dialog&/u);
  expect(css).toMatch(/dialog&::backdrop/u);
  expect(css).toContain("background: var(--instui-component-mask-background-color)");
});
