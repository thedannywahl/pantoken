import { expect, test } from "vite-plus/test";
import { capabilitiesOf } from "@pantoken/plugin-kit";
import { unknownReferences } from "@pantoken/utils";
import { byTheme } from "@pantoken/tokens";
import * as customComponentExports from "../src/index.ts";
import {
  agentShellRules,
  aiGradientRules,
  breakpointDeclarations,
  buttonSetRules,
  customComponents,
  logoRules,
  skeletonLoaderRules,
  segmentedControlRules,
} from "../src/index.ts";

const cssOf = (plugin: ReturnType<typeof customComponents>): string => {
  const out = plugin.css?.({ tokens: [], css: "" });
  return (out && "append" in out ? (out.append as string) : "") || "";
};

test("is a css-only plugin", () => {
  expect(capabilitiesOf(customComponents())).toEqual(["css"]);
});

test("extra-small breakpoint is declared in the plugin CSS", () => {
  const declaration = breakpointDeclarations();
  expect(declaration).toContain("--instui-breakpoints-xs: 20em;");
  expect(cssOf(customComponents())).toContain(declaration);
});

test("appends by default, prepends when asked", () => {
  const appended = customComponents().css?.({ tokens: [], css: "" });
  expect(appended).toHaveProperty("append");
  const prepended = customComponents({ position: "prepend" }).css?.({ tokens: [], css: "" });
  expect(prepended).toHaveProperty("prepend");
});

test("Card and Banner are not emitted or exported by the custom-components plugin", () => {
  expect(customComponentExports).not.toHaveProperty("cardRules");
  expect(customComponentExports).not.toHaveProperty("bannerRules");
  expect(cssOf(customComponents())).not.toMatch(/\.instui-(?:card|banner)(?:[\s.{:#]|\[|$)/u);
});

test("every custom component appears in the plugin css output", () => {
  const css = cssOf(customComponents());
  expect(css).toContain(agentShellRules());
  expect(css).toContain(aiGradientRules());
  expect(css).toContain(logoRules());
  expect(css).toContain(buttonSetRules());
  expect(css).toContain(skeletonLoaderRules());
  expect(css).toContain(segmentedControlRules());
});

test("agent shell can shrink to a narrow container", () => {
  expect(agentShellRules()).toContain("box-sizing: border-box;");
  expect(agentShellRules()).toContain("min-width: min(320px, 100%);");
});

test("segmented control uses native radio states and the three upstream sizes", () => {
  const css = segmentedControlRules();
  expect(css).toContain(".instui-segmented-control");
  expect(css).toContain("&:has(input:checked)");
  expect(css).toContain("&:has(input:focus-visible)");
  expect(css).toContain("&:has(input:disabled)");
  expect(css).toContain("0 2px 4px 2px var(--instui-color-drop-shadow-shadow-color2)");
  expect(css).toContain("0 1px 2px 0 var(--instui-color-drop-shadow-shadow-color1)");
  expect(css).toContain("--instui-drop-shadow-y-elevation3-dropshadow2");
  expect(css).toContain("--instui-drop-shadow-blur-elevation3-dropshadow1");
  expect(css).not.toContain("--instui-elevation-depth1");
  for (const size of ["sm", "md", "lg"]) {
    expect(css).toContain(`--instui-component-segmented-control-height-${size}`);
    expect(css).toContain(`--instui-component-segmented-control-font-size-${size}`);
    expect(css).toContain(`--instui-component-segmented-control-item-padding-horizontal-${size}`);
  }
  expect(css).toContain(".overflow-start");
  expect(css).toContain(".overflow-end");
  expect(segmentedControlRules("my-")).toContain(".my-segmented-control");
  expect(segmentedControlRules("")).toContain(".segmented-control {");
});

test("segmented control arrow-padding-lg variant applies padding to arrow icons", () => {
  const css = segmentedControlRules();
  expect(css).toContain("&.-arrow-padding-lg");
  expect(css).toContain("var(--instui-component-segmented-control-arrow-padding-lg)");
});

test("segmented control keeps the track focus outline inside its clipping boundary", () => {
  expect(segmentedControlRules()).toMatch(
    /> \.viewport > \.track > label:has\(input:focus\)\s*\{\s*outline-offset:\s*calc\(-1 \* var\(--instui-focus-outline-width\)\)/u,
  );
  expect(segmentedControlRules()).toMatch(
    /> \.viewport > \.track > label:has\(input:checked:focus-visible\)\s*\{\s*outline-color:\s*currentColor/u,
  );
});

test("segmented control preserves a selected-state cue in forced colors", () => {
  expect(segmentedControlRules()).toMatch(
    /&:has\(input:checked\)\s*\{[^}]*@media \(forced-colors: active\)\s*\{\s*text-decoration: underline/u,
  );
});

test("segmented control keeps selected text readable in less-contrast mode and focus visible in forced colors", () => {
  const css = segmentedControlRules();
  expect(css).toContain("@media (prefers-contrast: less)");
  expect(css).toContain("color: CanvasText;");
  expect(css).toContain("-webkit-text-fill-color: currentColor;");
  expect(css).toContain("background: Canvas;");
  expect(css).toContain("> label:has(input:checked:disabled)");
  expect(css).toContain("> .viewport > .track > label:has(input:checked:disabled)");
  expect(css).toContain("label:has(input:focus)");
  expect(css).toContain("outline: var(--instui-focus-outline-width) solid Highlight;");
  expect(css).toContain("outline-color: Highlight;");
});

test("segmented control references only upstream or shared elevation/focus tokens", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const drift = unknownReferences(segmentedControlRules(), byTheme(theme)).filter(
      (name) =>
        !name.startsWith("--instui-elevation-") &&
        !name.startsWith("--instui-focus-") &&
        !name.startsWith("--instui-component-segmented-control-"),
    );
    expect(drift).toEqual([]);
  }
});

test("skeleton loader supports prefixing and all decorative variants", () => {
  const css = skeletonLoaderRules();
  expect(css).toContain(".instui-skeleton-loader");
  expect(css).toContain(".skeleton-row");
  expect(css).toContain("&.-type-text");
  expect(css).toContain("&.-type-avatar");
  expect(css).toContain("&.-type-image");
  expect(css).toContain("::before");
  expect(skeletonLoaderRules("my-")).toContain(".my-skeleton-loader");
  expect(skeletonLoaderRules("")).toContain(".skeleton-loader {");
});

test("skeleton text rows use size-specific heights and internal leading", () => {
  const css = skeletonLoaderRules();
  expect(css).toContain("&.-size-md");
  for (const size of ["xxs", "xs", "sm", "md", "lg", "xl", "xxl"]) {
    expect(css).toContain(`--instui-component-skeleton-loader-text-height-${size}`);
    expect(css).toContain(`--instui-component-skeleton-loader-text-padding-${size}`);
  }
  expect(css).toContain("padding-block: var(--pantoken-skeleton-padding)");
  expect(css).toContain("margin-block: var(--pantoken-skeleton-padding)");
  expect(css).not.toContain("row-gap:");
});

test("skeleton shimmer shares its phase, stops after three cycles, and respects reduced motion", () => {
  const css = skeletonLoaderRules();
  expect(css).toContain("inherits: true");
  expect(css).toContain("--instui-component-skeleton-loader-duration");
  expect(css).toContain("--instui-component-skeleton-loader-bezier");
  expect(css).toContain("cubic-bezier(var(--instui-component-skeleton-loader-bezier)) 3 forwards");
  expect(css).toContain("background-position: calc(100% - var(--pantoken-skeleton-sweep))");
  expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  expect(css).toContain("animation: none");
});

test("skeleton loader references only available tokens in each theme", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    expect(unknownReferences(skeletonLoaderRules(), byTheme(theme))).toEqual([]);
  }
});

test("buttonSetRules emits prefixed and unprefixed selectors", () => {
  expect(buttonSetRules()).toContain(".instui-button-set");
  expect(buttonSetRules("my-")).toContain(".my-button-set");
  expect(buttonSetRules("")).toContain(".button-set {");
});

test("button-set joins show one shared 1px border that -without-seam hides", () => {
  const css = buttonSetRules("instui-");
  expect(css).toContain(".instui-button-set {");
  expect(css).toContain("gap: 0");
  expect(css).toContain("flex-wrap: nowrap");
  expect(css).not.toContain("flex-wrap: wrap");
  expect(css.match(/\.instui-button-set \{[^}]*\}/u)?.[0]).not.toContain("box-shadow");
  expect(css).toContain(".instui-button-set > .instui-button {");
  expect(css).toContain("border-radius: 0");
  expect(css).toContain(
    ".instui-button-set:is(:not(.-color-ai-secondary), .-without-seam) > .instui-button:not(:first-child) {\n  border-inline-start: 0;",
  );
  expect(css).toContain(
    ".instui-button-set.-color-ai-secondary:not(.-without-seam) {\n  gap: var(--instui-border-width-sm);",
  );
  expect(css).toContain("margin-inline-start: calc(-1 * var(--instui-border-width-sm))");
  expect(css).toContain(
    ".instui-button-set.-without-seam > .instui-button:not(:last-child) {\n  border-inline-end-width: 0;",
  );
  expect(css).toContain(".instui-button-set > .instui-button:first-child");
  expect(css).toContain(
    "border-start-start-radius: var(--instui-component-base-button-border-radius)",
  );
  expect(css).toContain(".instui-button-set > .instui-button:last-child");
  expect(css).toContain(
    "border-start-end-radius: var(--instui-component-base-button-border-radius)",
  );
});

test("button-set cascades -size-sm and -toggle defaults to unmodified children", () => {
  const css = buttonSetRules("instui-");
  expect(css).toContain('.instui-button-set.-size-sm > .instui-button:not([class*="-size-"])');
  expect(css).toContain("var(--instui-component-base-button-small-height)");
  expect(css).toContain('.instui-button-set.-toggle > .instui-button[aria-pressed="true"]');
  expect(css).toContain("var(--instui-color-background-interactive-action-secondary-active)");
});

test("button-set preserves pressed toggle borders in forced colors", () => {
  const css = buttonSetRules("instui-");
  expect(css).toMatch(
    /@media \(forced-colors: active\) \{\s*\.instui-button-set\.instui-button-set\.-toggle > \.instui-button,\s*\.instui-button-set\.instui-button-set > \.instui-button\.-toggle \{\s*border: 3px solid currentColor;\s*\}\s*\.instui-button-set\.instui-button-set\.-toggle > \.instui-button\[aria-pressed="true"\],\s*\.instui-button-set\.instui-button-set > \.instui-button\.-toggle\[aria-pressed="true"\] \{\s*border-style: double;/u,
  );
});

test("button-set disabled buttons use readable system colors with more contrast", () => {
  const css = buttonSetRules("instui-");
  expect(css).toContain("@media (prefers-contrast: more)");
  expect(css).toContain(
    '.instui-button-set.instui-button-set > .instui-button.instui-button:is(:disabled, [aria-disabled="true"])',
  );
  expect(css).toContain("background: Canvas;");
  expect(css).toContain("border-color: CanvasText;");
  expect(css).toContain("color: CanvasText;");
});

test("button-set provides a non-color pressed cue for group-default toggles", () => {
  const css = buttonSetRules("instui-");
  const rule = css.match(
    /\.instui-button-set\.-toggle > \.instui-button\[aria-pressed="true"\],\s*\.instui-button-set > \.instui-button\.-toggle\[aria-pressed="true"\] \{[^}]*\}/u,
  )?.[0];
  expect(rule).toContain("box-shadow: inset 0 -3px 0 currentColor;");
  expect(rule).toContain("-webkit-text-fill-color: currentColor;");
  expect(rule).toContain("background-clip: border-box;");
});

test("button-set block children share the row without overriding a child block modifier", () => {
  const css = buttonSetRules("instui-");
  expect(css).toContain(
    ".instui-button-set.-display-block > .instui-button:not(.-display-block) {\n  display: flex;\n  flex-shrink: 1;\n  min-inline-size: 0;\n  width: 100%;",
  );
});

test("button-set cascades -color-secondary to unmodified children only", () => {
  const css = buttonSetRules("instui-");
  expect(css).toContain(
    '.instui-button-set.-color-secondary > .instui-button:not([class*="-color-"])',
  );
  expect(css).toContain("var(--instui-component-base-button-secondary-background)");
  // A button's own -color-* class is excluded from every cascaded rule, so button.css's
  // higher-specificity same-element rule for `.instui-button.-color-primary` still applies.
  expect(css).not.toContain(".instui-button-set.-color-secondary > .instui-button.-color-primary");
});

test.each([
  ["sm", "small"],
  ["md", "medium"],
  ["lg", "large"],
])("button-set -size-%s preserves a per-button square trigger", (size, tokenSize) => {
  for (const prefix of ["instui-", "my-", ""]) {
    const css = buttonSetRules(prefix);
    const selector = `.${prefix}button-set.-size-${size}`;
    const squareRule = css
      .split("}")
      .find(
        (rule) =>
          rule.includes(selector) &&
          rule.includes(".-shape-square") &&
          rule.includes("inline-size:"),
      );
    expect(squareRule).toBeDefined();
    expect(squareRule).toContain(`> .${prefix}button:not([class*="-size-"])`);
    expect(squareRule).toContain(
      `inline-size: var(--instui-component-base-button-${tokenSize}-height);`,
    );
    expect(css).toContain(
      `${selector} > .${prefix}button:not([class*="-size-"]) {\n  font-size: var(--instui-component-base-button-${tokenSize}-font-size);\n  min-height: var(--instui-component-base-button-${tokenSize}-height);`,
    );
  }
});

test("button-set never cascades -icon-* from the group", () => {
  const css = buttonSetRules("instui-");
  expect(css).not.toMatch(/\.instui-button-set\.-icon-/u);
  expect(css).toContain(':is([class^="-icon-"], [class*=" -icon-"])');
  expect(css).not.toContain('[class*="-icon-"]');
});

test.each([
  ["sm", "small"],
  ["md", "medium"],
  ["lg", "large"],
])("button-set -width-half follows -size-%s without overriding child sizes", (size, tokenSize) => {
  for (const prefix of ["instui-", "my-", ""]) {
    const css = buttonSetRules(prefix);
    const group = `.${prefix}button-set.${prefix}button-set`;
    const button = `.${prefix}button.${prefix}button.${prefix}button.-width-half`;
    expect(css).toContain(
      `${group}.-size-${size}\n  > ${button}:not([class*="-size-"]),\n${group} > ${button}.-size-${size} {\n  inline-size: calc(var(--instui-component-base-button-${tokenSize}-height) / 2);`,
    );
    expect(css).toContain(
      `${group} > ${button} {\n  inline-size: calc(var(--instui-component-base-button-medium-height) / 2);\n  min-inline-size: 24px;\n  aspect-ratio: auto;\n  padding-inline: 0;\n  gap: 0;`,
    );
    expect(css).toContain(`${group} > ${button}::before {\n  inline-size: min(1em, 100%);`);
    expect(css).not.toContain(`.${prefix}button-set.-width-half`);
  }
});

test("button-set references only real tokens per theme", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const drift = unknownReferences(buttonSetRules("instui-"), byTheme(theme));
    expect(drift).toEqual([]);
  }
});

test("aiGradientRules emits AI border/background helpers in the plugin API", () => {
  const css = aiGradientRules();
  expect(css).toContain(":where(*) .--border-color-ai");
  expect(css).toContain(":where(*) .--background-ai");
  expect(css).toContain("linear-gradient");
  expect(css).toContain("background-clip: padding-box, border-box");
  expect(css).toContain(":dir(rtl)");
});

test("agentShellRules emits prefixed and unprefixed selectors", () => {
  expect(agentShellRules()).toContain(".instui-agent-shell");
  expect(agentShellRules("my-")).toContain(".my-agent-shell");
  expect(agentShellRules("")).toContain(".agent-shell");
});

test("banner border modifier is computed in every vendored theme", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const token = byTheme(theme).find(
      ({ name }) => name === "--instui-component-banner-border-color",
    );
    // The upstream alpha modifier is materialised: a literal in flatValue, and a reference-
    // preserving color-mix() in the CSS value.
    expect(token?.flatValue ?? token?.value).toMatch(
      /^(?:#[0-9a-f]{8}|light-dark\(#[0-9a-f]{8}, #[0-9a-f]{8}\))$/iu,
    );
    expect(token?.flatValue ?? token?.value).not.toContain("var(");
  }
});

test("banner color backgrounds resolve through the upstream pastel tokens", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const tokens = byTheme(theme);
    const valueOf = (name: string): string =>
      tokens.find((token) => token.name === name)?.value ?? "";
    expect(valueOf("--instui-component-banner-violet-background")).toBe(
      "var(--instui-color-background-pastel-violet)",
    );
    expect(valueOf("--instui-component-banner-sea-background")).toBe(
      "var(--instui-color-background-pastel-sea)",
    );
    expect(valueOf("--instui-color-background-pastel-violet")).not.toBe("");
    expect(valueOf("--instui-color-background-pastel-sea")).not.toBe("");
  }
});
