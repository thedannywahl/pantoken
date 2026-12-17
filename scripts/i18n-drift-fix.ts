import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { loadConfig } from "../tools/i18n-engine/src/config.ts";
import type { DriftFinding } from "../tools/translation-adapters/src/drift-policy.ts";

type Provider = "claude" | "agy" | "copilot";

const repoRoot = join(import.meta.dirname, "..");
const docsRoot = join(repoRoot, "docs");
const i18nDir = join(repoRoot, ".i18n");
const i18nCli = join(repoRoot, "tools/i18n-engine/bin/i18n.mjs");
const config = loadConfig(join(repoRoot, "i18n.config.json"));
const docsScripts: Readonly<Record<string, string>> = {
  "docs.guides": "translate-guide-po.ts",
  "docs.home": "sync-home-locales.ts",
  "docs.chrome": "translate-chrome-po.ts",
  "docs.demos": "translate-demo-po.ts",
  "docs.api": "translate-api-po.ts",
};

const providerOf = (argv: readonly string[]): Provider => {
  const index = argv.indexOf("--provider");
  if (index < 0) return "copilot";
  const value = argv[index + 1];
  if (value === "claude" || value === "agy" || value === "copilot") return value;
  throw new Error(`Unknown or missing provider "${value}"`);
};

const surfacesOf = (argv: readonly string[]): string[] => {
  const index = argv.indexOf("--surfaces");
  const value = argv[index + 1];
  const surfaces =
    index < 0
      ? Object.keys(config.spaces)
      : [...new Set((value ?? "").split(",").map((surface) => surface.trim()))].filter(Boolean);
  if (surfaces.length === 0) throw new Error("--surfaces matched no i18n surfaces");
  for (const surface of surfaces) {
    const space = config.spaces[surface];
    if (!space) throw new Error(`Unknown i18n surface: ${surface}`);
    if (!["messages", "content", "structural"].includes(space.kind))
      throw new Error(`Unsupported i18n space kind for ${surface}: ${space.kind}`);
    if (space.kind === "structural" && surface !== "docs.parity")
      throw new Error(`No structural fixer configured for ${surface}`);
  }
  // Structural repair needs translated inputs, even when explicitly requested on its own.
  if (surfaces.includes("docs.parity")) {
    for (const surface of Object.keys(docsScripts))
      if (!surfaces.includes(surface)) surfaces.push(surface);
  }
  return surfaces;
};

const readFindings = (path: string): DriftFinding[] => {
  const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
  if (
    !Array.isArray(parsed) ||
    !parsed.every(
      (finding: unknown) =>
        typeof finding === "object" &&
        finding !== null &&
        "surface" in finding &&
        typeof finding.surface === "string" &&
        "locale" in finding &&
        typeof finding.locale === "string" &&
        "file" in finding &&
        typeof finding.file === "string" &&
        "detail" in finding &&
        typeof finding.detail === "string",
    )
  )
    throw new Error(`Expected an array of findings in ${path}`);
  return parsed;
};

const run = (
  args: readonly string[],
  env: NodeJS.ProcessEnv,
  cwd = repoRoot,
  allowedStatuses: readonly number[] = [0],
): number => {
  const result = spawnSync(process.execPath, args, { cwd, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.signal) throw new Error(`${args[0]} terminated by ${result.signal}`);
  const status = result.status ?? 1;
  if (!allowedStatuses.includes(status))
    throw new Error(`${args.join(" ")} failed with exit code ${status}`);
  return status;
};

const providerEnvironment = (provider: Provider): NodeJS.ProcessEnv => {
  const environment: NodeJS.ProcessEnv = { ...process.env };
  for (const key of [
    "I18N_TRANSLATION_COMMAND",
    "I18N_TRANSLATION_COMMAND_ARGS",
    "I18N_CONFIG",
    "DOCS_TRANSLATION_COMMAND",
    "DOCS_TRANSLATION_COMMAND_ARGS",
    "DOCS_TRANSLATION_LOCALE",
    "DOCS_TRANSLATION_UNITS",
    "DOCS_TRANSLATION_FILE",
    "DOCS_TRANSLATION_FORCE",
    "DOCS_CHANGED_PAGES_FILE",
    "DOCS_API_REFRESH_CATALOG",
    "DOCS_API_RENDER_ONLY",
    "DOCS_TRANSLATION_RENDER_ONLY",
    "DRIFT_JSON_OUT",
  ])
    delete environment[key];
  environment.DOCS_TRANSLATION_ADAPTER = "ai";
  environment.DOCS_TRANSLATION_FAIL_FAST = "1";
  environment.I18N_TRANSLATION_FAIL_FAST = "1";
  environment.DOCS_TRANSLATION_ALLOW_PARTIAL = "1";
  environment.DOCS_API_PREPARED = "1";
  const profile = config.provider.profiles[provider];
  if (!profile) throw new Error(`No provider profile configured for ${provider}`);
  const args = [
    "--model",
    profile.model,
    ...(profile.effort && !(provider === "copilot" && profile.model === "auto")
      ? [provider === "copilot" ? "--reasoning-effort" : "--effort", profile.effort]
      : []),
    ...(provider === "claude" ? ["--strict-mcp-config", "--setting-sources", "user"] : []),
  ];
  environment.DOCS_TRANSLATION_COMMAND = profile.command.includes("/")
    ? join(repoRoot, profile.command)
    : profile.command;
  environment.DOCS_TRANSLATION_COMMAND_ARGS = args.join(" ");
  environment.DOCS_TRANSLATION_CONCURRENCY = String(profile.concurrency);
  // Legacy docs workers also call the generic engine without an explicit profile.
  environment.I18N_TRANSLATION_COMMAND = environment.DOCS_TRANSLATION_COMMAND;
  environment.I18N_TRANSLATION_COMMAND_ARGS = environment.DOCS_TRANSLATION_COMMAND_ARGS;
  return environment;
};

const engineArgs = (command: string, surface?: string): string[] => [
  i18nCli,
  "--config",
  "i18n.config.json",
  command,
  ...(surface ? [surface] : []),
];

const prepare = (surfaces: readonly string[], env: NodeJS.ProcessEnv): void => {
  console.log("i18n repair: preparing current sources and templates");
  if (surfaces.includes("docs.chrome")) run([join(docsRoot, "scripts/catalog-i18n.ts")], env);
  if (surfaces.includes("docs.api")) {
    run(["scripts/build-api-en.ts"], env, docsRoot);
    run(["scripts/build-css-api.ts"], env, docsRoot);
    run(["scripts/refresh-api-pot.ts"], env, docsRoot);
  }
  for (const surface of surfaces) {
    if (surface !== "docs.api" && config.spaces[surface].kind !== "structural")
      run(engineArgs("extract", surface), env);
  }
};

const collect = (
  surfaces: readonly string[],
  env: NodeJS.ProcessEnv,
  artifact: string,
): DriftFinding[] => {
  const findings: DriftFinding[] = [];
  const check = (args: readonly string[]): void => {
    rmSync(artifact, { force: true });
    run(
      args,
      { ...env, DRIFT_JSON_OUT: artifact, I18N_DRIFT_SURFACES: surfaces.join(",") },
      repoRoot,
      [0, 1],
    );
    if (!existsSync(artifact)) throw new Error(`Drift check did not write ${artifact}`);
    findings.push(
      ...readFindings(artifact).filter((finding) => surfaces.includes(finding.surface)),
    );
  };
  for (const surface of surfaces) {
    if (!(surface in docsScripts) && surface !== "docs.parity")
      check([...engineArgs("check", surface), "--json", artifact]);
  }
  if (surfaces.some((surface) => surface in docsScripts))
    check([join(docsRoot, "scripts/check-locale-drift.ts")]);
  return findings;
};

const identity = (finding: DriftFinding): string =>
  JSON.stringify([finding.surface, finding.locale, finding.file, finding.unit ?? finding.detail]);

const batchesOf = (findings: readonly DriftFinding[]): DriftFinding[][] => {
  const batches: DriftFinding[][] = [];
  let batch: DriftFinding[] = [];
  let bytes = 0;
  for (const finding of findings) {
    const size = Buffer.byteLength(JSON.stringify(finding.unit ?? finding.file));
    if (batch.length > 0 && bytes + size > 32_000) {
      batches.push(batch);
      batch = [];
      bytes = 0;
    }
    batch.push(finding);
    bytes += size + 1;
  }
  if (batch.length > 0) batches.push(batch);
  return batches;
};

const repair = (
  findings: readonly DriftFinding[],
  provider: Provider,
  env: NodeJS.ProcessEnv,
): void => {
  const groups = new Map<string, DriftFinding[]>();
  for (const finding of findings) {
    if (finding.locale === config.source) {
      run(engineArgs("extract", finding.surface), env);
      continue;
    }
    const key = JSON.stringify([finding.surface, finding.locale]);
    const group = groups.get(key) ?? [];
    group.push(finding);
    groups.set(key, group);
  }
  for (const group of [...groups.values()].flatMap(batchesOf)) {
    const { surface, locale } = group[0];
    const units = [
      ...new Map(
        group.flatMap(({ unit }) => (unit ? [[JSON.stringify(unit), unit] as const] : [])),
      ).values(),
    ];
    console.log(
      `i18n repair: ${surface} (${locale}), ${units.length} selected unit(s), ${provider}`,
    );
    const script = docsScripts[surface];
    if (script) {
      const scoped: NodeJS.ProcessEnv = {
        ...env,
        DOCS_TRANSLATION_LOCALE: locale,
        ...(units.length > 0 && surface !== "docs.guides"
          ? { DOCS_TRANSLATION_UNITS: JSON.stringify(units) }
          : {}),
      };
      if (surface === "docs.guides")
        scoped.DOCS_TRANSLATION_FILE = [
          ...new Set(group.map(({ file }) => file.replace(/^docs\//u, "").split("#")[0])),
        ].join(",");
      // Exit 2 explicitly denotes incomplete provider output; infrastructure failures stay fatal.
      run([join(docsRoot, "scripts", script)], scoped, repoRoot, [0, 2]);
    } else {
      run(
        [
          ...engineArgs("translate", surface),
          "--locale",
          locale,
          "--provider",
          provider,
          ...units.flatMap((unit) => ["--unit", JSON.stringify(unit)]),
        ],
        env,
      );
    }
  }
};

const render = (surfaces: readonly string[], env: NodeJS.ProcessEnv): void => {
  console.log("i18n repair: rendering repaired catalogs");
  for (const surface of surfaces) {
    if (surface !== "docs.api" && config.spaces[surface].kind === "content")
      run([join(docsRoot, "scripts/render-content-locales.ts"), surface], env);
  }
  if (surfaces.includes("docs.demos"))
    run([join(docsRoot, "scripts/sync-demo-locales.ts")], {
      ...env,
      DOCS_TRANSLATION_RENDER_ONLY: "1",
    });
  if (surfaces.includes("docs.api"))
    run([join(docsRoot, "scripts/build-api-locales.ts")], {
      ...env,
      DOCS_API_RENDER_ONLY: "1",
      DOCS_TRANSLATION_ADAPTER: "glossary",
    });
};

const main = (): void => {
  const provider = providerOf(process.argv.slice(2));
  const surfaces = surfacesOf(process.argv.slice(2));
  const env = providerEnvironment(provider);
  mkdirSync(i18nDir, { recursive: true });
  const artifact = join(i18nDir, `drift-fix.${process.pid}.json`);
  const remainingPath = join(i18nDir, "drift-fix.remaining.json");
  try {
    prepare(surfaces, env);
    let findings = collect(surfaces, env, artifact);
    for (let pass = 1; findings.length > 0 && pass <= 3; pass++) {
      console.log(`i18n repair: pass ${pass}/3, ${findings.length} finding(s)`);
      writeFileSync(remainingPath, `${JSON.stringify(findings, null, 2)}\n`);
      const previous = new Set(findings.map(identity));
      repair(findings, provider, env);
      findings = collect(surfaces, env, artifact);
      const current = new Set(findings.map(identity));
      if (findings.length > 0 && ![...previous].some((key) => !current.has(key))) {
        console.error("i18n repair: no progress; stopping");
        break;
      }
    }
    if (findings.length > 0) {
      writeFileSync(remainingPath, `${JSON.stringify(findings, null, 2)}\n`);
      throw new Error(
        `${findings.length} unresolved drift finding(s); exact units: ${remainingPath}`,
      );
    }
    render(surfaces, env);
    findings = collect(surfaces, env, artifact);
    if (surfaces.includes("docs.parity")) {
      rmSync(artifact, { force: true });
      run(
        [join(docsRoot, "scripts/check-locale-parity.ts")],
        { ...env, DRIFT_JSON_OUT: artifact },
        repoRoot,
        [0, 1],
      );
      if (!existsSync(artifact)) throw new Error(`Parity check did not write ${artifact}`);
      findings.push(...readFindings(artifact));
    }
    if (findings.length > 0) {
      writeFileSync(remainingPath, `${JSON.stringify(findings, null, 2)}\n`);
      throw new Error(
        `Final verification found ${findings.length} drift finding(s); see ${remainingPath}`,
      );
    }
    if (surfaces.includes("docs.guides") && surfaces.includes("docs.api"))
      run([join(docsRoot, "scripts/render-generated-values.ts"), "--check"], env);
    if (!process.argv.includes("--surfaces")) run(engineArgs("lint"), env);
    rmSync(remainingPath, { force: true });
    console.log(
      `i18n repair: verified zero drift (${surfaces.join(", ")}); changes left uncommitted`,
    );
  } finally {
    rmSync(artifact, { force: true });
  }
};

try {
  main();
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
