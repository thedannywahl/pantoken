import { expect, test } from "vite-plus/test";
import { textAreaCss } from "../../src/index.ts";
import { textArea } from "../../src/components/text-area/index.ts";
import { validate } from "../_validate.ts";

test("text-area: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(textArea);
});

test("disabled text areas use a readable system-color surface with more contrast", () => {
  const css = textAreaCss({ prefix: "instui" });
  expect(css).toContain("@media (prefers-contrast: more)");
  expect(css).toContain("background-color: Canvas;");
  expect(css).toContain("border-color: CanvasText;");
  expect(css).toContain("color: CanvasText;");
});
