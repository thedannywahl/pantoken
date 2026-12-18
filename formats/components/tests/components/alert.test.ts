import { expect, test } from "vite-plus/test";
import { alertCss } from "../../src/index.ts";
import { alert } from "../../src/components/alert/index.ts";
import { validate } from "../_validate.ts";

test("alert: emits exactly one well-formed cssdoc record with no token drift", () => {
  validate(alert);
});

test("alert supports token-backed floating and inline status treatments", () => {
  const css = alertCss({ prefix: "instui" });
  expect(css).toContain("&:is(.-variant-success, .-color-success)");
  expect(css).toContain("&:is(.-variant-warning, .-color-warning)");
  expect(css).toContain("&:is(.-variant-error, .-color-danger, .-color-error)");
  for (const status of ["info", "success", "warning", "danger"]) {
    expect(css).toContain(`--instui-component-alert-${status}-background`);
    expect(css).toContain(`--instui-component-alert-${status}-background-inline`);
    expect(css).toContain(`--instui-component-alert-${status}-border-color`);
    expect(css).toContain(`--instui-component-alert-${status}-border-color-inline`);
  }
  expect(css).toContain("--instui-color-drop-shadow-shadow-color1");
  expect(css).toContain("--instui-drop-shadow-y-elevation4-dropshadow1");
  expect(css).toContain("--instui-component-text-base-on-color");
  expect(css).toContain("--pantoken-alert-icon-color");
  expect(css).toContain("&::after");
  expect(css).toContain("--instui-component-alert-icon-padding-left");
  expect(css).toContain("+ 0.75rem");
  expect(css).toContain("--instui-component-alert-icon-padding-vertical");
  expect(css).toContain("border-color: var(--instui-component-alert-info-border-color-inline)");
  expect(css).not.toContain("color-mix(");
  expect(css).toMatch(/&:is\(\s*\[class\^="-icon-"\],\s*\[class\*=" -icon-"\]/u);
  expect(css).toContain("content: none");
  // No icon/content wrapper classes anymore.
  expect(css).not.toContain(".instui-alert__icon");
  expect(css).not.toContain(".instui-alert__content");
  // Inline is a complete treatment; old no-shadow spellings remain functional aliases.
  expect(css).toMatch(
    /&:is\(\.-has-shadow-false,\s*\.-without-shadow\)\s*\{\s*box-shadow:\s*none/u,
  );
  expect(css).toMatch(/&\.-inline\s*\{[\s\S]*box-shadow:\s*none/u);
  expect(css).toContain("box-shadow: none");
  // A direct singleton and a two-button group form action rows. Unmodified actions become
  // primary or secondary by position; authored button modifiers opt out.
  expect(css).toContain("inline-size: fit-content");
  expect(css).toMatch(/&\s*>\s*\.button-group/u);
  expect(css).toContain("display: flex");
  expect(css).toContain("--instui-component-shared-tokens-spacing-general-space-md");
  expect(css).toContain("--instui-component-shared-tokens-spacing-gap-buttons");
  expect(css).toContain(".button-group > .instui-button");
  expect(css).toContain("--instui-component-base-button-small-height");
  expect(css).toContain("--instui-component-base-button-primary-inverse-hover-background");
  expect(css).toContain("--instui-component-base-button-secondary-on-color-disabled-border-color");
  expect(css).toContain("--instui-component-base-button-tertiary-hover-border-color");
  expect(css).toMatch(/&\.-inline\s*>\s*\.instui-button/u);
  expect(css).toContain("&.-screen-reader-only");
  expect(css).toMatch(/>\s*\.instui-close-button:not\(\[class\*="-size-"\]\)/u);
  expect(css).toContain("var(--instui-component-base-button-small-height)");
  expect(css).toContain("&:has(> .instui-close-button)");
  // Timeout mirrors InstUI milliseconds and defaults to a fade unless explicitly disabled.
  expect(css).toContain("@property --timeout");
  expect(css).toContain('syntax: "<integer>"');
  expect(css).toContain("--timeout: 0");
  expect(css).not.toContain(".instui-alert.-removing");
  expect(css).not.toContain("transition: opacity");
});

test("floating warning alerts use on-color text and actions, while inline alerts use base colors", () => {
  const css = alertCss({ prefix: "instui" });
  const warning = css.match(/&:is\(\.-variant-warning,\s*\.-color-warning\)\s*\{([^}]*)\}/u);

  expect(warning?.[1]).toContain("--instui-component-alert-warning-background");
  expect(warning?.[1]).not.toMatch(/(?:^|[;{])\s*color\s*:/u);
  expect(warning?.[1]).not.toContain("--pantoken-alert-icon-color:");
  expect(css).toMatch(/&\.-inline\s*\{[^}]*color:\s*var\(--instui-color-text-base\)/u);
  expect(css).not.toMatch(/&:is\(\.-inline,\s*\.-variant-warning/u);
});

test("alert supports text color and inline icon variants from v2.6.0", () => {
  const css = alertCss({ prefix: "instui" });
  // Text color variants.
  expect(css).toContain("&.-text-color-base");
  expect(css).toContain("--instui-component-alert-text-base");
  expect(css).toContain("&.-text-color-on-color");
  expect(css).toContain("--instui-component-alert-text-on-color");
  // Inline icon variants.
  expect(css).toContain("&.-icon-inline");
  expect(css).toContain("--instui-component-alert-info-icon-inline");
  expect(css).toContain("--instui-component-alert-success-icon-inline");
  expect(css).toContain("--instui-component-alert-warning-icon-inline");
  expect(css).toContain("--instui-component-alert-danger-icon-inline");
});
