import { expect, test } from "vite-plus/test";
import { viewCss } from "../../src/index.ts";
import { view } from "../../src/components/view/index.ts";
import { validate } from "../_validate.ts";

test("view: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(view);
});

test("view is a neutral box primitive", () => {
  expect(viewCss({ prefix: "instui" })).toContain("@scope (.instui-view)");
  expect(viewCss({ prefix: "instui" })).toContain("display: block");
});

test("disabled View example uses the Button disabled styling", () => {
  expect(viewCss({ prefix: "instui" })).toContain(
    '<button class="instui-view instui-button -cursor-not-allowed" type="button" disabled>Notes unavailable</button>',
  );
});
