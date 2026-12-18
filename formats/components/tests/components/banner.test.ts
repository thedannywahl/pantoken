import { expect, test } from "vite-plus/test";
import { banner } from "../../src/components/banner/index.ts";
import { bannerCss } from "../../src/index.ts";
import { validate } from "../_validate.ts";

test("banner emits a valid record without token drift", () => {
  validate(banner);
});

test("banner reserves space only for present icon and close controls", () => {
  const css = bannerCss({ prefix: "custom" });
  expect(css).toContain("&:has(> .icon:not([hidden]))");
  expect(css).toContain("&:has(> :is(.close-button, .custom-close-button):not([hidden]))");
  expect(css).toContain(
    "padding-inline-start: calc(var(--_banner-padding-inline) + var(--_banner-icon-reserve))",
  );
  expect(css).toContain(
    "padding-inline-end: calc(var(--_banner-padding-inline) + var(--_banner-close-reserve))",
  );
  expect(css).toContain("inset-inline-start: var(--_banner-padding-inline)");
  expect(css).toContain(
    "inset-inline-end: var(--instui-component-banner-close-button-margin-right)",
  );
});
