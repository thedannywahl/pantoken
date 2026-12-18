import { afterEach, expect, test, vi } from "vite-plus/test";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  componentReviews,
  renderComponentReview,
  tokenComponent,
  upstreamComponentExports,
  collectComponentInventory,
  promotionScaffold,
  type ComponentInventory,
} from "./component-reviews.ts";
import type { ThemeSnapshot } from "../../tools/upstream-diff/lifecycle.ts";
import type { Token } from "../../packages/model/src/index.ts";

const snapshot = (tokens: Token[]): ThemeSnapshot => ({
  rebrand: tokens,
  canvas: tokens,
  canvasHighContrast: tokens,
});
const token = (name: string, refersTo?: string): Token => ({
  name,
  value: refersTo ? `var(${refersTo})` : "1px",
  syntax: "<length>",
  inherits: true,
  ...(refersTo ? { refersTo } : {}),
});
const inventory: ComponentInventory = {
  core: ["card", "side-nav-bar"],
  custom: ["banner", "card"],
  upstream: ["card", "side-nav-bar"],
};

afterEach(() => vi.unstubAllGlobals());

function writeTokenFamilies(directory: string, component: Record<string, object> = { Card: {} }) {
  const generated = join(directory, "formats/tokens/generated");
  mkdirSync(generated, { recursive: true });
  writeFileSync(
    join(generated, "raw.json"),
    JSON.stringify({ rebrand: { component }, canvas: { component } }),
  );
}

test("scaffolds Stepper tokens without inventing InstUI validation", () => {
  const findings = componentReviews(
    snapshot([]),
    snapshot([token("--instui-component-stepper-gap")]),
    inventory,
  );
  expect(findings).toHaveLength(1);
  expect(findings[0]).toMatchObject({
    kind: "new-component",
    component: "stepper",
    upstream: false,
    destination: "formats/components/src/components/stepper",
  });
  expect(renderComponentReview(findings[0])).toContain("do not register an empty placeholder");
});

test("routes new Card/imageCard variant tokens to the existing core component", () => {
  const findings = componentReviews(
    snapshot([]),
    snapshot([token("--instui-component-card-image-card-padding")]),
    inventory,
  );
  expect(findings[0]).toMatchObject({
    kind: "component-tokens",
    component: "card",
    destination: "formats/components/src/components/card",
  });
  expect(findings[0].tokens).toHaveLength(1);
});

test.each([
  ["base-button", "button"],
  ["form-field-layout", "form-field"],
  ["form-field-message", "form-field-messages"],
  ["progress-bar", "progress"],
  ["radio-input", "radio"],
  ["rating-icon", "rating"],
])("routes %s tokens to the existing %s component", (family, owner) => {
  const current = snapshot([token(`--instui-component-${family}-new-value`)]);
  const evidence = { ...inventory, core: [owner], families: [family], upstream: [family] };
  const [finding] = componentReviews(snapshot([]), current, evidence);
  expect(finding).toMatchObject({
    kind: "component-tokens",
    component: family,
    destination: `formats/components/src/components/${owner}`,
    upstream: true,
  });
  expect(renderComponentReview(finding)).toContain("all other components");
  const [missingOwner] = componentReviews(snapshot([]), current, { ...evidence, core: [] });
  expect(missingOwner).toMatchObject({
    kind: "new-component",
    destination: `formats/components/src/components/${family}`,
  });
});

test("routes Toggle tokens to the checkbox switch without treating it as an InstUI export", () => {
  const current = snapshot([token("--instui-component-toggle-toggle-width")]);
  const evidence = {
    ...inventory,
    core: ["checkbox"],
    families: ["toggle"],
    upstream: ["checkbox"],
  };
  const [finding] = componentReviews(snapshot([]), current, evidence);
  expect(finding).toMatchObject({
    kind: "component-tokens",
    component: "toggle",
    destination: "formats/components/src/components/checkbox",
    upstream: false,
  });
  const [missingOwner] = componentReviews(snapshot([]), current, { ...evidence, core: [] });
  expect(missingOwner).toMatchObject({
    kind: "new-component",
    destination: "formats/components/src/components/toggle",
  });
});

test("routes TruncateText changes to the existing utility without inventing a component", () => {
  const before = snapshot([token("--instui-component-truncate-text-font-family", "--old")]);
  const after = snapshot([token("--instui-component-truncate-text-font-family", "--new")]);
  const evidence = {
    ...inventory,
    utilities: ["truncate"],
    families: ["truncate-text"],
    upstream: ["truncate-text"],
  };
  const findings = componentReviews(before, after, evidence);
  expect(
    renderComponentReview(findings.find((finding) => finding.kind === "component-tokens")!),
  ).toContain("a token consumer alone doesn't establish component coverage");
  expect(findings.map(({ kind, destination }) => ({ kind, destination }))).toEqual(
    expect.arrayContaining([
      { kind: "component-tokens", destination: "formats/components/src/utilities/truncate" },
      { kind: "reference-change", destination: "formats/components/src/utilities/truncate" },
    ]),
  );
  const withoutUtility = componentReviews(before, after, { ...evidence, utilities: [] });
  expect(withoutUtility.find((finding) => finding.kind === "new-component")?.destination).toBe(
    "formats/components/src/components/truncate-text",
  );
  const withComponent = componentReviews(before, after, {
    ...evidence,
    core: ["truncate-text"],
  });
  expect(withComponent.find((finding) => finding.kind === "component-tokens")?.destination).toBe(
    "formats/components/src/components/truncate-text",
  );
  const promotion = componentReviews(snapshot([]), snapshot([]), {
    ...evidence,
    custom: ["truncate-text"],
  }).find((finding) => finding.kind === "promote-component");
  expect(promotion?.destination).toBe("formats/components/src/components/truncate-text");
});

test("routes Icon-family changes to the icon utility without claiming an InstUI Icon export", () => {
  const before = snapshot([token("--instui-component-icon-size-xs", "--old")]);
  const after = snapshot([token("--instui-component-icon-size-xs", "--new")]);
  const evidence = {
    ...inventory,
    core: [],
    custom: [],
    utilities: ["icon"],
    families: ["icon"],
    upstream: [],
  };
  const findings = componentReviews(before, after, evidence);
  expect(
    findings.map(({ kind, destination, upstream }) => ({ kind, destination, upstream })),
  ).toEqual(
    expect.arrayContaining([
      {
        kind: "component-tokens",
        destination: "formats/components/src/utilities/icon",
        upstream: false,
      },
      {
        kind: "reference-change",
        destination: "formats/components/src/utilities/icon",
        upstream: false,
      },
    ]),
  );
  const [missingOwner] = componentReviews(snapshot([]), after, { ...evidence, utilities: [] });
  expect(missingOwner).toMatchObject({
    kind: "new-component",
    destination: "formats/components/src/components/icon",
  });
  const withComponent = componentReviews(before, after, { ...evidence, core: ["icon"] });
  expect(withComponent.find((finding) => finding.kind === "component-tokens")?.destination).toBe(
    "formats/components/src/components/icon",
  );
});

test("routes token-backed custom variants to the canonical package and respects longest names", () => {
  const findings = componentReviews(
    snapshot([]),
    snapshot([token("--instui-component-banner-info-gap")]),
    inventory,
  );
  expect(findings[0].destination).toContain("formats/components/src/components/banner");
  expect(tokenComponent("--instui-component-side-nav-bar-gap", ["side", "side-nav-bar"])).toBe(
    "side-nav-bar",
  );
  expect(tokenComponent("--instui-color-primary", [])).toBeNull();
});

test("lists changed references per theme without guessing token-map replacements", () => {
  const before = snapshot([token("--instui-component-card-gap", "--old")]);
  const after = snapshot([token("--instui-component-card-gap", "--new")]);
  const findings = componentReviews(before, after, inventory);
  const reference = findings.find((finding) => finding.kind === "reference-change")!;
  expect(reference.references).toHaveLength(3);
  expect(renderComponentReview(reference)).toContain("--old -> --new");
});

test("reports component value and registration changes for human review", () => {
  const before = snapshot([
    token("--instui-component-card-padding"),
    { ...token("--instui-component-card-color", "--color"), flatValue: "#000" },
    token("--instui-component-card-radius"),
    token("--instui-component-card-border"),
    token("--instui-component-card-width"),
    token("--instui-component-card-gap", "--old"),
  ]);
  const after = snapshot([
    { ...token("--instui-component-card-padding"), value: "2px" },
    { ...token("--instui-component-card-color", "--color"), flatValue: "#fff" },
    { ...token("--instui-component-card-radius"), syntax: "*" },
    { ...token("--instui-component-card-border"), inherits: false },
    { ...token("--instui-component-card-width"), themed: true },
    { ...token("--instui-component-card-gap", "--old"), refersTo: "--new" },
  ]);
  const finding = componentReviews(before, after, inventory).find(
    (review) => review.kind === "component-tokens",
  )!;
  expect(finding.tokens).toEqual([
    "--instui-component-card-border",
    "--instui-component-card-color",
    "--instui-component-card-gap",
    "--instui-component-card-padding",
    "--instui-component-card-radius",
    "--instui-component-card-width",
  ]);
  expect(renderComponentReview(finding)).toContain("## Added or Changed Tokens");
  expect(componentReviews(before, before, inventory)).toEqual([]);
});

test("reports added and removed token families even when no emitted token names change", () => {
  const findings = componentReviews(snapshot([]), snapshot([]), {
    ...inventory,
    previousFamilies: ["card", "former-widget"],
    families: ["card", "new-widget", "shared-tokens"],
  });
  expect(findings.map(({ component, kind }) => ({ component, kind }))).toEqual(
    expect.arrayContaining([
      { component: "former-widget", kind: "removed-family" },
      { component: "new-widget", kind: "new-component" },
      { component: "shared-tokens", kind: "component-tokens" },
    ]),
  );
  const removed = findings.find((finding) => finding.kind === "removed-family")!;
  expect(renderComponentReview(removed)).toContain("don't remove a component solely");
  expect(
    renderComponentReview(findings.find((finding) => finding.component === "shared-tokens")!),
  ).toContain("do not create a standalone component");
});

test.each(["shared-tokens", "mobile-shared-tokens"])(
  "routes %s changes, references, and removal to the token pipeline",
  (family) => {
    const before = snapshot([token(`--instui-component-${family}-color`, "--old")]);
    const after = snapshot([token(`--instui-component-${family}-color`, "--new")]);
    const evidence = { ...inventory, families: [family], custom: [family] };
    const findings = componentReviews(before, after, evidence);
    expect(findings.map(({ kind, destination }) => ({ kind, destination }))).toEqual(
      expect.arrayContaining([
        { kind: "component-tokens", destination: "packages/core/src/build.ts" },
        { kind: "reference-change", destination: "packages/core/src/build.ts" },
      ]),
    );
    expect(findings.some(({ kind }) => kind === "promote-component")).toBe(false);
    const [removed] = componentReviews(snapshot([]), snapshot([]), {
      ...evidence,
      previousFamilies: [family],
      families: [],
    });
    expect(removed).toMatchObject({
      kind: "removed-family",
      destination: "packages/core/src/build.ts",
    });
    expect(renderComponentReview(removed)).toContain("affected consumers");
    expect(renderComponentReview(removed)).toContain("token deprecation lifecycle");
  },
);

test("moves token-backed custom components regardless of InstUI availability", () => {
  const findings = componentReviews(snapshot([]), snapshot([]), {
    ...inventory,
    families: ["banner"],
    upstream: ["card"],
  });
  expect(findings).toHaveLength(1);
  expect(findings[0]).toMatchObject({
    kind: "promote-component",
    component: "banner",
    destination: "formats/components/src/components/banner",
  });
  expect(findings[0].upstream).toBe(false);
  expect(renderComponentReview(findings[0])).toContain("do not generate a deprecated forwarder");
  expect(componentReviews(snapshot([]), snapshot([]), { ...inventory, families: [] })).toEqual([]);
  const unavailable = componentReviews(snapshot([]), snapshot([]), {
    ...inventory,
    families: ["banner"],
    upstream: null,
  });
  expect(unavailable.find((finding) => finding.component === "banner")?.upstream).toBeNull();
  expect(unavailable.some((finding) => finding.kind === "inventory-unavailable")).toBe(true);
});

test("parses explicit version-pinned ES exports without evaluating upstream code", async () => {
  expect(
    await upstreamComponentExports(
      'export { Card } from "@instructure/ui-card"; export { default as Stepper } from "example";',
    ),
  ).toEqual(["card", "stepper"]);
  await expect(upstreamComponentExports("export * from 'unknown'")).rejects.toThrow(
    "manual inventory",
  );
  await expect(
    upstreamComponentExports("export { Card } from 'card'; export * from 'unknown';"),
  ).rejects.toThrow("manual inventory");
  await expect(upstreamComponentExports("invalid export !")).rejects.toThrow();
});

test("uses raw multiword families and marks verified stable reference retargeting as automatic", () => {
  const before = snapshot([token("--instui-component-card-gap", "--old")]);
  const after = snapshot([
    token("--instui-component-card-gap", "--new"),
    token("--new"),
    token("--instui-component-new-widget-gap"),
  ]);
  const findings = componentReviews(before, after, { ...inventory, families: ["new-widget"] });
  expect(findings.find((finding) => finding.component === "new-widget")?.destination).toContain(
    "formats/components/src/components/new-widget",
  );
  const references = findings.find((finding) => finding.kind === "reference-change")!;
  expect(references.references.every((reference) => reference.automatic)).toBe(true);
  expect(renderComponentReview(references)).toContain("automatically rebuilt");
});

test("lists unresolved semantic references and missing promotion inventory explicitly", () => {
  const before = snapshot([token("--instui-spacing-small", "--old")]);
  const after = snapshot([token("--instui-spacing-small", "--missing")]);
  const findings = componentReviews(before, after, {
    ...inventory,
    upstream: null,
    upstreamChanged: true,
  });
  expect(findings.find((finding) => finding.kind === "reference-change")?.destination).toBe(
    "packages/core/src/resolve.ts",
  );
  expect(findings.some((finding) => finding.kind === "inventory-unavailable")).toBe(true);
});

test("lists compound reference expressions instead of silently treating them as stable direct mappings", () => {
  const before = snapshot([
    { ...token("--instui-component-card-gap"), value: "calc(var(--old) * 2)" },
  ]);
  const after = snapshot([
    { ...token("--instui-component-card-gap"), value: "calc(var(--new) * 2)" },
  ]);
  const finding = componentReviews(before, after, inventory).find(
    (review) => review.kind === "reference-change",
  )!;
  expect(finding.references[0]).toMatchObject({
    before: "calc(var(--old) * 2)",
    after: "calc(var(--new) * 2)",
    automatic: false,
  });
  expect(renderComponentReview(finding)).toContain("manual mapping review required");
});

test("collects exact family/source ownership and fails closed on unavailable export evidence", async () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-component-review-"));
  try {
    mkdirSync(join(directory, "formats/components/src/components/card"), { recursive: true });
    mkdirSync(join(directory, "plugins/pantoken/custom-components/src/components/stepper"), {
      recursive: true,
    });
    writeFileSync(join(directory, "formats/components/src/components/card/index.ts"), "");
    writeFileSync(
      join(directory, "plugins/pantoken/custom-components/src/components/stepper/index.ts"),
      "",
    );
    mkdirSync(join(directory, "formats/components/src/utilities/truncate"), { recursive: true });
    writeFileSync(join(directory, "formats/components/src/utilities/truncate/index.ts"), "");
    mkdirSync(join(directory, "plugins/pantoken/custom-components/src/components/former"), {
      recursive: true,
    });
    writeTokenFamilies(directory, { Stepper: {}, NewWidget: {} });
    const fetch = vi.fn(async (url: string) => ({
      ok: true,
      text: async () =>
        url.endsWith("/package.json")
          ? JSON.stringify({
              version: "11.7.10",
              exports: { "./v11_7": { import: "./es/v11_7.js" } },
            })
          : 'export { Card } from "@instructure/ui-card";',
    }));
    vi.stubGlobal("fetch", fetch);
    expect(await collectComponentInventory(directory, "11.7.10", true)).toMatchObject({
      core: ["card"],
      custom: ["stepper"],
      utilities: ["truncate"],
      upstream: ["card"],
      upstreamComplete: false,
      upstreamError: "Installed @instructure/ui@11.7.10 not found",
      families: ["new-widget", "stepper"],
    });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([
      "https://unpkg.com/@instructure/ui@11.7.10/package.json",
      "https://unpkg.com/@instructure/ui@11.7.10/es/v11_7.js",
    ]);
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    const unavailable = await collectComponentInventory(directory, "11.7.10", true);
    expect(unavailable).toMatchObject({ upstream: null, upstreamError: "Offline" });
    expect(
      renderComponentReview(
        componentReviews(snapshot([]), snapshot([]), unavailable).find(
          (finding) => finding.kind === "inventory-unavailable",
        )!,
      ),
    ).toContain("Inventory error: Offline");
    expect(await collectComponentInventory(directory, "unknown", true)).toMatchObject({
      upstream: null,
      upstreamError: "Invalid InstUI version: unknown",
    });
    writeFileSync(
      join(directory, "plugins/pantoken/custom-components/src/components/former/former.css"),
      "",
    );
    await expect(collectComponentInventory(directory, "11.7.10", true)).rejects.toThrow(
      "Missing component record:",
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("classifies absence only with a complete version-matched installed entry", async () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-installed-exports-"));
  try {
    writeTokenFamilies(directory);
    const installed = join(directory, "node_modules/@instructure/ui");
    mkdirSync(join(installed, "es"), { recursive: true });
    writeFileSync(
      join(installed, "package.json"),
      JSON.stringify({
        version: "11.7.11",
        exports: { "./v11_7": { import: "./es/v11_7.js" } },
      }),
    );
    writeFileSync(join(installed, "es/v11_7.js"), "export { Card } from 'card';");
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    const installedInventory = await collectComponentInventory(directory, "11.7.11", true);
    expect(installedInventory).toMatchObject({ upstream: ["card"], upstreamComplete: true });
    const finding = componentReviews(
      snapshot([]),
      snapshot([token("--instui-component-stepper-gap")]),
      installedInventory,
    )[0];
    expect(finding.upstream).toBe(false);
    expect(fetch).not.toHaveBeenCalled();
    expect(await collectComponentInventory(directory, "11.7.10", true)).toMatchObject({
      upstream: null,
      upstreamError: "Invalid InstUI package export map",
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("resolves installed icon wildcard exports and fails closed on unsupported paths", async () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-installed-wildcards-"));
  try {
    writeTokenFamilies(directory);
    const installed = join(directory, "node_modules/@instructure/ui");
    const icons = join(directory, "node_modules/@instructure/ui-icons");
    mkdirSync(join(installed, "es"), { recursive: true });
    mkdirSync(join(icons, "es"), { recursive: true });
    writeFileSync(
      join(installed, "package.json"),
      JSON.stringify({
        version: "11.7.11",
        exports: { "./v11_7": { import: "./es/v11_7.js" } },
      }),
    );
    writeFileSync(
      join(installed, "es/v11_7.js"),
      "export { Card } from 'card'; export * from '@instructure/ui-icons';",
    );
    writeFileSync(
      join(icons, "package.json"),
      JSON.stringify({
        version: "11.7.11",
        exports: { ".": { import: "./es/index.js" }, "./package.json": "./package.json" },
      }),
    );
    writeFileSync(
      join(icons, "es/index.js"),
      "export * from './icons.js'; export * as CustomIcons from './icons.js';",
    );
    writeFileSync(join(icons, "es/icons.js"), "export const IconStar = 1;");
    const complete = await collectComponentInventory(directory, "11.7.11", true);
    expect(complete).toMatchObject({
      upstream: ["card", "custom-icons", "icon-star"],
      upstreamComplete: true,
    });
    writeFileSync(
      join(icons, "es/index.js"),
      "export * from './icons.js'; export * from './duplicate.js';",
    );
    writeFileSync(join(icons, "es/duplicate.js"), "export const IconStar = 2;");
    const ambiguous = await collectComponentInventory(directory, "11.7.11", true);
    expect(ambiguous).toMatchObject({ upstream: ["card"], upstreamComplete: false });
    expect(ambiguous.upstreamError).toContain("Ambiguous InstUI icons export");
    writeFileSync(join(directory, "outside.js"), "export const Outside = 1;");
    symlinkSync(join(directory, "outside.js"), join(icons, "es/escape.js"));
    writeFileSync(join(icons, "es/index.js"), "export * from './escape.js';");
    const escape = await collectComponentInventory(directory, "11.7.11", true);
    expect(escape).toMatchObject({ upstream: ["card"], upstreamComplete: false });
    expect(escape.upstreamError).toContain("leaves its package");
    writeFileSync(join(icons, "es/index.js"), "export * from './oversized.js';");
    writeFileSync(join(icons, "es/oversized.js"), " ".repeat(2 * 1024 * 1024 + 1));
    const oversized = await collectComponentInventory(directory, "11.7.11", true);
    expect(oversized).toMatchObject({ upstream: ["card"], upstreamComplete: false });
    expect(oversized.upstreamError).toContain("exceeds size limit");
    writeFileSync(join(icons, "es/index.js"), "export * from '../package.json';");
    const incomplete = await collectComponentInventory(directory, "11.7.11", true);
    expect(incomplete).toMatchObject({ upstream: ["card"], upstreamComplete: false });
    expect(incomplete.upstreamError).toContain("Unresolved wildcard exports");
    expect(
      componentReviews(
        snapshot([]),
        snapshot([token("--instui-component-stepper-gap")]),
        incomplete,
      ).find((finding) => finding.component === "stepper")?.upstream,
    ).toBeNull();
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("fails closed when the versioned export map or entry is unavailable", async () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-component-exports-"));
  const response = (text: string, ok = true) => ({
    ok,
    status: ok ? 200 : 404,
    text: async () => text,
  });
  try {
    writeTokenFamilies(directory);
    for (const manifest of [
      "invalid json",
      JSON.stringify({ version: "11.7.11", exports: {} }),
      JSON.stringify({ version: "11.7.11", exports: { "./v11_7": { import: "../other.js" } } }),
      JSON.stringify({ version: "11.7.10", exports: { "./v11_7": { import: "./es/v11_7.js" } } }),
    ]) {
      vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(manifest)));
      expect((await collectComponentInventory(directory, "11.7.11", true)).upstream).toBeNull();
    }
    const manifest = JSON.stringify({
      version: "11.7.11",
      exports: { "./v11_7": { import: "./es/v11_7.js" } },
    });
    for (const entry of [response("", false), response("export * from 'unknown'")]) {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValueOnce(response(manifest)).mockResolvedValueOnce(entry),
      );
      expect((await collectComponentInventory(directory, "11.7.11", true)).upstream).toBeNull();
    }
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce(response(manifest))
        .mockResolvedValueOnce(response("export { Card } from 'card'; export * from 'unknown';")),
    );
    const partial = await collectComponentInventory(directory, "11.7.11", true);
    expect(partial).toMatchObject({ upstream: ["card"], upstreamComplete: false });
    const reviews = componentReviews(
      snapshot([]),
      snapshot([token("--instui-component-stepper-gap")]),
      partial,
    );
    expect(reviews.find((finding) => finding.component === "stepper")?.upstream).toBeNull();
    expect(
      reviews.find((finding) => finding.kind === "inventory-unavailable")?.upstreamError,
    ).toContain("wildcard exports");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("fails explicitly when the generated token-family inventory is unavailable or incomplete", async () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-missing-families-"));
  try {
    await expect(collectComponentInventory(directory, "11.7.11", true)).rejects.toThrow(
      "Missing token family inventory",
    );
    writeTokenFamilies(directory);
    const path = join(directory, "formats/tokens/generated/raw.json");
    for (const raw of [
      { rebrand: { component: { Card: {} } } },
      { rebrand: { component: { Card: {} } }, canvas: { component: {} } },
      { rebrand: { component: { Card: {} } }, canvas: { component: [] } },
    ]) {
      writeFileSync(path, JSON.stringify(raw));
      await expect(collectComponentInventory(directory, "11.7.11", true)).rejects.toThrow(
        "canvas component token families",
      );
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("scaffolds a real CSS move and removes the old export without applying it", () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-promotion-scaffold-"));
  try {
    const source = join(directory, "plugins/pantoken/custom-components/src/components/banner");
    mkdirSync(source, { recursive: true });
    writeFileSync(join(source, "banner.css"), ".pfx-banner { display: block; }\n");
    writeFileSync(
      join(source, "index.ts"),
      'export function bannerRules(prefix = "instui-"): string {\n  return prefix;\n}\n',
    );
    const patch = promotionScaffold(directory, "banner")!;
    expect(patch).toContain("rename to formats/components/src/components/banner/banner.css");
    expect(patch).toContain("deleted file mode 100644");
    expect(patch).not.toContain('import { bannerCss } from "@pantoken/components"');
    expect(patch).not.toContain(".renovate/component-aliases/");
    expect(promotionScaffold(directory, "../escape")).toBeUndefined();
    expect(promotionScaffold(directory, "unknown")).toBeUndefined();
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
