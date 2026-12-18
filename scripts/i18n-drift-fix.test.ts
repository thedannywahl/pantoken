import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import rawConfig from "../i18n.config.json" with { type: "json" };
import type { DriftFinding } from "../tools/translation-adapters/src/drift-policy.ts";

const mocks = vi.hoisted(() => ({
  existsSync: vi.fn(() => true),
  mkdirSync: vi.fn(),
  readFileSync: vi.fn(),
  rmSync: vi.fn(),
  writeFileSync: vi.fn(),
  spawnSync: vi.fn(),
}));

vi.mock("node:fs", () => ({
  existsSync: mocks.existsSync,
  mkdirSync: mocks.mkdirSync,
  readFileSync: mocks.readFileSync,
  rmSync: mocks.rmSync,
  writeFileSync: mocks.writeFileSync,
}));
vi.mock("node:child_process", () => ({ spawnSync: mocks.spawnSync }));

const finding = (surface = "docs.api", locale = "hu", msgid = "One block"): DriftFinding => ({
  surface,
  locale,
  file: surface.startsWith("docs.") ? "docs/api/widget.md" : "src/i18n.json",
  detail: "missing",
  unit: { msgctxt: `${surface}:prose`, msgid },
});

let pending: DriftFinding[];
let artifact: DriftFinding[];
let outcomes: Array<"all" | "one" | "none">;
let savedArgv: string[];
let savedExitCode: typeof process.exitCode;

const calls = (): string[][] => mocks.spawnSync.mock.calls.map((call) => call[1] as string[]);
const translations = (): string[][] =>
  calls().filter(
    (args) =>
      args.includes("translate") ||
      args.some((arg) => /(?:translate-.+-po|sync-home-locales)\.ts$/u.test(arg)),
  );

beforeEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  savedArgv = process.argv;
  savedExitCode = process.exitCode;
  process.exitCode = undefined;
  process.argv = ["node", "scripts/i18n-drift-fix.ts"];
  pending = [finding()];
  artifact = [];
  outcomes = [];
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  mocks.existsSync.mockReturnValue(true);
  mocks.readFileSync.mockImplementation((path: string) =>
    path.endsWith("i18n.config.json") ? JSON.stringify(rawConfig) : JSON.stringify(artifact),
  );
  mocks.spawnSync.mockImplementation(
    (_command, args: string[], options: { env: NodeJS.ProcessEnv }) => {
      if (args.includes("check")) {
        artifact = pending.filter(({ surface }) => surface === args[args.indexOf("check") + 1]);
        return { status: artifact.length > 0 ? 1 : 0 };
      }
      if (args.some((arg) => arg.endsWith("check-locale-drift.ts"))) {
        artifact = pending.filter(({ surface }) => surface.startsWith("docs."));
        return { status: artifact.length > 0 ? 1 : 0 };
      }
      if (args.some((arg) => arg.endsWith("check-locale-parity.ts"))) {
        artifact = [];
        return { status: 0 };
      }
      const scripts: Record<string, string> = {
        "translate-api-po.ts": "docs.api",
        "translate-guide-po.ts": "docs.guides",
        "sync-home-locales.ts": "docs.home",
        "translate-chrome-po.ts": "docs.chrome",
        "translate-demo-po.ts": "docs.demos",
      };
      const script = Object.keys(scripts).find((name) => args[0].endsWith(name));
      if (args.includes("translate") || script) {
        const surface = script ? scripts[script] : args[args.indexOf("translate") + 1];
        const locale = script
          ? options.env.DOCS_TRANSLATION_LOCALE
          : args[args.indexOf("--locale") + 1];
        const units = script
          ? options.env.DOCS_TRANSLATION_UNITS
            ? (JSON.parse(options.env.DOCS_TRANSLATION_UNITS) as DriftFinding["unit"][])
            : undefined
          : args.flatMap((arg, index) =>
              arg === "--unit" ? [JSON.parse(args[index + 1]) as DriftFinding["unit"]] : [],
            );
        const selected = pending.filter(
          (item) =>
            item.surface === surface &&
            item.locale === locale &&
            (units === undefined ||
              units.length === 0 ||
              units.some((unit) => JSON.stringify(unit) === JSON.stringify(item.unit))),
        );
        const outcome = outcomes.shift() ?? "all";
        const removed =
          outcome === "none" ? [] : outcome === "one" ? selected.slice(0, 1) : selected;
        pending = pending.filter((item) => !removed.includes(item));
        return { status: script && removed.length < selected.length ? 2 : 0 };
      }
      return { status: 0 };
    },
  );
});

afterEach(() => {
  process.argv = savedArgv;
  process.exitCode = savedExitCode;
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

test("prepares sources before checking and covers every configured surface and parity", async () => {
  pending = Object.entries(rawConfig.spaces)
    .filter(([, space]) => space.kind !== "structural")
    .map(([surface]) => finding(surface));
  await import("./i18n-drift-fix.ts");

  expect(process.exitCode).toBeUndefined();
  for (const surface of ["tinymce.strings", "layouts.strings", "scaffold.readme"])
    expect(translations().some((args) => args.includes(surface))).toBe(true);
  const invocations = calls();
  const firstCheck = invocations.findIndex((args) => args.includes("check"));
  for (const name of [
    "catalog-i18n.ts",
    "build-api-en.ts",
    "build-css-api.ts",
    "refresh-api-pot.ts",
  ])
    expect(invocations.findIndex((args) => args.some((arg) => arg.endsWith(name)))).toBeLessThan(
      firstCheck,
    );
  expect(invocations.some((args) => args[0].endsWith("check-locale-parity.ts"))).toBe(true);
  expect(invocations.some((args) => args.includes("lint"))).toBe(true);
  expect(
    invocations.filter((args) => args.some((arg) => arg.endsWith("check-locale-drift.ts"))),
  ).toHaveLength(3);
});

test.each(["copilot", "claude", "agy"])(
  "routes scoped workers through %s despite inherited overrides",
  async (provider) => {
    process.argv.push("--provider", provider, "--surfaces", "docs.api");
    for (const key of [
      "I18N_TRANSLATION_COMMAND",
      "DOCS_TRANSLATION_COMMAND",
      "DOCS_TRANSLATION_LOCALE",
      "DOCS_TRANSLATION_FORCE",
      "DOCS_CHANGED_PAGES_FILE",
    ])
      vi.stubEnv(key, "unrelated");
    await import("./i18n-drift-fix.ts");
    const call = mocks.spawnSync.mock.calls.find((call) =>
      (call[1] as string[])[0].endsWith("translate-api-po.ts"),
    );
    const env = (call?.[2] as { env: NodeJS.ProcessEnv } | undefined)?.env;
    expect(env).toBeDefined();
    expect(env?.DOCS_TRANSLATION_COMMAND).toContain(
      provider === "claude" ? "claude" : `${provider}-wrapper.sh`,
    );
    expect(env?.I18N_TRANSLATION_COMMAND).toBe(env?.DOCS_TRANSLATION_COMMAND);
    expect(env?.DOCS_TRANSLATION_LOCALE).toBe("hu");
    expect(env?.DOCS_TRANSLATION_FORCE).toBeUndefined();
    expect(env?.DOCS_CHANGED_PAGES_FILE).toBeUndefined();
    expect(env?.DOCS_TRANSLATION_UNITS).toBe(JSON.stringify([finding().unit]));
    expect(translations()).toHaveLength(1);
  },
);

test("defaults to Copilot and skips providers when catalogs are already complete but still renders", async () => {
  pending = [];
  await import("./i18n-drift-fix.ts");
  expect(translations()).toHaveLength(0);
  const renderCall = mocks.spawnSync.mock.calls.find((call) =>
    (call[1] as string[])[0].endsWith("build-api-locales.ts"),
  );
  expect((renderCall?.[2] as { env: NodeJS.ProcessEnv } | undefined)?.env).toMatchObject({
    DOCS_TRANSLATION_COMMAND: expect.stringContaining("copilot-wrapper.sh"),
    DOCS_API_RENDER_ONLY: "1",
    DOCS_TRANSLATION_ADAPTER: "glossary",
  });
  expect(
    calls().some(
      (args) => args[0].endsWith("render-content-locales.ts") && args.includes("docs.guides"),
    ),
  ).toBe(true);
});

test("rechecks and retries only residual units after a successful partial provider response", async () => {
  process.argv.push("--surfaces", "docs.api");
  pending = [finding(), finding("docs.api", "hu", "Another block")];
  outcomes = ["one", "all"];
  await import("./i18n-drift-fix.ts");
  expect(process.exitCode).toBeUndefined();
  const workers = mocks.spawnSync.mock.calls.filter((call) =>
    (call[1] as string[])[0].endsWith("translate-api-po.ts"),
  );
  expect(workers).toHaveLength(2);
  expect((workers[1][2] as { env: NodeJS.ProcessEnv }).env.DOCS_TRANSLATION_UNITS).toBe(
    JSON.stringify([finding("docs.api", "hu", "Another block").unit]),
  );
});

test("batches large selector sets instead of exceeding process environment limits", async () => {
  process.argv.push("--surfaces", "docs.api");
  pending = Array.from({ length: 60 }, (_, index) =>
    finding("docs.api", "hu", `${index}: ${"long prose ".repeat(200)}`),
  );
  await import("./i18n-drift-fix.ts");
  const workers = mocks.spawnSync.mock.calls.filter((call) =>
    (call[1] as string[])[0].endsWith("translate-api-po.ts"),
  );
  expect(workers.length).toBeGreaterThan(1);
  for (const call of workers)
    expect(
      Buffer.byteLength((call[2] as { env: NodeJS.ProcessEnv }).env.DOCS_TRANSLATION_UNITS!),
    ).toBeLessThan(32_100);
  expect(process.exitCode).toBeUndefined();
  expect(pending).toEqual([]);
});

test("stops at three improving passes and persists exact remaining findings", async () => {
  process.argv.push("--surfaces", "docs.api");
  pending = ["one", "two", "three", "four"].map((id) => finding("docs.api", "hu", id));
  outcomes = ["one", "one", "one"];
  await import("./i18n-drift-fix.ts");
  expect(process.exitCode).toBe(1);
  expect(translations()).toHaveLength(3);
  expect(mocks.writeFileSync).toHaveBeenLastCalledWith(
    expect.stringContaining("drift-fix.remaining.json"),
    `${JSON.stringify([finding("docs.api", "hu", "four")], null, 2)}\n`,
  );
});

test("fails on no progress even when a child exits successfully", async () => {
  process.argv.push("--surfaces", "ui.strings");
  pending = [finding("ui.strings")];
  outcomes = ["none"];
  await import("./i18n-drift-fix.ts");
  expect(process.exitCode).toBe(1);
  expect(translations()).toHaveLength(1);
  expect(console.error).toHaveBeenCalledWith(expect.stringContaining("no progress"));
});

test("extracts a source-template finding without translating English", async () => {
  process.argv.push("--surfaces", "ui.strings");
  pending = [{ surface: "ui.strings", locale: "en", file: "l10n/ui.strings.pot", detail: "stale" }];
  const implementation = mocks.spawnSync.getMockImplementation()!;
  mocks.spawnSync.mockImplementation((command, args, options) => {
    const result = implementation(command, args, options);
    if ((args as string[]).includes("extract")) pending = [];
    return result;
  });
  await import("./i18n-drift-fix.ts");
  expect(translations()).toHaveLength(0);
  expect(process.exitCode).toBeUndefined();
});

test("aborts infrastructure failures without retrying", async () => {
  process.argv.push("--surfaces", "docs.api");
  const implementation = mocks.spawnSync.getMockImplementation()!;
  mocks.spawnSync.mockImplementation((command, args, options) =>
    (args as string[])[0].endsWith("translate-api-po.ts")
      ? { status: 1 }
      : implementation(command, args, options),
  );
  await import("./i18n-drift-fix.ts");
  expect(process.exitCode).toBe(1);
  expect(translations()).toHaveLength(1);
});

test("reports malformed or missing findings instead of claiming success", async () => {
  process.argv.push("--surfaces", "ui.strings");
  mocks.readFileSync.mockImplementation((path: string) =>
    path.endsWith("i18n.config.json") ? JSON.stringify(rawConfig) : "{}",
  );
  await import("./i18n-drift-fix.ts");
  expect(process.exitCode).toBe(1);
  expect(console.error).toHaveBeenCalledWith(expect.stringContaining("Expected an array"));
});

test.each([["--provider", "unknown"], ["--provider"], ["--surfaces", "unknown"], ["--surfaces"]])(
  "rejects invalid arguments %j",
  async (...args) => {
    process.argv.push(...args);
    await import("./i18n-drift-fix.ts");
    expect(process.exitCode).toBe(1);
    expect(mocks.spawnSync).not.toHaveBeenCalled();
  },
);
