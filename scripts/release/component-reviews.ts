import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { toKebab } from "../../packages/core/src/utils.ts";
import type { ThemeSnapshot } from "../../tools/upstream-diff/lifecycle.ts";

/** Checked source ownership and installed upstream export evidence for one build. */
export interface ComponentInventory {
  core: string[];
  custom: string[];
  utilities?: string[];
  upstream: string[] | null;
  upstreamComplete?: boolean;
  upstreamError?: string;
  families?: string[];
  previousFamilies?: string[];
  upstreamChanged?: boolean;
}

/** A component change that must remain separate from test-gated dependency maintenance. */
export interface ComponentReview {
  id: string;
  kind:
    | "new-component"
    | "component-tokens"
    | "reference-change"
    | "promote-component"
    | "removed-family"
    | "inventory-unavailable";
  component: string;
  destination: string;
  tokens: string[];
  references: Array<{
    token: string;
    theme: string;
    before?: string;
    after?: string;
    automatic?: boolean;
  }>;
  upstream: boolean | null;
  upstreamError?: string;
  scaffold?: string;
}

const FAMILY_OWNERS: Readonly<Record<string, string>> = {
  "base-button": "button",
  "form-field-layout": "form-field",
  "form-field-message": "form-field-messages",
  "progress-bar": "progress",
  "radio-input": "radio",
  "rating-icon": "rating",
  toggle: "checkbox",
};
const SHARED_TOKEN_FAMILIES = new Set(["shared-tokens", "mobile-shared-tokens"]);
const UTILITY_OWNERS = new Map([
  ["truncate-text", "truncate"],
  ["icon", "icon"],
]);
const COMPONENT_TOKEN_PROPERTIES = [
  "value",
  "flatValue",
  "syntax",
  "inherits",
  "themed",
  "refersTo",
] as const;

function canonicalOwner(component: string, core: readonly string[]): string {
  const owner = FAMILY_OWNERS[component];
  return owner && core.includes(owner) ? owner : component;
}

function utilityOwner(component: string, inventory: ComponentInventory): string | undefined {
  const utility = UTILITY_OWNERS.get(component);
  return utility && !inventory.core.includes(component) && inventory.utilities?.includes(utility)
    ? utility
    : undefined;
}

function hasOwner(component: string, inventory: ComponentInventory): boolean {
  return (
    SHARED_TOKEN_FAMILIES.has(component) ||
    inventory.core.includes(canonicalOwner(component, inventory.core)) ||
    Boolean(utilityOwner(component, inventory)) ||
    inventory.custom.includes(component)
  );
}

/** Derive stable token-family ownership using longest-first explicit component prefixes. */
export function tokenComponent(name: string, known: readonly string[]): string | null {
  const prefix = "--instui-component-";
  if (!name.startsWith(prefix)) return null;
  const remainder = name.slice(prefix.length);
  return (
    [...known]
      .sort((left, right) => right.length - left.length)
      .find((component) => remainder.startsWith(`${component}-`)) ?? remainder.split("-")[0]
  );
}

function hasCompleteUpstreamInventory(inventory: ComponentInventory): boolean {
  return inventory.upstream !== null && inventory.upstreamComplete !== false;
}

function upstreamStatus(inventory: ComponentInventory, component: string): boolean | null {
  if (inventory.upstream?.includes(component)) return true;
  return hasCompleteUpstreamInventory(inventory) ? false : null;
}

/** Classify token changes and token-backed custom components without guessing CSS. */
export function componentReviews(
  previous: ThemeSnapshot,
  current: ThemeSnapshot,
  inventory: ComponentInventory,
): ComponentReview[] {
  const known = [
    ...new Set([
      ...inventory.core,
      ...inventory.custom,
      ...(inventory.families ?? []),
      ...(inventory.upstream ?? []),
    ]),
  ];
  const findings = new Map<string, ComponentReview>();
  const ensure = (kind: ComponentReview["kind"], component: string): ComponentReview => {
    const key = `${kind}:${component}`;
    const existing = findings.get(key);
    if (existing) return existing;
    const utility = kind === "promote-component" ? undefined : utilityOwner(component, inventory);
    const destination = canonicalOwner(component, inventory.core);
    const finding: ComponentReview = {
      id: createHash("sha256").update(key).digest("hex").slice(0, 20),
      kind,
      component,
      destination: SHARED_TOKEN_FAMILIES.has(component)
        ? "packages/core/src/build.ts"
        : kind === "reference-change" && component === "token-map"
          ? "packages/core/src/resolve.ts"
          : utility
            ? `formats/components/src/utilities/${utility}`
            : `formats/components/src/components/${destination}`,
      tokens: [],
      references: [],
      upstream: upstreamStatus(inventory, component),
    };
    findings.set(key, finding);
    return finding;
  };
  for (const [theme, tokens] of Object.entries(current)) {
    const before = new Map(
      previous[theme as keyof ThemeSnapshot].map((token) => [token.name, token]),
    );
    for (const token of tokens) {
      const old = before.get(token.name);
      const changedReference =
        old &&
        (old.refersTo !== token.refersTo ||
          (old.value !== token.value &&
            [old.value, token.value].some((value) => value.includes("var("))));
      const family = tokenComponent(token.name, known);
      const component = family ?? (changedReference ? "token-map" : null);
      if (!component || !/^[a-z][a-z0-9-]*$/u.test(component)) continue;
      if (
        family !== null &&
        (!old || COMPONENT_TOKEN_PROPERTIES.some((property) => old[property] !== token[property]))
      ) {
        const finding = ensure(
          hasOwner(component, inventory) ? "component-tokens" : "new-component",
          component,
        );
        if (!finding.tokens.includes(token.name)) finding.tokens.push(token.name);
      }
      if (changedReference) {
        const finding = ensure("reference-change", component);
        const target =
          token.refersTo && tokens.find((candidate) => candidate.name === token.refersTo);
        finding.references.push({
          token: token.name,
          theme,
          before: old.refersTo ?? old.value,
          after: token.refersTo ?? token.value,
          automatic: Boolean(
            target &&
            old.syntax === token.syntax &&
            old.inherits === token.inherits &&
            (token.syntax === "*" || target.syntax === token.syntax),
          ),
        });
      }
    }
  }
  for (const component of inventory.custom.filter((item) => !SHARED_TOKEN_FAMILIES.has(item))) {
    if (inventory.families?.includes(component) && !inventory.core.includes(component))
      ensure("promote-component", component);
  }
  if (inventory.previousFamilies && inventory.families) {
    for (const component of inventory.previousFamilies) {
      if (!inventory.families.includes(component)) ensure("removed-family", component);
    }
    for (const component of inventory.families) {
      if (!inventory.previousFamilies.includes(component)) {
        ensure(hasOwner(component, inventory) ? "component-tokens" : "new-component", component);
      }
    }
  }
  if (!hasCompleteUpstreamInventory(inventory))
    ensure("inventory-unavailable", "instui-export-inventory").upstreamError =
      inventory.upstreamError;
  return [...findings.values()]
    .map((finding) => ({
      ...finding,
      tokens: finding.tokens.sort(),
      references: finding.references.sort((left, right) =>
        `${left.token}:${left.theme}`.localeCompare(`${right.token}:${right.theme}`),
      ),
    }))
    .sort((left, right) => left.id.localeCompare(right.id));
}

/** Render a concrete authoring scaffold without registering unimplemented or unverified component CSS. */
export function renderComponentReview(finding: ComponentReview): string {
  const component = finding.component;
  const shared =
    SHARED_TOKEN_FAMILIES.has(component) && finding.destination === "packages/core/src/build.ts";
  const checklists: Record<ComponentReview["kind"], string[]> = {
    "promote-component": [
      `- Move the implementation from plugins/pantoken/custom-components/src/components/${component} to ${finding.destination}.`,
      "- Preserve selectors, modifiers, prefix behavior, and token references; validate against the installed InstUI component.",
      "- Remove the old plugin export, aggregate rules, and CSS subpath; do not generate a deprecated forwarder.",
      "- Verify the versioned InstUI export; use @stage beta only when absence is established, and report incomplete evidence.",
    ],
    "inventory-unavailable": [
      "- Resolve the version-pinned InstUI inventory before classifying components as stable or beta.",
    ],
    "removed-family": [
      "- Verify whether the upstream token family was removed or renamed and inspect all affected consumers.",
      "- Apply the token deprecation lifecycle; don't remove a component solely because its token family disappeared.",
    ],
    "reference-change": [
      "- Inspect the authored token map and every changed reference below.",
      "- Stable component-token names already resolve their new upstream references through the normal build; do not rewrite their names.",
      "- Rewrite explicit mappings only with verified, unambiguous source/target evidence; list unresolved or ambiguous changes rather than guessing replacements.",
    ],
    "new-component": [
      "- Confirm that the token family represents a real component rather than shared infrastructure before authoring it in the canonical package.",
      "- Author the component/variant in the owning directory, using the existing record and CSS conventions; do not register an empty placeholder.",
    ],
    "component-tokens": [
      "- Review the added or changed tokens for new variants, properties, and visual or behavioral effects.",
      "- Check all other components that consume the changed token family, not only the primary destination.",
      "- Verify the actual upstream component and Figma contract; a token consumer alone doesn't establish component coverage.",
      "- Implement missing components or variants in their owning directories using existing conventions; do not register an empty placeholder.",
    ],
  };
  const lines = [
    `# ${finding.kind}: ${component}`,
    "",
    `Destination: ${finding.destination}`,
    "",
    shared
      ? "Shared infrastructure: component export status does not establish ownership."
      : `InstUI export evidence: ${finding.upstream === null ? "unavailable; do not claim parity" : finding.upstream ? "present in the version-pinned upstream export inventory" : "not present in the version-pinned upstream export inventory"}.`,
    ...(finding.upstreamError ? [`Inventory error: ${finding.upstreamError}`] : []),
    "",
    "## Implementation Checklist",
    "",
    ...(shared
      ? [
          "- Review the shared token changes and references in the upstream source and token pipeline.",
          "- Inspect affected consumers across components and other packages; do not create a standalone component for this shared family.",
          ...(finding.kind === "removed-family"
            ? ["- Verify the removal or rename and apply the token deprecation lifecycle."]
            : []),
        ]
      : checklists[finding.kind]),
    ...(shared
      ? ["- Update affected consumers and their focused token-drift tests."]
      : ["- Update the owning registry/exports, focused token-drift tests, guide, and real demo."]),
    "- Add relevant Changesets and run focused checks, browser verification, and publish gates before merging.",
    "",
    "## Added or Changed Tokens",
    "",
    ...(finding.tokens.length ? finding.tokens.map((token) => `- ${token}`) : ["None."]),
    "",
    "## Changed References",
    "",
    ...(finding.references.length
      ? finding.references.map(
          (change) =>
            `- ${change.theme}: ${change.token}: ${change.before ?? "literal/expression"} -> ${change.after ?? "literal/expression"} (${change.automatic ? "automatically rebuilt through the stable reference map" : "manual mapping review required"})`,
        )
      : ["None."]),
    "",
  ];
  return lines.join("\n");
}

/** Read exported component names from a version-pinned ES entry without executing upstream JavaScript. */
export async function upstreamComponentExports(source: string): Promise<string[]> {
  const parsed = await parseUpstreamExports(source);
  if (parsed.wildcards.length)
    throw new Error("Unresolved InstUI wildcard exports; manual inventory review required");
  if (!parsed.names.length)
    throw new Error("No explicit InstUI component exports found; manual inventory review required");
  return parsed.names;
}

async function parseUpstreamExports(
  source: string,
): Promise<{ names: string[]; wildcards: string[] }> {
  const { parse } = await import("acorn");
  const module = parse(source, { ecmaVersion: "latest", sourceType: "module" });
  const names = new Set<string>();
  const wildcards: string[] = [];
  const add = (name: string): void => {
    if (/^[A-Z][A-Za-z0-9]*$/u.test(name)) names.add(toKebab(name));
  };
  const exportName = (node: { type: string; name?: string; value?: unknown }): string =>
    node.type === "Identifier" ? String(node.name) : String(node.value);
  const allExports = module.body.filter((statement) => statement.type === "ExportAllDeclaration");
  const namedExports = module.body.filter(
    (statement) => statement.type === "ExportNamedDeclaration",
  );
  for (const statement of allExports) {
    if (statement.exported) add(exportName(statement.exported));
    else wildcards.push(String(statement.source.value));
  }
  for (const statement of namedExports) {
    for (const specifier of statement.specifiers) add(exportName(specifier.exported));
  }
  const declarations = namedExports.flatMap((statement) =>
    statement.declaration ? [statement.declaration] : [],
  );
  const bindings = declarations.flatMap((declaration) =>
    declaration.type === "VariableDeclaration" ? declaration.declarations : [],
  );
  for (const declaration of declarations) {
    if (declaration.type !== "VariableDeclaration" && declaration.id) add(declaration.id.name);
  }
  for (const binding of bindings) {
    if (binding.id.type !== "Identifier")
      throw new Error("Unsupported destructured InstUI export; manual inventory review required");
    add(binding.id.name);
  }
  return { names: [...names].sort(), wildcards };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function installedIconExports(installed: string, version: string): Promise<string[]> {
  const require = createRequire(realpathSync(join(installed, "package.json")));
  const manifestPath = require.resolve("@instructure/ui-icons/package.json");
  const root = dirname(realpathSync(manifestPath));
  const manifest: unknown = JSON.parse(readFileSync(manifestPath, "utf8"));
  if (
    !isRecord(manifest) ||
    manifest.version !== version ||
    !isRecord(manifest.exports) ||
    !("." in manifest.exports)
  )
    throw new Error("Invalid installed InstUI icons export map");
  const entry: unknown = manifest.exports["."];
  if (!isRecord(entry) || entry.import !== "./es/index.js")
    throw new Error("Invalid installed InstUI icons import target");

  const seen = new Set<string>();
  const names = new Set<string>();
  const visit = async (path: string): Promise<void> => {
    const file = realpathSync(path);
    const local = relative(root, file);
    if (local.startsWith("..") || !local.endsWith(".js"))
      throw new Error("InstUI icons export leaves its package");
    if (seen.has(file)) return;
    seen.add(file);
    if (seen.size > 100) throw new Error("InstUI icons export graph exceeds size limit");
    const source = readFileSync(file, "utf8");
    if (Buffer.byteLength(source) > 2 * 1024 * 1024)
      throw new Error("InstUI icons export exceeds size limit");
    const parsed = await parseUpstreamExports(source);
    for (const name of parsed.names) {
      if (names.has(name)) throw new Error(`Ambiguous InstUI icons export: ${name}`);
      names.add(name);
    }
    for (const wildcard of parsed.wildcards) {
      if (!wildcard.startsWith("./"))
        throw new Error(`Unsupported InstUI icons wildcard: ${wildcard}`);
      await visit(resolve(dirname(file), wildcard));
    }
  };
  await visit(join(root, "es/index.js"));
  return [...names];
}

async function resolveInstalledWildcards(
  parsed: { names: string[]; wildcards: string[] },
  installed: string | undefined,
  version: string,
): Promise<string | undefined> {
  if (
    !installed ||
    parsed.wildcards.length !== 1 ||
    parsed.wildcards[0] !== "@instructure/ui-icons"
  )
    return undefined;
  try {
    parsed.names.push(...(await installedIconExports(installed, version)));
    parsed.wildcards.length = 0;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  return undefined;
}

/** Prepare an unapplied CSS move for explicit human validation. */
export function promotionScaffold(directory: string, component: string): string | undefined {
  if (!/^[a-z][a-z0-9-]*$/u.test(component)) return undefined;
  const previous = `plugins/pantoken/custom-components/src/components/${component}`;
  const destination = `formats/components/src/components/${component}`;
  const oldFile = `${previous}/index.ts`;
  if (
    !existsSync(join(directory, oldFile)) ||
    !existsSync(join(directory, `${previous}/${component}.css`))
  )
    return undefined;
  const source = readFileSync(join(directory, oldFile), "utf8");
  const exported =
    /^export function ([A-Za-z][A-Za-z0-9]*Rules)\(prefix = "instui-"\): string \{/mu.exec(
      source,
    )?.[1];
  if (!exported) return undefined;
  const name = component.replace(/-([a-z])/gu, (_, letter: string) => letter.toUpperCase());
  const canonical = `import { defineComponent, type Definition } from "../../lib/define.ts";\nimport { SENTINEL } from "../../lib/sentinel.ts";\nimport { ${name} as ${name}Raw } from "../../generated/component-styles.ts";\n\nexport const ${name}: Definition = defineComponent({\n  name: "${component}",\n  css: (prefix) => ${name}Raw.replaceAll(SENTINEL, prefix),\n});\nexport const ${name}Css: Definition["css"] = ${name}.css;\n`;
  const addition = (file: string, text: string): string =>
    `diff --git a/${file} b/${file}\nnew file mode 100644\n--- /dev/null\n+++ b/${file}\n@@ -0,0 +1,${text.trimEnd().split("\n").length} @@\n${text
      .trimEnd()
      .split("\n")
      .map((line) => `+${line}`)
      .join("\n")}\n`;
  return [
    `diff --git a/${previous}/${component}.css b/${destination}/${component}.css\nsimilarity index 100%\nrename from ${previous}/${component}.css\nrename to ${destination}/${component}.css\n`,
    addition(`${destination}/index.ts`, canonical),
    `diff --git a/${oldFile} b/${oldFile}\ndeleted file mode 100644\n--- a/${oldFile}\n+++ /dev/null\n@@ -1,${source.trimEnd().split("\n").length} +0,0 @@\n${source
      .trimEnd()
      .split("\n")
      .map((line) => `-${line}`)
      .join("\n")}\n`,
  ].join("\n");
}

async function fetchUpstreamInventory(
  directory: string,
  version: string,
): Promise<Pick<ComponentInventory, "upstream" | "upstreamComplete" | "upstreamError">> {
  if (!/^\d+\.\d+\.\d+$/u.test(version))
    return { upstream: null, upstreamError: `Invalid InstUI version: ${version}` };
  try {
    const base = `https://unpkg.com/@instructure/ui@${version}`;
    const installed = join(directory, "node_modules/@instructure/ui");
    const hasInstalledManifest = existsSync(join(installed, "package.json"));
    const read = async (path: string): Promise<string> => {
      if (hasInstalledManifest) return readFileSync(join(installed, path), "utf8");
      const response = await fetch(`${base}/${path}`, { signal: AbortSignal.timeout(20_000) });
      if (!response.ok) throw new Error(`InstUI inventory request failed: ${response.status}`);
      const text = await response.text();
      if (Buffer.byteLength(text) > 2 * 1024 * 1024)
        throw new Error("InstUI export inventory exceeds size limit");
      return text;
    };
    const manifest: unknown = JSON.parse(await read("package.json"));
    if (!isRecord(manifest) || manifest.version !== version || !isRecord(manifest.exports))
      throw new Error("Invalid InstUI package export map");
    const [major, minor] = version.split(".");
    const key = `./v${major}_${minor}`;
    const componentPath = `es/v${major}_${minor}.js`;
    if (!(key in manifest.exports)) throw new Error(`Missing InstUI export ${key}`);
    const entry: unknown = (manifest.exports as Record<string, unknown>)[key];
    if (!isRecord(entry) || entry.import !== `./${componentPath}`)
      throw new Error(`Invalid InstUI import target for ${key}`);
    const parsed = await parseUpstreamExports(await read(componentPath));
    if (!parsed.names.length)
      throw new Error(
        "No explicit InstUI component exports found; manual inventory review required",
      );
    const wildcardError = await resolveInstalledWildcards(
      parsed,
      hasInstalledManifest ? installed : undefined,
      version,
    );
    const errors: string[] = [];
    if (!hasInstalledManifest) errors.push(`Installed @instructure/ui@${version} not found`);
    if (parsed.wildcards.length)
      errors.push(
        ["Unresolved wildcard exports; manual inventory review required", wildcardError]
          .filter(Boolean)
          .join(": "),
      );
    return {
      upstream: [...new Set(parsed.names)].sort(),
      upstreamComplete: parsed.wildcards.length === 0 && hasInstalledManifest,
      ...(errors.length ? { upstreamError: errors.join("; ") } : {}),
    };
  } catch (error) {
    return {
      upstream: null,
      upstreamError: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Read every generated upstream component family without treating missing evidence as empty. */
export function readComponentFamilies(directory: string): string[] {
  const rawPath = join(directory, "formats/tokens/generated/raw.json");
  if (!existsSync(rawPath)) throw new Error(`Missing token family inventory: ${rawPath}`);
  const raw: unknown = JSON.parse(readFileSync(rawPath, "utf8"));
  const families = new Set<string>();
  for (const theme of ["rebrand", "canvas"]) {
    if (!isRecord(raw) || !isRecord(raw[theme]) || !isRecord(raw[theme].component))
      throw new Error(`Missing ${theme} component token families in ${rawPath}`);
    const names = Object.keys(raw[theme].component);
    if (!names.length) throw new Error(`Empty ${theme} component token families in ${rawPath}`);
    for (const name of names) families.add(toKebab(name));
  }
  return [...families].sort();
}

/** Collect exact source/raw-token ownership and inspect pinned InstUI exports without importing them. */
export async function collectComponentInventory(
  directory: string,
  version: string,
  upstreamChanged: boolean,
): Promise<ComponentInventory> {
  const names = (path: string): string[] => {
    const full = join(directory, path);
    if (!existsSync(full)) return [];
    return readdirSync(full, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        const component = join(full, entry.name);
        const files = readdirSync(component, { withFileTypes: true });
        if (!files.length) return [];
        if (!files.some((file) => file.name === "index.ts" && file.isFile()))
          throw new Error(`Missing component record: ${join(component, "index.ts")}`);
        return [entry.name];
      })
      .sort();
  };
  return {
    core: names("formats/components/src/components"),
    custom: names("plugins/pantoken/custom-components/src/components"),
    utilities: names("formats/components/src/utilities"),
    families: readComponentFamilies(directory),
    ...(await fetchUpstreamInventory(directory, version)),
    upstreamChanged,
  };
}
