import { expect, test } from "vite-plus/test";
import { createHash } from "node:crypto";
import { byTheme, canvasTokens, tokens } from "../src/index.ts";
import { provenance, raw } from "../src/raw.ts";

test("default export is the rebrand IR with the expected layers", () => {
  expect(tokens.length).toBeGreaterThan(1000);
  const bg = tokens.find((t) => t.name === "--instui-color-background-base");
  expect(bg).toBeDefined();
  expect(["<color>", "*"]).toContain(bg?.syntax);
});

test("every theme is addressable", () => {
  expect(byTheme("rebrand")).toBe(tokens);
  expect(canvasTokens.length).toBeGreaterThan(500);
});

test("new v1.8.0 component tokens resolve per theme (card, banner, tag)", () => {
  const cardRadius = tokens.find((t) => t.name === "--instui-component-card-border-radius-base-sm");
  expect(cardRadius).toBeDefined();
  const bannerColor = tokens.find((t) => t.name === "--instui-component-banner-color");
  expect(bannerColor).toBeDefined();
  const leadElementLabel = tokens.find(
    (t) => t.name === "--instui-component-tag-lead-element-label",
  );
  expect(leadElementLabel).toBeDefined();
  expect(leadElementLabel?.syntax).toBe("*");
  const canvasLeadElementLabel = canvasTokens.find(
    (t) => t.name === "--instui-component-tag-lead-element-label",
  );
  expect(canvasLeadElementLabel?.value).toBe("var(--instui-spacing-space-sm)");
  expect(leadElementLabel?.value).toBe("var(--instui-spacing-space-xs)");
});

test("icons are present as <image> tokens in the vendored IR", () => {
  const arrow = tokens.find((t) => t.name === "--instui-icon-arrow-left");
  expect(arrow?.syntax).toBe("<image>");
  expect(arrow?.meta?.bidirectional).toBe(true);
});

test("raw Tokens Studio JSON and provenance are vendored", () => {
  expect(Object.keys(raw)).toContain("rebrand");
  expect(Object.keys(raw)).toContain("primitives");
  expect(provenance.designTokens.package).toBe("@instructure/instructure-design-tokens");
  // A 7–40 char commit sha records the exact vendored source (the design-tokens package.json version
  // is unreliable — stuck at 1.0.0 across tags — so the commit, not the version, is the provenance).
  expect(provenance.designTokens.commit).toMatch(/^[0-9a-f]{7,40}$/u);
  expect(provenance.uiIcons.package).toBe("@instructure/ui-icons");
  expect(provenance.lucide.package).toBe("lucide");
  expect(provenance.lucide.resolved).toMatch(/^\d+\.\d+\.\d+$/u);
});

test("v3 Options highlighted colors retain their theme-specific modifier values", () => {
  const expected = {
    rebrand: "light-dark(#2344651a, #ffffff1a)",
    canvas: "#2369a41a",
    canvasHighContrast: "#1a52811a",
  } as const;
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    for (const state of ["highlighted", "selected-highlighted"]) {
      const option = byTheme(theme).find(
        (item) => item.name === `--instui-component-options-item-${state}-background`,
      );
      expect(option?.value).toBe(
        "color-mix(in srgb, var(--instui-color-background-interactive-action-primary-hover) 10%, transparent)",
      );
      expect(option?.flatValue).toBe(expected[theme]);
    }
  }
});

test("v3 ProgressCircle x-small geometry and relative shadow values survive every theme", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const themeTokens = byTheme(theme);
    const get = (name: string) => themeTokens.find((token) => token.name === name);
    expect(get("--instui-component-progress-circle-x-small-radius")?.value).toBe("1.25em");
    expect(get("--instui-component-progress-circle-x-small-border-offset")?.value).toBe("1.17em");
    expect(get("--instui-drop-shadow-x-elevation1-dropshadow1")).toMatchObject({
      value: "0rem",
      syntax: "*",
    });
  }
});

test("v3 Canvas link hover keeps its institutional reference through the modifier", () => {
  for (const [theme, resolved] of [
    ["canvas", "#276ea9"],
    ["canvasHighContrast", "#174a74"],
  ] as const) {
    const themeTokens = byTheme(theme);
    const hover = themeTokens.find(
      (item) => item.name === "--instui-component-link-text-hover-color",
    );
    expect(hover?.value).toBe(
      "hsl(from var(--instui-color-institutional-link-color) h s calc(l * 0.9))",
    );
    expect(hover?.flatValue).toBe(resolved);
    expect(
      themeTokens.some((item) => item.name === "--instui-color-institutional-link-color"),
    ).toBe(true);
  }
});

test("removed GlobalNav tokens retain their previous theme values as deprecated shims", () => {
  const expected = {
    rebrand: "light-dark(#273540, #ffffff)",
    canvas: "#2B7ABC",
    canvasHighContrast: "#1E5C90",
  } as const;
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    const icon = byTheme(theme).find(
      (item) => item.name === "--instui-component-sub-nav-item-icon-color",
    );
    expect(icon?.value).toBe(expected[theme]);
    expect(icon?.meta?.deprecated).toMatchObject({
      deprecatedIn: "design-tokens@v3.0.0",
      removeIn: "design-tokens@3.2.0",
    });
  }
});

test("the pill padding shim is retired at its published v3 deadline", () => {
  for (const theme of ["rebrand", "canvas", "canvasHighContrast"] as const) {
    expect(
      byTheme(theme).some((item) => item.name === "--instui-component-pill-padding-vertical"),
    ).toBe(false);
  }
});

test("removed Lucide icons retain their prior artwork as deprecated shims", () => {
  for (const [name, hash] of [
    ["--instui-icon-accessibility", "6add8fb4f899e31e"],
    ["--instui-icon-link-2", "37e5133788ba5f04"],
  ]) {
    const icon = tokens.find((item) => item.name === name);
    expect(icon?.meta?.deprecated).toMatchObject({
      deprecatedIn: "lucide@1.90.0",
      removeIn: "lucide@1.92.0",
    });
    expect(createHash("sha256").update(icon!.value).digest("hex").slice(0, 16)).toBe(hash);
  }
});
