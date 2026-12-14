import { expect, test } from "vite-plus/test";
import { numberInputCss } from "../../src/index.ts";
import { numberInput } from "../../src/components/number-input/index.ts";
import { validate } from "../_validate.ts";
import { parseCssDocs } from "@cssdoc/core";
import { Window, type HTMLButtonElement } from "happy-dom";
import { readFileSync } from "node:fs";
import { exampleHtml } from "../../scripts/audit-accessibility.ts";

test("number-input: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(numberInput);
});

test("number-input has a +/- arrow column from the arrows tokens and hides native spinners", () => {
  const css = numberInputCss({ prefix: "instui" });
  expect(css).toContain("@scope (.instui-number-input)");
  expect(css).toContain("& .arrows");
  expect(css).toContain("var(--instui-component-text-input-arrows-background-color)");
  expect(css).toContain("var(--instui-color-icon-interactive-action-secondary-base)");
  expect(css).toContain("::-webkit-inner-spin-button");
  expect(css).toContain("appearance: textfield");
});

test("number-input examples keep redundant hidden arrows out of the tab order", () => {
  const [record] = parseCssDocs(numberInputCss({ prefix: "instui" }));
  expect(record!.examples.length).toBeGreaterThan(0);
  for (const example of record!.examples) {
    const window = new Window();
    try {
      window.document.body.innerHTML = exampleHtml(example.text);
      const facades = [...window.document.querySelectorAll(".instui-number-input")];
      expect(facades.length).toBeGreaterThan(0);
      for (const facade of facades) {
        const inputs = [...facade.querySelectorAll("input")];
        expect(inputs).toHaveLength(1);
        const input = inputs[0]!;
        expect(input.type).toBe("number");
        const label =
          input.getAttribute("aria-label")?.trim() ||
          [...(input.labels ?? [])]
            .map((element) => element.textContent.trim())
            .join(" ")
            .trim();
        expect(label).toBeTruthy();
        if (!input.disabled) expect(input.tabIndex).toBe(0);
        const arrows = [...facade.querySelectorAll<HTMLButtonElement>(".arrows button")];
        expect(arrows).toHaveLength(2);
        for (const arrow of arrows) {
          expect(arrow.getAttribute("aria-hidden")).toBe("true");
          expect(arrow.getAttribute("tabindex")).toBe("-1");
          expect(arrow.disabled).toBe(input.disabled || input.readOnly);
        }
      }
    } finally {
      void window.happyDOM.abort();
    }
  }
});

test.each(["audit", "demo"] as const)(
  "number-input %s pointer controls update the input without moving focus",
  (example) => {
    const window = new Window();
    try {
      if (example === "audit") {
        const [record] = parseCssDocs(numberInputCss({ prefix: "instui" }));
        const audit = record!.examples.find((item) => item.text.includes("audit-qty-small"));
        expect(audit).toBeDefined();
        window.document.body.innerHTML = exampleHtml(audit!.text);
        const script = window.document.querySelector("script");
        expect(script).not.toBeNull();
        window.eval(script!.textContent);
      } else {
        window.document.body.innerHTML = readFileSync(
          new URL("../../../../docs/demos/number-input/index.html", import.meta.url),
          "utf8",
        );
        window.eval(
          readFileSync(
            new URL("../../../../docs/demos/number-input/script.js", import.meta.url),
            "utf8",
          ),
        );
      }

      const facade = window.document.querySelector(".instui-number-input")!;
      const input = facade.querySelector("input")!;
      const [up, down] = facade.querySelectorAll("button");
      const events: string[] = [];
      input.addEventListener("input", () => events.push("input"));
      input.addEventListener("change", () => events.push("change"));
      input.focus();
      const pointerDown = new window.Event("pointerdown", { cancelable: true });
      up!.dispatchEvent(pointerDown);
      expect(pointerDown.defaultPrevented).toBe(true);
      up!.click();
      expect(input.value).toBe("2");
      expect(window.document.activeElement).toBe(input);
      expect(events).toEqual(["input", "change"]);
      down!.click();
      expect(input.value).toBe("1");
      expect(window.document.activeElement).toBe(input);
      input.value = "10";
      events.length = 0;
      up!.click();
      expect(input.value).toBe("10");
      expect(events).toEqual([]);
    } finally {
      void window.happyDOM.abort();
    }
  },
);
