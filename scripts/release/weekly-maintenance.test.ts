import { afterEach, expect, test, vi } from "vite-plus/test";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  closeSync,
  existsSync,
  fstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { parse as parseYaml } from "yaml";
import {
  partitionMaintenance,
  prepareMaintenance,
  runWeeklyMaintenance,
} from "./weekly-maintenance.ts";
import { captureMaintenance } from "./capture-maintenance.ts";
import type { MaintenanceUpgrade } from "./maintenance-plan.ts";
import { targetReleaseHistory } from "./release-candidates.ts";

vi.mock("node:child_process", () => ({ spawnSync: vi.fn() }));
vi.mock("node:fs", async (original) => {
  const fs = await original<typeof import("node:fs")>();
  return {
    ...fs,
    openSync: vi.fn(fs.openSync),
    readFileSync: vi.fn(fs.readFileSync),
    closeSync: vi.fn(fs.closeSync),
  };
});
vi.mock("./release-candidates.ts", async (original) => ({
  ...(await original<typeof import("./release-candidates.ts")>()),
  targetReleaseHistory: vi.fn(),
}));

const temporary: string[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  for (const directory of temporary.splice(0)) rmSync(directory, { recursive: true, force: true });
});

const upgrade = (depName: string): MaintenanceUpgrade => ({
  depName,
  manager: "npm",
  packageFile: "pnpm-workspace.yaml",
  currentValue: "1.0.0",
  newValue: "2.0.0",
});

test("manual dispatch overrides only Renovate scheduling while scheduled runs retain the repository policy", () => {
  const workflow = parseYaml(
    readFileSync(join(import.meta.dirname, "../../.github/workflows/renovate.yml"), "utf8"),
  ) as {
    on: { workflow_dispatch: unknown; schedule: Array<{ cron: string }> };
    jobs: { propose: { steps: Array<{ name: string; env?: Record<string, string> }> } };
  };
  const config = JSON.parse(
    readFileSync(join(import.meta.dirname, "../../renovate.json"), "utf8"),
  ) as {
    schedule: string[];
    minimumReleaseAge: string;
    draftPR: boolean;
    automerge: boolean;
    packageRules: Array<{
      description?: string;
      matchPackageNames?: string[];
      enabled?: boolean;
      allowedVersions?: string;
    }>;
  };
  const override = workflow.jobs.propose.steps.find((step) => step.name === "Run Renovate")?.env
    ?.RENOVATE_FORCE;
  expect(override).toBe(
    "${{ github.event_name == 'workflow_dispatch' && '{\"schedule\":[\"at any time\"]}' || '{}' }}",
  );
  const values = [...override!.matchAll(/'([^']*)'/gu)].map((match) => match[1]);
  expect(JSON.parse(values[1])).toEqual({ schedule: ["at any time"] });
  expect(JSON.parse(values[2])).toEqual({});
  expect(workflow.on).toHaveProperty("workflow_dispatch");
  expect(workflow.on.schedule).toEqual([{ cron: "0 6 * * 1" }]);
  expect(config).toMatchObject({
    schedule: ["* * * * 1"],
    minimumReleaseAge: "5 days",
    draftPR: true,
    automerge: false,
  });
  expect(
    config.packageRules.find((rule) => rule.matchPackageNames?.includes("automatica11y")),
  ).toMatchObject({ enabled: false });
  expect(
    config.packageRules.find((rule) => rule.matchPackageNames?.includes("typescript")),
  ).toMatchObject({ minimumReleaseAge: "0 days" });
});

test("budgets integration time for the full accessibility refresh and release gates", () => {
  const workflow = parseYaml(
    readFileSync(
      join(import.meta.dirname, "../../.github/workflows/maintenance-validation.yml"),
      "utf8",
    ),
  ) as {
    jobs: {
      validate: {
        "timeout-minutes": string;
        steps: Array<{ name: string; "timeout-minutes"?: string }>;
      };
    };
  };
  const validation = workflow.jobs.validate;
  const step = validation.steps.find(
    (candidate) => candidate.name === "Validate immutable maintenance stage",
  );
  expect(validation["timeout-minutes"]).toBe("${{ inputs.stage == 'integrate' && 210 || 90 }}");
  expect(step?.["timeout-minutes"]).toBe("${{ inputs.stage == 'integrate' && 190 || 70 }}");
});

test("keeps passing updates and records one failure per excluded coupled candidate", async () => {
  const result = await partitionMaintenance(
    [upgrade("passing"), upgrade("react"), upgrade("react-dom")],
    async (candidates) => {
      if (candidates.some((candidate) => candidate.depName === "react"))
        throw new Error("SSR assertion failed");
    },
  );
  expect(result.accepted.map((candidate) => candidate.depName)).toEqual(["passing"]);
  expect(result.failures.map((failure) => failure.package)).toEqual(["react", "react-dom"]);
  expect(result.failures.every((failure) => failure.upgrades.length === 2)).toBe(true);
});

test("validates combined updates and excludes interaction failures", async () => {
  const calls: string[][] = [];
  const result = await partitionMaintenance([upgrade("a"), upgrade("b")], async (candidates) => {
    calls.push(candidates.map((candidate) => candidate.depName));
    if (candidates.length > 1) throw new Error("Combined build fails");
  });
  expect(calls).toEqual([["a"], ["a", "b"]]);
  expect(result.accepted).toEqual([upgrade("a")]);
  expect(result.failures[0].package).toBe("b");
});

test("aborts infrastructure failures instead of rejecting every dependency", async () => {
  const error = new Error("ENOSPC");
  error.name = "MaintenanceInfrastructureError";
  const validate = vi.fn().mockRejectedValue(error);
  await expect(partitionMaintenance([upgrade("a"), upgrade("b")], validate)).rejects.toThrow(
    "ENOSPC",
  );
  expect(validate).toHaveBeenCalledTimes(1);
});

test("batch integration validates passing sets once and bisects interaction failures atomically", async () => {
  const validate = vi.fn().mockResolvedValue(undefined);
  expect(
    (await partitionMaintenance([upgrade("a"), upgrade("b")], validate, true)).accepted,
  ).toHaveLength(2);
  expect(validate).toHaveBeenCalledTimes(1);
  const calls: string[][] = [];
  const result = await partitionMaintenance(
    [upgrade("a"), upgrade("react"), upgrade("react-dom")],
    async (candidates) => {
      calls.push(candidates.map((candidate) => candidate.depName));
      if (candidates.length > 1) throw new Error("AssertionError: interaction");
    },
    true,
  );
  expect(calls).toEqual([["a", "react", "react-dom"], ["a"], ["a", "react", "react-dom"]]);
  expect(result.accepted.map((candidate) => candidate.depName)).toEqual(["a"]);
  expect(result.failures.map((failure) => failure.package)).toEqual(["react", "react-dom"]);
});

test("empty and all-failed batches never invent passing evidence; retries have stable IDs", async () => {
  expect(await partitionMaintenance([], async () => {})).toEqual({ accepted: [], failures: [] });
  const validate = async () => {
    throw new Error("Network failure");
  };
  const first = await partitionMaintenance([upgrade("a")], validate);
  expect(first.accepted).toEqual([]);
  expect((await partitionMaintenance([upgrade("a")], validate)).failures).toEqual(first.failures);
});

test("preparation reports already-present base entries without applying or accepting them", async () => {
  const proposal = {
    ...upgrade("react"),
    currentValue: "^18.0.0",
    newValue: "^19.0.0",
  };
  const setup = fixture([proposal]);
  const result = await prepareMaintenance("a".repeat(40), "b".repeat(40), {
    mode: "candidate",
    candidates: [proposal],
  });
  expect(result.accepted).toEqual([]);
  expect(result.unchanged).toEqual([proposal]);
  expect(result.failures).toEqual([]);
  expect(Object.keys(result.files).some((file) => file.startsWith(".changeset/"))).toBe(false);
  expect(
    setup.commands.some((command) => command.args[0] === "scripts/check-compatibility.ts"),
  ).toBe(false);
});

function fixture(
  proposals: MaintenanceUpgrade[] = [],
  adapterFailures: Record<string, string> = {},
  readyGeneratedFiles: Record<string, string> = {},
) {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-weekly-test-"));
  temporary.push(directory);
  const files: Record<string, string> = {
    "pnpm-workspace.yaml":
      "packages:\n  - renderers/*\ncatalog:\n  other: ^1.0.0\n  react: ^19.0.0\n",
    "renderers/react/package.json": JSON.stringify({
      name: "@pantoken/react",
      version: "1.0.0",
      scripts: { "check:compatibility": "node scripts/check-compatibility.ts" },
      dependencies: { react: "^19.0.0" },
      peerDependencies: { react: "^18 || ^19" },
    }),
    "renderers/react/dist/index.mjs": "react",
    "formats/tokens/deprecations.json": JSON.stringify({ version: 1, entries: [] }),
    "formats/tokens/known-syntax-issues.json": "[]",
    "formats/tokens/generated/meta.json": JSON.stringify({
      designTokens: { ref: "v2.1.0" },
      uiIcons: { resolved: "11.7.10" },
      lucide: { resolved: "1.57.0" },
    }),
    "formats/tokens/generated/raw.json": JSON.stringify({
      rebrand: { component: { Card: {} } },
      canvas: { component: { Card: {} } },
    }),
    "tools/upstream-diff/baseline/manifest.json": "{}",
    "scripts/release/target-compatibility.json": JSON.stringify({
      "@pantoken/react": {
        target: "React",
        status: "verified",
        minimum: "18.0.0",
        testedThrough: "19.0.0",
        testedVersions: ["18.0.0", "19.0.0"],
        testCommand: "vp run @pantoken/react#check:compatibility",
      },
    }),
    "compatibility.json": "{}",
    "docs/compatibility.md": "Compatibility\n",
    "l10n/docs.api.pot": "source catalog\n",
    ".renovate/verified-targets.json": "{}\n",
    ".renovate/weekly-upgrades.json": "[]\n",
    "docs/public/accessibility/results.json": "{}\n",
    ...Object.fromEntries(
      ["rebrand", "canvas", "canvasHighContrast"].map((theme) => [
        `formats/tokens/generated/${theme}.json`,
        "[]",
      ]),
    ),
  };
  for (const [file, content] of Object.entries(files)) {
    mkdirSync(dirname(join(directory, file)), { recursive: true });
    writeFileSync(join(directory, file), content);
  }
  const trees: string[] = [];
  const commands: Array<{
    executable: string;
    args: string[];
    cwd: string;
    env: NodeJS.ProcessEnv;
    timeout?: number;
  }> = [];
  vi.mocked(targetReleaseHistory).mockResolvedValue([
    { version: "19.0.0", publishedAt: "2026-01-01" },
    { version: "20.0.0", publishedAt: "2026-01-01" },
  ]);
  vi.mocked(spawnSync).mockImplementation(((
    executable: string,
    args: string[],
    options: { cwd: string; env: NodeJS.ProcessEnv; timeout?: number },
  ) => {
    commands.push({ executable, args, ...options });
    if (args[0] === "scripts/check-compatibility.ts" && adapterFailures[args[1]]) {
      return {
        status: 1,
        stdout: "",
        stderr: adapterFailures[args[1]],
        pid: 0,
        output: [],
        signal: null,
      };
    }
    if (executable === "vp" && args[0] === "run" && args[1] === "ready")
      for (const [file, content] of Object.entries(readyGeneratedFiles))
        writeFileSync(join(options.cwd, file), content);
    let stdout = "";
    if (executable === "git" && args[0] === "show") {
      const file = args[1].slice(args[1].indexOf(":") + 1);
      stdout = file === ".renovate/weekly-upgrades.json" ? JSON.stringify(proposals) : files[file];
    } else if (executable === "git" && args[0] === "worktree") {
      if (args[1] === "add") {
        cpSync(directory, args[3], { recursive: true });
        trees.push(args[3]);
      } else rmSync(args[3], { recursive: true, force: true });
    } else if (executable === "git" && args[0] === "diff") {
      if (!args.includes("--name-only")) throw new Error("Unexpected git diff");
      if (!trees.includes(options.cwd))
        stdout = [...new Set(proposals.map((proposal) => proposal.packageFile))].join("\n");
      else
        stdout = Object.entries(files)
          .filter(
            ([file, value]) =>
              !file.includes("/generated/") &&
              existsSync(join(options.cwd, file)) &&
              readFileSync(join(options.cwd, file), "utf8") !== value,
          )
          .map(([file]) => file)
          .join("\n");
    } else if (executable === "git" && args[0] === "ls-files") {
      const changesets = join(options.cwd, ".changeset");
      stdout = existsSync(changesets)
        ? readdirSync(changesets)
            .map((file) => relative(options.cwd, join(changesets, file)))
            .join("\n")
        : "";
    }
    return { status: 0, stdout: stdout ?? "", stderr: "", pid: 0, output: [], signal: null };
  }) as unknown as typeof spawnSync);
  return { directory, trees, commands };
}

test("serializes builds and generates the docs theme curve before maintenance checks", async () => {
  const state = fixture([{ ...upgrade("react"), currentValue: "^19.0.0", newValue: "^20.0.0" }]);
  await prepareMaintenance("a".repeat(40), "b".repeat(40));
  const builds = state.commands.filter(
    (command) => command.executable === "vp" && command.args.includes("build"),
  );
  expect(builds.length).toBeGreaterThanOrEqual(3);
  for (const build of builds)
    expect(build.args).toEqual(["run", "-r", "--concurrency-limit", "1", "build"]);
  const checks = state.commands.filter(
    (command) =>
      command.executable === "vp" &&
      (command.args[0] === "check" || (command.args[0] === "run" && command.args[1] === "ready")),
  );
  expect(checks.length).toBeGreaterThanOrEqual(2);
  for (const check of checks) {
    const index = state.commands.indexOf(check);
    if (check.args[0] === "run" && check.args[1] === "ready")
      expect(state.commands[index - 1]).toMatchObject({
        executable: "vp",
        args: ["run", "@pantoken/docs#docs:api:en"],
        cwd: check.cwd,
      });
    expect(
      state.commands
        .slice(0, index)
        .some(
          (command) =>
            command.executable === process.execPath &&
            JSON.stringify(command.args) === JSON.stringify(["docs/scripts/site-themes.ts"]) &&
            command.cwd === check.cwd,
        ),
    ).toBe(true);
  }
});

test("omits the generated English API catalog from the maintenance handoff", async () => {
  const state = fixture([], {}, { "l10n/docs.api.pot": "regenerated catalog\n" });
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.files).not.toHaveProperty("l10n/docs.api.pot");
  expect(
    state.commands.some(
      (command) => command.executable === "vp" && command.args.join(" ") === "run ready",
    ),
  ).toBe(true);
});

test("prepares metadata and accessibility evidence before the final gates", async () => {
  const state = fixture([], {}, { "docs/public/accessibility/results.json": '{"records":{}}\n' });
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(JSON.parse(result.files[".renovate/verified-targets.json"]!)).toEqual(result.evidence);
  expect(result.files["docs/public/accessibility/results.json"]).toBe('{"records":{}}\n');
  const audit = state.commands.findIndex(
    (command) => command.args[1] === "@pantoken/docs#docs:accessibility",
  );
  const ready = state.commands.findIndex((command) => command.args[1] === "ready");
  expect(audit).toBeGreaterThan(-1);
  expect(audit).toBeLessThan(ready);
  expect(state.commands[audit].timeout).toBe(130 * 60 * 1000);
  expect(
    state.commands
      .slice(0, audit)
      .some(
        (command) =>
          command.args[0] === "fmt" && command.args.includes(".renovate/verified-targets.json"),
      ),
  ).toBe(true);
});

test("reports token family additions and removals from the built baseline", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
  fixture(
    [],
    {},
    {
      "formats/tokens/generated/meta.json": JSON.stringify({
        designTokens: { ref: "v3.0.0" },
        uiIcons: { resolved: "11.7.10" },
        lucide: { resolved: "1.57.0" },
      }),
      "formats/tokens/generated/raw.json": JSON.stringify({
        rebrand: { component: { Stepper: {} } },
        canvas: { component: { Stepper: {} } },
      }),
    },
  );
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.componentReviews).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ kind: "removed-family", component: "card" }),
      expect.objectContaining({ kind: "new-component", component: "stepper" }),
    ]),
  );
});

test("bisects generated API locale drift and reports it as a release-gate block", async () => {
  const candidates = [
    { ...upgrade("react"), currentValue: "^19.0.0", newValue: "^20.0.0" },
    { ...upgrade("other"), currentValue: "^1.0.0", newValue: "^2.0.0" },
  ];
  const state = fixture(candidates);
  const spawn = vi.mocked(spawnSync).getMockImplementation()!;
  vi.mocked(spawnSync).mockImplementation((...args) => {
    const result = spawn(...args);
    const [executable, commandArgs, options] = args;
    if (
      executable === "vp" &&
      commandArgs?.join(" ") === "run @pantoken/docs#docs:check:drift" &&
      readFileSync(join((options as { cwd: string }).cwd, "pnpm-workspace.yaml"), "utf8").includes(
        "react: ^20.0.0",
      )
    )
      return { ...result, status: 1, stderr: "Blocking translation drift" };
    return result;
  });

  const result = await prepareMaintenance("a".repeat(40), "b".repeat(40), {
    mode: "integration",
    candidates,
  });

  expect(result.accepted.map((candidate) => candidate.depName)).toEqual(["other"]);
  expect(result.failures).toMatchObject([
    {
      kind: "release-gate",
      package: "react",
      version: "^20.0.0",
      error: expect.stringContaining("Blocking translation drift"),
    },
  ]);
  const driftCheck = state.commands.findIndex((command) =>
    command.args.includes("@pantoken/docs#docs:check:drift"),
  );
  expect(driftCheck).toBeGreaterThan(-1);
  expect(state.commands[driftCheck - 1]).toMatchObject({
    args: ["run", "@pantoken/docs#docs:api:en"],
    cwd: state.commands[driftCheck].cwd,
  });
  expect(state.commands.some((command) => command.args.join(" ") === "run check:publish")).toBe(
    true,
  );
});

test.each([0, 1, 2])(
  "preparation logs identify the phase and all %i proposed updates",
  async (count) => {
    const proposals = [
      { ...upgrade("react"), currentValue: "^19.0.0", newValue: "^20.0.0" },
      {
        ...upgrade("react"),
        packageFile: "renderers/react/package.json",
        currentValue: "^19.0.0",
        newValue: "^20.0.0",
      },
    ].slice(0, count);
    fixture(proposals);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await prepareMaintenance("a".repeat(40), "b".repeat(40), {
      mode: "candidate",
      candidates: proposals,
    });
    const phase = count ? "candidate validation" : "baseline validation";
    const message = log.mock.calls
      .map(([value]) => String(value))
      .find((value) => value.startsWith(`Preparing ${phase}:`));
    expect(message).toContain(`${count} dependency update${count === 1 ? ";" : "s;"}`);
    for (const proposal of proposals)
      expect(message).toContain(`react: ^19.0.0 -> ^20.0.0 (${proposal.packageFile})`);
    if (!count) expect(message).toContain("no dependency changes");
    expect(log.mock.calls.some(([value]) => String(value).includes('"event":"preparation"'))).toBe(
      true,
    );
  },
);

test("preparation logs distinguish final integration from candidate validation", async () => {
  fixture();
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  const base = "a".repeat(40);
  await prepareMaintenance(base, base);
  expect(log).toHaveBeenCalledWith(
    "Preparing final integration: 0 dependency updates; no dependency changes",
  );
});

test("hashes the opened file even when its pathname is replaced, and closes its descriptor", async () => {
  fixture();
  const fs = await vi.importActual<typeof import("node:fs")>("node:fs");
  let descriptor: number | undefined;
  vi.mocked(openSync).mockImplementation((path, flags, mode) => {
    const fd = fs.openSync(path, flags, mode);
    if (descriptor === undefined && String(path).endsWith("/dist/index.mjs")) {
      descriptor = fd;
      rmSync(path);
      writeFileSync(path, "replacement");
    }
    return fd;
  });
  const base = "a".repeat(40);
  await prepareMaintenance(base, base);
  const read = vi.mocked(readFileSync).mock.calls.findIndex(([file]) => file === descriptor);
  expect(read).toBeGreaterThanOrEqual(0);
  expect(vi.mocked(readFileSync).mock.results[read].value.toString()).toBe("react");
  expect(closeSync).toHaveBeenCalledWith(descriptor);
  expect(() => fstatSync(descriptor!)).toThrow(/EBADF/u);
});

test.each(["dist", "dist/index.mjs"])("rejects output symlinks at %s", async (path) => {
  const state = fixture();
  const destination = join(state.directory, "renderers/react", path);
  rmSync(destination, { recursive: true });
  symlinkSync(
    path === "dist" ? state.directory : join(state.directory, "package.json"),
    destination,
  );
  const base = "a".repeat(40);
  await expect(prepareMaintenance(base, base)).rejects.toThrow(/ELOOP/u);
  expect(state.trees.every((tree) => !existsSync(tree))).toBe(true);
});

test("allows absent dist output without hiding other filesystem errors", async () => {
  const state = fixture();
  rmSync(join(state.directory, "renderers/react/dist"), { recursive: true });
  const base = "a".repeat(40);
  await expect(prepareMaintenance(base, base)).resolves.toHaveProperty("base", base);
  vi.mocked(openSync).mockImplementation(() => {
    throw Object.assign(new Error("access denied"), { code: "EACCES" });
  });
  await expect(prepareMaintenance(base, base)).rejects.toThrow("access denied");
});

test("rejects changed-file symlinks instead of reading their target", async () => {
  fixture();
  const spawn = vi.mocked(spawnSync).getMockImplementation()!;
  vi.mocked(spawnSync).mockImplementation((...args) => {
    const result = spawn(...args);
    if (args[1]?.[0] === "ls-files") {
      const options = args[2] as { cwd: string };
      const path = join(options.cwd, "compatibility.json");
      rmSync(path);
      symlinkSync("pnpm-workspace.yaml", path);
      return { ...result, stdout: "compatibility.json" };
    }
    return result;
  });
  const base = "a".repeat(40);
  await expect(prepareMaintenance(base, base)).rejects.toThrow(/ELOOP/u);
});

test("collects from the opened descriptor and records deleted files as null", async () => {
  fixture();
  const fs = await vi.importActual<typeof import("node:fs")>("node:fs");
  let descriptor: number | undefined;
  let ready = false;
  vi.mocked(openSync).mockImplementation((path, flags, mode) => {
    const fd = fs.openSync(path, flags, mode);
    if (ready && descriptor === undefined && String(path).endsWith("/compatibility.json")) {
      descriptor = fd;
      rmSync(path);
      writeFileSync(path, "replacement");
    }
    return fd;
  });
  const spawn = vi.mocked(spawnSync).getMockImplementation()!;
  vi.mocked(spawnSync).mockImplementation((...args) => {
    const result = spawn(...args);
    if (args[1]?.[0] === "run" && args[1][1] === "ready") ready = true;
    return args[1]?.[0] === "ls-files"
      ? { ...result, stdout: "compatibility.json\n.changeset/deleted.md" }
      : result;
  });
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.files["compatibility.json"]).toBe("{}");
  expect(result.files[".changeset/deleted.md"]).toBeNull();
  expect(closeSync).toHaveBeenCalledWith(descriptor);
  expect(() => fstatSync(descriptor!)).toThrow(/EBADF/u);
});

test("prepares downstream-only support, breaking Changesets, and removes every owned worktree", async () => {
  const state = fixture();
  vi.stubEnv("RELEASE_PAT", "must-not-reach-child");
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.evidence["@pantoken/react"]).toEqual(["19.0.0", "20.0.0"]);
  expect(result.files["scripts/release/target-compatibility.json"]).toContain(
    '"minimum": "19.0.0"',
  );
  expect(
    Object.values(result.files).some((value) => value?.includes('"@pantoken/react": major')),
  ).toBe(true);
  expect(state.commands.every((command) => command.env.RELEASE_PAT === undefined)).toBe(true);
  expect(state.commands.some((command) => command.args.join(" ") === "run ready")).toBe(true);
  expect(state.trees.every((tree) => !existsSync(tree))).toBe(true);
});

test("applies explicit dependency proposals and revalidates the final combined tree", async () => {
  fixture([
    {
      ...upgrade("react"),
      packageFile: "renderers/react/package.json",
      currentValue: "^19.0.0",
      newValue: "^20.0.0",
    },
  ]);
  const result = await prepareMaintenance("a".repeat(40), "b".repeat(40));
  expect(result.accepted).toHaveLength(1);
  expect(JSON.parse(result.files["renderers/react/package.json"]!).dependencies.react).toBe(
    "^20.0.0",
  );
  expect(result.failures).toEqual([]);
});

test("rejects mutable refs before making worktrees or spawning candidate commands", async () => {
  await expect(prepareMaintenance("main", "renovate/proposal")).rejects.toThrow("immutable");
  expect(spawnSync).not.toHaveBeenCalled();
});

test("candidate mode skips release discovery and final gates while persisting progress", async () => {
  const candidate = { ...upgrade("react"), currentValue: "^19.0.0", newValue: "^20.0.0" };
  const state = fixture([candidate]);
  const file = join(state.directory, "progress.jsonl");
  vi.stubEnv("MAINTENANCE_PROGRESS_FILE", file);
  const result = await prepareMaintenance("a".repeat(40), "b".repeat(40), {
    mode: "candidate",
    candidates: [candidate],
  });
  expect(result.accepted).toEqual([candidate]);
  expect(targetReleaseHistory).not.toHaveBeenCalled();
  expect(state.commands.some((command) => command.args.includes("ready"))).toBe(false);
  expect(readFileSync(file, "utf8")).toContain('"state":"passed"');
  expect(state.commands.every((command) => !command.env.MAINTENANCE_PROGRESS_FILE)).toBe(true);
});

test("rejects candidates absent from the immutable proposal", async () => {
  fixture();
  await expect(
    prepareMaintenance("a".repeat(40), "b".repeat(40), {
      mode: "candidate",
      candidates: [upgrade("unproposed")],
    }),
  ).rejects.toThrow("Unproposed");
});

test("captures raw metadata without candidate dependencies and rejects malformed input", () => {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-capture-test-"));
  temporary.push(directory);
  const input = join(directory, "input.json");
  const output = join(directory, "nested", "upgrades.json");
  writeFileSync(input, JSON.stringify([upgrade("react")]));
  captureMaintenance(input, output);
  expect(JSON.parse(readFileSync(output, "utf8"))).toEqual([upgrade("react")]);
  expect(() => captureMaintenance("", output)).toThrow("provide proposal metadata");
  writeFileSync(input, "{}");
  expect(() => captureMaintenance(input, output)).toThrow("array");
});

test("retires an assertion-failing previous major without trying backward compatibility fixes", async () => {
  fixture([], { "19.0.0": "AssertionError: old-major rendering failed" });
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.evidence["@pantoken/react"]).toEqual(["20.0.0"]);
  expect(result.files["scripts/release/target-compatibility.json"]).toContain(
    '"minimum": "20.0.0"',
  );
});

test("excludes a failing new target but still retires aged-out majors", async () => {
  fixture([], { "20.0.0": "AssertionError: current-major integration failed" });
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.evidence["@pantoken/react"]).toBeUndefined();
  expect(result.failures[0]).toMatchObject({ package: "@pantoken/react", version: "20.0.0" });
  expect(
    JSON.parse(result.files["scripts/release/target-compatibility.json"]!)["@pantoken/react"]
      .minimum,
  ).toBe("19.0.0");
  expect(
    JSON.parse(result.files["renderers/react/package.json"]!).peerDependencies.react,
  ).not.toContain("18");
});

test("records release-feed outages without changing recorded support", async () => {
  fixture();
  vi.mocked(targetReleaseHistory).mockRejectedValue(new Error("HTTP 503"));
  const base = "a".repeat(40);
  const result = await prepareMaintenance(base, base);
  expect(result.failures[0]).toMatchObject({
    kind: "infrastructure",
    version: "discovery",
    error: "HTTP 503",
  });
  expect(result.evidence).toEqual({});
});

test("records release-age holds as deferrals without changing verified support", async () => {
  fixture();
  vi.mocked(targetReleaseHistory).mockResolvedValue([
    { version: "20.0.0", publishedAt: new Date().toISOString() },
  ]);
  const result = await prepareMaintenance("a".repeat(40), "a".repeat(40));
  expect(result.failures[0]).toMatchObject({ kind: "deferred", version: "discovery" });
  expect(result.evidence).toEqual({});
  expect(result.files["scripts/release/target-compatibility.json"]).toContain('"18.0.0"');
});

test("treats an explicit unsupported prior major as incompatibility evidence", async () => {
  fixture([], { "19.0.0": "Invalid PostCSS 8 release: 19.0.0" });
  const result = await prepareMaintenance("a".repeat(40), "a".repeat(40), {
    mode: "integration",
    candidates: [],
  });
  const support = JSON.parse(result.files["scripts/release/target-compatibility.json"]!)[
    "@pantoken/react"
  ];
  expect(support).toMatchObject({ minimum: "20.0.0", testedThrough: "20.0.0" });
  expect(support.testedVersions).toEqual(["20.0.0"]);
  expect(result.failures).toEqual([]);
});

test.each([
  "Unable to find image 'example:20.0.0' locally\ndocker: Error response from daemon: failed to resolve reference",
  "Error establishing a database connection: database server at `db` could not be established",
  "WordPress test database did not become healthy",
])("records compatibility infrastructure outages and preserves support: %s", async (message) => {
  fixture([], { "20.0.0": message });
  const result = await prepareMaintenance("a".repeat(40), "a".repeat(40), {
    mode: "integration",
    candidates: [],
  });
  const support = JSON.parse(result.files["scripts/release/target-compatibility.json"]!)[
    "@pantoken/react"
  ];
  expect(support).toMatchObject({ minimum: "18.0.0", testedThrough: "19.0.0" });
  expect(result.failures).toMatchObject([
    {
      kind: "infrastructure",
      package: "@pantoken/react",
      version: "20.0.0",
      error: expect.stringContaining(message),
    },
  ]);
});

test("CLI validates preparation arguments and writes the immutable result handoff", async () => {
  fixture();
  await expect(runWeeklyMaintenance(["unknown"])).rejects.toThrow("Usage");
  await expect(runWeeklyMaintenance(["prepare"])).rejects.toThrow("Usage");
  const directory = mkdtempSync(join(tmpdir(), "pantoken-handoff-test-"));
  temporary.push(directory);
  const output = join(directory, "result.json");
  const base = "a".repeat(40);
  await runWeeklyMaintenance(["prepare", base, base, output]);
  expect(JSON.parse(readFileSync(output, "utf8"))).toMatchObject({ base, proposal: base });
});
