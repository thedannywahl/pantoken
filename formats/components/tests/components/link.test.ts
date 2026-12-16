import { expect, test } from "vite-plus/test";
import { linkCss } from "../../src/index.ts";
import { link } from "../../src/components/link/index.ts";
import { validate } from "../_validate.ts";

test("link: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(link);
});

test("disabled links use a readable system-color surface with more contrast", () => {
  const css = linkCss({ prefix: "instui" });
  expect(css).toContain("@media (prefers-contrast: more)");
  expect(css).toContain('.instui-link[aria-disabled="true"]');
  expect(css).toContain('.instui-link.-color-inverse[aria-disabled="true"]');
  expect(css).toContain("color: CanvasText;");
  expect(css).toContain("background: Canvas;");
});
