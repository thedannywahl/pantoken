import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import postcss, { type Declaration, type Rule } from "postcss";
import { expect, test } from "vite-plus/test";
import { danglingReferences } from "@pantoken/utils";
import { lucideLicense } from "@pantoken/tokens/license";
import {
  buttonCss,
  cardCss,
  chromeCss,
  containerCss,
  inputsCss,
  textCss,
} from "../generated/embedded.ts";
import { buildPendoCss } from "../src/build.ts";
import { COMPONENTS, LAYER_ORDER, PENDO_VARS_CSS } from "../src/layers.ts";

function findRule(css: string, predicate: (rule: Rule) => boolean): Rule {
  let match: Rule | undefined;
  postcss.parse(css).walkRules((rule) => {
    if (!match && predicate(rule)) match = rule;
  });
  if (!match) throw new Error("Expected CSS rule was not found");
  return match;
}

function findDeclaration(rule: Rule, property: string): Declaration | undefined {
  return rule.nodes.find(
    (node): node is Declaration => node.type === "decl" && node.prop === property,
  );
}

function declaration(rule: Rule, property: string): string | undefined {
  return findDeclaration(rule, property)?.value;
}

test.each(["secondaryButton", "tertiaryButton"])(
  "native and ARIA-disabled %s buttons share their disabled appearance",
  (variant) => {
    const rule = findRule(
      buttonCss,
      (candidate) =>
        candidate.selector === '&:is(:disabled, [aria-disabled="true"])' &&
        candidate.parent?.type === "rule" &&
        candidate.parent.selector.includes(`._pendo-button-${variant}`),
    );
    expect(declaration(rule, "cursor")).toBe("not-allowed");
    expect(declaration(rule, "color")).toContain("disabled-text-color");
  },
);

test("selected survey ratings use the same primary colors as guide buttons", () => {
  const primary = findRule(buttonCss, (rule) =>
    rule.selector.startsWith("._pendo-button-primaryButton:not"),
  );
  const selected = findRule(inputsCss, (rule) =>
    rule.selector.includes(
      'input.pendo-radio:checked + label.pendo-radio[class*="_pendo-number-scale-poll-"]',
    ),
  );
  for (const property of ["background", "border-color", "color"]) {
    expect(declaration(selected, property)).toBe(declaration(primary, property));
  }
  expect(declaration(selected, "text-decoration")).toBe("underline");
});

test("italic text and disabled links retain their text states", () => {
  expect(
    declaration(
      findRule(textCss, (rule) => rule.selector === "._pendo-text-italic"),
      "font-style",
    ),
  ).toBe("italic");
  const disabled = findRule(
    textCss,
    (rule) =>
      rule.selector === '&:is(:disabled, [aria-disabled="true"])' &&
      rule.parent?.type === "rule" &&
      rule.parent.selector === "._pendo-text-link",
  );
  expect(declaration(disabled, "cursor")).toBe("not-allowed");
});

test("forced-colors glyph overrides beat the important base backgrounds", () => {
  const overrides: Rule[] = [];
  postcss.parse(buildPendoCss()).walkRules((rule) => {
    if (
      rule.parent?.type === "atrule" &&
      rule.parent.name === "media" &&
      rule.parent.params === "(forced-colors: active)" &&
      declaration(rule, "background") === "CanvasText"
    ) {
      overrides.push(rule);
    }
  });
  expect(overrides).toHaveLength(2);
  for (const rule of overrides) {
    expect(findDeclaration(rule, "background")?.important).toBe(true);
  }
});

test("increased contrast styles apply to disabled guide buttons", () => {
  const rule = findRule(
    buildPendoCss(),
    (candidate) =>
      candidate.parent?.type === "atrule" &&
      candidate.parent.name === "media" &&
      candidate.parent.params === "(prefers-contrast: more)" &&
      candidate.selector.includes("._pendo-button-secondaryButton"),
  );
  expect(findDeclaration(rule, "background")?.value).toBe("Canvas");
  expect(findDeclaration(rule, "color")?.value).toBe("CanvasText");
  expect(findDeclaration(rule, "color")?.important).toBe(true);
});

test("forced colors preserve survey radio selections", () => {
  const normalRadio = findRule(
    inputsCss,
    (rule) =>
      rule.parent?.type === "atrule" &&
      rule.parent.params === "(forced-colors: active)" &&
      rule.selector.includes("._pendo-multi-choice-poll-select-border input.pendo-radio"),
  );
  expect(declaration(normalRadio, "appearance")).toBe("auto");
});

test("survey radios use the current component hover and disabled states", () => {
  const radioRule = (rule: Rule) =>
    rule.parent?.type === "rule" &&
    rule.parent.selector.includes("._pendo-multi-choice-poll-select-border input.pendo-radio");
  const hover = findRule(inputsCss, (rule) => rule.selector === "&:hover" && radioRule(rule));
  const disabled = findRule(inputsCss, (rule) => rule.selector === "&:disabled" && radioRule(rule));
  expect(declaration(hover, "border-color")).toBe(
    "var(--instui-component-radio-input-border-hover-color)",
  );
  expect(declaration(disabled, "background-color")).toBe(
    "var(--instui-component-radio-input-background-disabled-color)",
  );
  expect(declaration(disabled, "border-color")).toBe(
    "var(--instui-component-radio-input-border-disabled-color)",
  );
  expect(declaration(disabled, "cursor")).toBe("not-allowed");
  const contrast = findRule(
    buildPendoCss(),
    (rule) =>
      rule.parent?.type === "atrule" &&
      rule.parent.params === "(prefers-contrast: more)" &&
      rule.selector.includes("input.pendo-radio:disabled"),
  );
  expect(findDeclaration(contrast, "color")?.value).toBe("CanvasText");
  expect(findDeclaration(contrast, "color")?.important).toBe(true);
});

test("PMF radio groups are excluded from generic rating-scale styles", () => {
  const scaleRules: Rule[] = [];
  postcss.parse(inputsCss).walkRules((rule) => {
    if (rule.selector.includes(':not([id*="survey-single-choice"]')) scaleRules.push(rule);
  });
  expect(scaleRules.length).toBeGreaterThan(0);
  for (const rule of scaleRules) {
    expect(rule.selector).toContain(
      ':not([id*="survey-single-choice"], [id*="survey-pmf-answers"])',
    );
  }
  const rows = findRule(
    inputsCss,
    (rule) =>
      rule.selector.includes('[id*="survey-pmf-answers"]') &&
      rule.selector.includes("span:has(.pendo-radio)"),
  );
  expect(declaration(rows, "min-height")).toBe("24px");
});

test("forced colors preserve masked select indicators", () => {
  const indicators = findRule(
    buildPendoCss(),
    (rule) =>
      rule.parent?.type === "atrule" &&
      rule.parent.params === "(forced-colors: active)" &&
      rule.selector.includes("select._pendo-multi-choice-poll-select option:checked::after"),
  );
  expect(indicators.selector).toContain(
    '._pendo-multi-choice-poll-select-border[id^="pendo-select-container-"]',
  );
  expect(findDeclaration(indicators, "background-color")?.value).toBe("CanvasText");
  expect(findDeclaration(indicators, "background-color")?.important).toBe(true);
  expect(findDeclaration(indicators, "forced-color-adjust")?.value).toBe("none");
});

test.each([
  ["._pendo-open-text-poll-input", "text-area"],
  ["select._pendo-multi-choice-poll-select", "text-input"],
])("disabled %s controls use the component state", (selector, token) => {
  const rule = findRule(
    inputsCss,
    (candidate) =>
      candidate.selector === "&:disabled" &&
      candidate.parent?.type === "rule" &&
      candidate.parent.selector === selector,
  );
  expect(declaration(rule, "color")).toBe(`var(--instui-component-${token}-text-disabled-color)`);
  expect(declaration(rule, "cursor")).toBe("not-allowed");
});

test("generated global.css starts with the exact package version", () => {
  const root = resolve(import.meta.dirname, "..");
  const packageJson = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
    name: string;
    version: string;
  };
  const css = readFileSync(resolve(root, "generated/global.css"), "utf8");
  expect(css.startsWith(`/*! ${packageJson.name}@${packageJson.version}\n`)).toBe(true);
  expect(css).toContain(lucideLicense);
});

test.each([{}, { scope: false, prune: false }, { flatten: true, mangle: true }])(
  "retains icon notices in composed CSS for %j",
  (options) => {
    const css = buildPendoCss(options);
    expect(css.startsWith(`/*!\n${lucideLicense}*/\n`)).toBe(true);
    expect(css).toContain("data:image/svg+xml");
  },
);

test("composes token layer, layer order, and all component layers", () => {
  const css = buildPendoCss();
  // @layer order declaration lists every layer, tokens first, manual last.
  expect(css).toContain(`@layer ${LAYER_ORDER.map((l) => `instui.${l}`).join(", ")};`);
  // token layer comes from pantoken, scoped to the guide container.
  expect(css).toContain("@layer instui.tokens {");
  expect(css).toContain('[class*="instui"]');
  expect(css).toContain("@property --instui-");
  // every component layer is present.
  for (const c of COMPONENTS) expect(css).toContain(`@layer instui.${c.layer} {`);
  // a representative component rule survived the port.
  expect(css).toContain("._pendo-button");
});

test("the focus ring is delegated to the focus-outline plugin in a last-declared layer", () => {
  const css = buildPendoCss();
  // focusOutline is the last layer (lowest !important priority) and holds the plugin's ring.
  expect(LAYER_ORDER[LAYER_ORDER.length - 1]).toBe("focusOutline");
  expect(css).toContain("@layer instui.focusOutline {");
  expect(css).toContain(":where(:focus-visible)");
  expect(css).toContain("--instui-focus-outline-color");
  expect(css).toContain("--instui-focus-outline-color-inverse");
  expect(css).toContain(
    '[class*="instui-alert"][data-layout="lightboxBlank"]:not([class*="-warning"])',
  );
  // The manual focus-outline tokens and the delegated per-component :focus rules are gone.
  expect(css).not.toContain("--manual-light-focus-outline");
});

test("close and standard button interactions use the canonical component tokens", () => {
  expect(chromeCss).toContain("display: inline-flex");
  expect(chromeCss).toContain("align-items: center");
  expect(chromeCss).toContain("justify-content: center");
  expect(chromeCss).toContain("mask: var(--instui-icon-x) center / contain no-repeat");
  expect(chromeCss).toContain("transform: translateY(2px)");
  expect(chromeCss).toContain("color: var(--instui-component-icon-base-color)");
  expect(chromeCss).toContain("var(--instui-component-icon-disabled-base-color)");
  expect(chromeCss).toContain("var(--instui-component-base-button-primary-ghost-hover-background)");
  expect(chromeCss).toContain(
    "var(--instui-component-base-button-primary-ghost-active-background)",
  );
  expect(chromeCss).not.toContain("tertiary-hover");
  expect(chromeCss).not.toContain("tertiary-active");
  expect(buttonCss).toContain("--instui-color-background-interactive-action-primary-hover");
  expect(buttonCss).toContain("--instui-color-stroke-interactive-action-primary-active");
  expect(buttonCss).toContain("--instui-component-base-button-secondary-hover-background");
  expect(buttonCss).toContain("--instui-component-base-button-secondary-active-border-color");
  expect(buttonCss).toContain("border-width: var(--instui-border-width-sm)");
  expect(buttonCss).toContain("margin: var(--pendo-space-0)");
  expect(buttonCss).not.toContain("gap-button-content-md");
  expect(cardCss).toContain(".pendo-mock-flexbox-row:has(._pendo-button)");
  expect(cardCss).toContain("--instui-component-shared-tokens-spacing-gap-buttons");
  expect(inputsCss).toContain("--instui-component-shared-tokens-spacing-gap-buttons");
});

test("ghost state tokens are computed before entering the Pendo token layer", () => {
  const css = buildPendoCss({ prune: false, important: false });
  for (const state of ["hover", "active"]) {
    // The upstream alpha modifier is materialised into the sheet — as a color-mix() over the brand
    // token (which the same sheet declares), not as a dangling upstream reference.
    expect(css).toMatch(
      new RegExp(
        `--instui-component-base-button-primary-ghost-${state}-background:\\s*color-mix\\(in srgb, var\\(--instui-color-institutional-brand-button-primary-bgd\\) [\\d.]+%, transparent\\)`,
        "iu",
      ),
    );
  }
  expect(css).toContain("--instui-color-institutional-brand-button-primary-bgd:");
});

test("scope + important are on by default and toggle off", () => {
  const on = buildPendoCss();
  expect(on).toContain('@scope ([class*="instui"]._pendo-step-container) {');
  expect(on).toContain(":scope");
  expect(on).toMatch(/!important\s*[;}]/); // declaration-level !important

  const off = buildPendoCss({ scope: false, important: false });
  expect(off).not.toContain("@scope");
  expect(off).not.toContain(":is(:scope");
  expect(off).toContain(':is(:not(*), [class*="instui"])');
  // No declaration carries !important (a comment in popover.css mentions the word, so match a decl).
  expect(off).not.toMatch(/!important\s*[;}]/);
});

test("unscoped builds still target alert containers", () => {
  const css = buildPendoCss({ scope: false, important: false });
  const alert = findRule(css, (rule) =>
    rule.selector.includes(
      ':is(:not(*)[class*="instui-alert"], [class*="instui-alert"])[data-layout="lightboxBlank"]',
    ),
  );
  expect(
    alert.nodes.some(
      (node) => node.type === "rule" && node.selector.includes("._pendo-step-container-styles"),
    ),
  ).toBe(true);
});

test("!important skips custom properties and @property descriptors", () => {
  const css = buildPendoCss();
  // custom-property declarations must not get !important.
  expect(css).not.toMatch(/--[\w-]+:[^;{}]*!important/);
  // @property initial-value stays clean.
  expect(css).not.toMatch(/initial-value:[^;}]*!important/);
});

test("custom scope selector is honored", () => {
  const css = buildPendoCss({ scopeSelector: '._pendo-step-container[class*="guide-instui"]' });
  expect(css).toContain('@scope (._pendo-step-container[class*="guide-instui"]) {');
});

test("the composed stylesheet has no dangling --instui-* references (self-contained)", () => {
  // Every var(--instui-*) the guide CSS references is defined in the same output (token layer,
  // manual extras, or the focus-outline layer). Shared drift check from @pantoken/utils.
  expect(danglingReferences(buildPendoCss())).toEqual([]);
});

test("flatten option converts @property at-rules to :scope declarations", () => {
  const css = buildPendoCss({ flatten: true });
  expect(css).not.toMatch(/^\s*@property --instui-/mu);
  // Flattened declarations land on :scope inside the @scope block.
  expect(css).toContain(":scope");
});

test("mangle option renames --instui-* custom properties to short identifiers", () => {
  const css = buildPendoCss({ mangle: true });
  // After mangling, no long instui primitive names remain.
  expect(css).not.toContain("--instui-primitive-");
});

test("compact theme class suffixes select banner color and glyph treatments", () => {
  expect(containerCss).toContain('[class*="instui-banner"]');
  expect(containerCss).toContain(':not([class*="instui-alert"])');
  expect(containerCss).toContain('[class*="-sea"]');
  expect(containerCss).toContain('[class*="-megaphone"]');
  expect(containerCss).toContain('[class*="-poll"]');
  expect(containerCss).toContain('[class*="-canvas"]');
  expect(containerCss).toContain('[class*="-parchment"]');
  expect(containerCss).toContain('[class*="-mastery"]');
  expect(containerCss).toContain('[class*="-learnplatform"]');
  expect(containerCss).toContain("--instui-component-banner-violet-background");
  expect(containerCss).toContain("--instui-component-banner-sea-background");
  expect(containerCss).toContain("box-shadow: var(--_banner-shadow);");
  expect(containerCss).toContain("--instui-icon-lightbulb");
  expect(containerCss).toContain("--instui-icon-megaphone");
  expect(containerCss).toContain("--instui-icon-message-circle-question-mark");
  expect(containerCss).toContain("--instui-logo-canvas-icon-reversed");
  expect(containerCss).toContain("--instui-logo-parchment-icon-reversed");
  expect(containerCss).toContain("--instui-logo-mastery-icon-reversed");
  expect(containerCss).toContain("--instui-logo-learnplatform-icon-reversed");
  expect(containerCss).toContain('&[class*="-danger"]');
  expect(containerCss).toContain('&[class*="-success"]');
  expect(containerCss).toContain('&[class*="-warning"]');
  expect(containerCss).toContain(
    ':is(:scope[class*="instui-alert"], [class*="instui-alert"])[data-layout="lightboxBlank"]',
  );
  expect(PENDO_VARS_CSS).toContain("--instui-logo-canvas-icon-reversed");
  expect(PENDO_VARS_CSS).toContain("--instui-logo-parchment-icon-reversed");
  expect(PENDO_VARS_CSS).toContain("--instui-logo-mastery-icon-reversed");
  expect(PENDO_VARS_CSS).toContain("--instui-logo-learnplatform-icon-reversed");
  expect(PENDO_VARS_CSS).not.toContain("horizontal");
});

test("banner sizing follows the guide container at the InstUI sm breakpoint", () => {
  expect(containerCss).toContain("container: pantoken-pendo-guide / inline-size");
  expect(containerCss).toContain("@container pantoken-pendo-guide (max-width: 30em)");
  expect(containerCss).toContain("--instui-component-banner-relaxed-padding-vertical");
  expect(containerCss).toContain("--instui-component-banner-compact-padding-vertical");
  expect(containerCss).toContain(
    "inset-block-start: var(--instui-component-banner-relaxed-padding-vertical)",
  );
  expect(containerCss).toContain(
    "inset-block-start: var(--instui-component-banner-compact-padding-vertical)",
  );
  expect(textCss).toContain("@container pantoken-pendo-guide (max-width: 30em)");
  expect(textCss).toContain("--instui-component-heading-title-card-regular-font-size");
  expect(textCss).toContain("--instui-component-heading-title-card-mini-font-size");
});

test("banner alignment targets the first text path after an optional close button", () => {
  const alignment = findRule(
    textCss,
    (rule) => declaration(rule, "padding-block-start")?.includes("1lh") === true,
  );
  expect(declaration(alignment, "margin-block-start")).toBe("0");
  expect(declaration(alignment, "padding-block-start")).toBe(
    "max(0px, (var(--_banner-icon-size) - 1lh) / 2)",
  );
  expect(alignment.selector).toContain(":first-child:not(");
  expect(alignment.selector).toMatch(/:not\(:first-child\)\s+\*/u);
  expect(alignment.parent?.type).toBe("rule");
  if (alignment.parent?.type !== "rule") throw new Error("Missing first-content selector");
  expect(alignment.parent.selector).toContain(":nth-child(1 of :not(._pendo-close-guide))");
  expect(alignment.parent.parent?.type).toBe("rule");
  if (alignment.parent.parent?.type !== "rule") throw new Error("Missing banner selector");
  expect(alignment.parent.parent.selector).toContain(':not([class*="instui-alert"])');
  expect(alignment.parent.parent.selector).toContain('[class*="instui-banner"]');
});

test("an instui-banner class gives popovers and surveys the banner surface with overlay elevation", () => {
  const bannerRoot = ':is(:scope, [class*="instui"]):not([class*="instui-alert"]):is(';
  for (const css of [containerCss, chromeCss, textCss, buttonCss]) {
    expect(css).toContain(bannerRoot);
  }
  expect(cardCss).toContain('[data-layout="lightboxBlank"], [class*="instui-banner"]');
  expect(containerCss).toContain('&[class*="instui-banner"]:not([data-layout="lightboxBlank"])');
  expect(containerCss).toContain("--_banner-shadow: var(--instui-elevation-above);");
  expect(containerCss).toContain("--_banner-shadow: none;");
  // The embedded banner keeps its flow margins; the opt-in keeps the popover margins instead.
  expect(containerCss).toContain(
    '&[data-layout="lightboxBlank"] ._pendo-step-container-styles {\n    margin: var(--instui-spacing-gap-cards-md) 0;',
  );
  expect(textCss).toContain('&:not([class*="instui-banner"]) *:not(._pendo-close-guide)');
});

test("banner polls space title and subtitle blocks", () => {
  expect(cardCss).toContain("/* Banner poll titles and subtitles */");
  expect(cardCss).toContain(":is(._pendo-text-title, ._pendo-text-subTitle)");
  expect(cardCss).toContain("--instui-component-shared-tokens-spacing-general-space-sm");
});

test("survey rules target the scoping root, which a bare compound never matches under @scope", () => {
  const surveyRoot = ':is(:scope, [class*="instui"])._pendo-guide-walkthrough_';
  for (const css of [cardCss, inputsCss, textCss]) {
    expect(css).toContain(surveyRoot);
    expect(css).not.toMatch(/^\._pendo-guide-walkthrough_/mu);
  }
});

test("rating scales wrap so a narrow guide cannot clip options out of reach", () => {
  expect(inputsCss).toContain("flex-wrap: wrap;");
});

test("layout titles and subtitles follow the banner heading scale", () => {
  expect(textCss).toContain(
    ':is(:scope[class*="instui-alert"], [class*="instui-alert"])[data-layout="lightboxBlank"]',
  );
  expect(textCss).toContain("--instui-component-heading-title-card-regular-font-size");
  expect(textCss).toContain('[data-layout="tooltipBlank"]');
  expect(textCss).toContain("--instui-component-heading-title-card-mini-font-size");
  expect(textCss).toContain("--instui-font-size-text-sm");
});

test("alerts retain four elevated colour treatments without inline variants", () => {
  expect(containerCss).toContain("--instui-component-alert-info-background");
  expect(containerCss).toContain("--instui-component-alert-success-background");
  expect(containerCss).toContain("--instui-component-alert-warning-background");
  expect(containerCss).toContain("--instui-component-alert-danger-background");
  expect(containerCss).toContain("box-shadow: var(--instui-elevation-above);");
  expect(containerCss).toContain(
    "inset-block-start: var(--instui-component-alert-icon-padding-vertical);",
  );
  expect(containerCss).toContain("--_alert-icon-color: var(--instui-color-text-base);");
  expect(containerCss).toContain("color: var(--_alert-icon-color);");
  expect(textCss).toContain("color: var(--_alert-text-color);");
  expect(inputsCss).toContain('[id*="survey-single-choice"] input.pendo-radio:checked');
  expect(inputsCss).toContain("._pendo-multi-choice-poll-select-border input.pendo-radio:checked");
  expect(inputsCss).toContain("label.pendo-radio");
  expect(inputsCss).toContain("outline-color: var(--instui-focus-outline-color-inverse);");
  expect(inputsCss).toContain(
    "color: var(--instui-component-base-button-primary-on-color-hover-text-color);",
  );
  expect(inputsCss).toContain("color: var(--_alert-text-color);");
  expect(containerCss).not.toContain('[class*="-inline"]');
  expect(containerCss).not.toContain('[class*="-without-shadow"]');
  expect(containerCss).not.toContain('[class*="-has-shadow-false"]');
});

test("popover cards retain their border and padding without overflowing narrow containers", () => {
  expect(containerCss).toContain(
    "border: var(--instui-border-width-sm) solid var(--instui-component-popover-border-color);",
  );
  expect(containerCss).toContain(
    "padding: var(--instui-component-shared-tokens-spacing-padding-card-sm);",
  );
  const popover = findRule(
    containerCss,
    (rule) =>
      rule.selector === "._pendo-step-container-styles" &&
      rule.parent?.type === "rule" &&
      rule.parent.selector === '&[data-layout="tooltipBlank"]',
  );
  expect(declaration(popover, "box-sizing")).toBe("border-box");
  expect(declaration(popover, "width")).toBe("min(var(--pendo-overlay-width), 100%)");
});

test("banner and alert buttons map Pendo variants without restyling the close button", () => {
  expect(buttonCss).toContain("--instui-color-background-interactive-action-primary-base");
  expect(buttonCss).toContain("--instui-color-stroke-interactive-action-primary-hover");
  expect(buttonCss).toContain("._pendo-button-primaryButton:not(._pendo-button-custom)");
  expect(buttonCss).toContain("._pendo-button-secondaryButton, ._pendo-button-tertiaryButton");
  expect(buttonCss).toContain("background: transparent");
  expect(buttonCss).toContain(
    "border-color: var(--instui-component-base-button-primary-ghost-border-color);",
  );
  expect(buttonCss).toContain("--instui-component-base-button-primary-ghost-hover-background");
  expect(buttonCss).toContain("--instui-component-base-button-tertiary-active-border-color");
  expect(buttonCss).toContain('[class*="instui-alert"][data-layout="lightboxBlank"]');
  expect(buttonCss).toContain('[class*="-warning"]');
  expect(buttonCss).toContain("--instui-component-base-button-primary-inverse-background");
  expect(buttonCss).toContain(
    "var(--instui-component-base-button-primary-on-color-hover-text-color)",
  );
  expect(buttonCss).toContain(
    "--instui-component-base-button-primary-inverse-ghost-hover-background",
  );
  expect(buttonCss).toContain(
    "var(--instui-component-base-button-primary-on-color-active-text-color)",
  );
  expect(buttonCss).toContain(
    "--instui-component-base-button-secondary-on-color-active-border-color",
  );
  expect(buttonCss).toContain(
    "--instui-component-base-button-secondary-on-color-disabled-border-color",
  );
  expect(buttonCss).toContain('[aria-disabled="true"]');
  expect(buttonCss).not.toContain("light-dark(");
  expect(buttonCss).not.toContain("._pendo-close-guide");
  expect(chromeCss).toContain("--instui-component-banner-close-button-margin-top");
});

test("custom-themed buttons keep the shared base but opt out of editor-owned styles", () => {
  // Unqualified, so a custom button still gets height, font family, line height, and focus treatment.
  expect(buttonCss).toContain("._pendo-button {");
  expect(buttonCss).toContain("._pendo-button:not(._pendo-button-custom)");
  expect(buttonCss).toContain("._pendo-button-primaryButton:not(._pendo-button-custom)");
  expect(buttonCss).toContain("._pendo-button-secondaryButton:not(._pendo-button-custom)");
  expect(buttonCss).toContain("._pendo-button-tertiaryButton:not(._pendo-button-custom)");
  // The author's own theme has to win, so custom buttons never receive editor-owned overrides.
  expect(buttonCss).not.toContain("._pendo-button-custom {");
  expect(buttonCss).not.toContain(", ._pendo-button-custom");
  expect(buttonCss).not.toContain("._pendo-button-custom,");
});
