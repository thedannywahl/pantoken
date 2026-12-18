import { afterEach, expect, test, vi } from "vite-plus/test";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { componentReviews } from "./component-reviews.ts";
import {
  publishMaintenance,
  validateMaintenanceManifest,
  validateMaintenanceResult,
} from "./maintenance-publication.ts";

vi.mock("yaml", () => {
  throw new Error("Credentialed maintenance publication must not load workspace dependencies");
});

const temporary: string[] = [];
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  for (const directory of temporary.splice(0)) rmSync(directory, { recursive: true, force: true });
});

const base = "a".repeat(40);
const proposal = "b".repeat(40);
const passingBranch = `maintenance/weekly-passing-${proposal}`;
const artifact = () => ({
  base,
  proposal,
  upgrades: [],
  accepted: [],
  failures: [],
  files: {
    "compatibility.json": "{}\n",
    ".renovate/verified-targets.json": '{"@pantoken/react":["19.0.0"]}\n',
    ".renovate/weekly-upgrades.json": "[]\n",
  },
  evidence: { "@pantoken/react": ["19.0.0"] },
});

test("accepts a bounded prepared handoff only for its immutable base and proposal", () => {
  expect(validateMaintenanceResult(artifact(), base, proposal)).toEqual(artifact());
  expect(() => validateMaintenanceResult(artifact(), "c".repeat(40), proposal)).toThrow(
    "Stale maintenance base",
  );
  expect(() => validateMaintenanceResult(artifact(), base, base)).toThrow(
    "Stale Renovate proposal",
  );
});

test("accepts a removed-family review in the validated handoff", () => {
  const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
  const reviews = componentReviews(empty, empty, {
    core: ["card"],
    custom: [],
    upstream: ["card"],
    previousFamilies: ["card"],
    families: [],
  });
  expect(reviews[0]).toMatchObject({ kind: "removed-family", component: "card" });
  expect(() =>
    validateMaintenanceResult({ ...artifact(), componentReviews: reviews }, base, proposal),
  ).not.toThrow();
});

test("validates optional fields on token review references", () => {
  const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
  const review = componentReviews(empty, empty, {
    core: ["card"],
    custom: [],
    upstream: ["card"],
    previousFamilies: ["card"],
    families: [],
  })[0]!;
  const references = [
    { token: "--instui-color-text-primary", theme: "rebrand" },
    {
      token: "--instui-color-text-primary",
      theme: "canvas",
      before: "old",
      after: "new",
      automatic: true,
    },
  ];

  expect(() =>
    validateMaintenanceResult(
      { ...artifact(), componentReviews: [{ ...review, references }] },
      base,
      proposal,
    ),
  ).not.toThrow();
  expect(() =>
    validateMaintenanceResult(
      {
        ...artifact(),
        componentReviews: [{ ...review, references: [{ ...references[1]!, theme: 2 }] }],
      },
      base,
      proposal,
    ),
  ).toThrow();
});

test("accepts only the TruncateText utility as a utility review destination", () => {
  const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
  const reviews = componentReviews(empty, empty, {
    core: [],
    custom: [],
    utilities: ["truncate"],
    upstream: ["truncate-text"],
    previousFamilies: [],
    families: ["truncate-text"],
  });

  expect(reviews[0]).toMatchObject({
    kind: "component-tokens",
    destination: "formats/components/src/utilities/truncate",
  });
  expect(() =>
    validateMaintenanceResult({ ...artifact(), componentReviews: reviews }, base, proposal),
  ).not.toThrow();
  for (const change of [
    { component: "other" },
    { kind: "new-component" },
    { destination: "formats/components/src/utilities/other" },
    { destination: "formats/components/src/utilities/../truncate" },
  ]) {
    expect(() =>
      validateMaintenanceResult(
        { ...artifact(), componentReviews: [{ ...reviews[0], ...change }] },
        base,
        proposal,
      ),
    ).toThrow();
  }
});

test("accepts only Icon review kinds at the icon utility destination", () => {
  const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
  const [review] = componentReviews(empty, empty, {
    core: [],
    custom: [],
    utilities: ["icon"],
    upstream: [],
    previousFamilies: [],
    families: ["icon"],
  });
  expect(review).toMatchObject({
    kind: "component-tokens",
    destination: "formats/components/src/utilities/icon",
  });
  for (const kind of ["component-tokens", "reference-change", "removed-family"]) {
    expect(() =>
      validateMaintenanceResult(
        { ...artifact(), componentReviews: [{ ...review, kind }] },
        base,
        proposal,
      ),
    ).not.toThrow();
  }
  for (const change of [
    { component: "other" },
    { kind: "new-component" },
    { kind: "promote-component" },
    { destination: "formats/components/src/utilities/other" },
    { destination: "formats/components/src/utilities/../icon" },
  ]) {
    expect(() =>
      validateMaintenanceResult(
        { ...artifact(), componentReviews: [{ ...review, ...change }] },
        base,
        proposal,
      ),
    ).toThrow();
  }
});

test.each(["shared-tokens", "mobile-shared-tokens"])(
  "limits %s review destinations to the token pipeline",
  (family) => {
    const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
    const [review] = componentReviews(empty, empty, {
      core: [],
      custom: [],
      upstream: [],
      previousFamilies: [],
      families: [family],
    });
    expect(review).toMatchObject({
      kind: "component-tokens",
      destination: "packages/core/src/build.ts",
    });
    for (const kind of ["component-tokens", "reference-change", "removed-family"]) {
      expect(() =>
        validateMaintenanceResult(
          { ...artifact(), componentReviews: [{ ...review, kind }] },
          base,
          proposal,
        ),
      ).not.toThrow();
    }
    for (const change of [
      { component: "other" },
      { kind: "new-component" },
      { kind: "promote-component" },
      { destination: "packages/core/src/other.ts" },
      { destination: "packages/core/src/../src/build.ts" },
    ]) {
      expect(() =>
        validateMaintenanceResult(
          { ...artifact(), componentReviews: [{ ...review, ...change }] },
          base,
          proposal,
        ),
      ).toThrow();
    }
  },
);

test("reports unchanged base entries separately and rejects overlapping outcomes", async () => {
  const unchanged = {
    depName: "react",
    manager: "npm",
    packageFile: "package.json",
    newValue: "^20.0.0",
  };
  const result = { ...artifact(), upgrades: [unchanged], unchanged: [unchanged] };
  const fixture = githubFixture(result);
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  const body = fixture.calls.find(
    (call) => call.endpoint.endsWith("/pulls/17") && call.method === "PATCH",
  )?.body.body;
  expect(body).toContain("Accepted dependency changes: 0");
  expect(body).toContain("Already present on base (unchanged): 1");
  expect(() =>
    validateMaintenanceResult({ ...result, accepted: [unchanged] }, base, proposal),
  ).toThrow("Unchanged entry");
  expect(() => validateMaintenanceResult({ ...result, unchanged: {} }, base, proposal)).toThrow();
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith(`/git/trees/${base}?recursive=1`)),
  ).toBe(false);
});

test("rejects unexpected executable changes, traversal, missing evidence, and file deletion", () => {
  for (const files of [
    { "scripts/release/publish-npm.ts": "bad" },
    { "../package.json": "{}" },
    { "compatibility.json": null },
    { ".github/workflows/release.yml": "bad" },
  ])
    expect(() => validateMaintenanceResult({ ...artifact(), files }, base, proposal)).toThrow();
  expect(() =>
    validateMaintenanceResult({ ...artifact(), evidence: null }, base, proposal),
  ).toThrow();
  expect(() =>
    validateMaintenanceResult(
      {
        ...artifact(),
        accepted: [{ depName: "bad", newValue: "2", manager: "npm", packageFile: "package.json" }],
      },
      base,
      proposal,
    ),
  ).toThrow("Unproposed");
});

test("permits dependency manifest updates but rejects script/version/export tampering", () => {
  const before = JSON.stringify({
    name: "example",
    version: "1.0.0",
    scripts: { build: "safe" },
    dependencies: { react: "^19" },
  });
  expect(() => validateMaintenanceManifest(before, before.replace("^19", "^20"))).not.toThrow();
  expect(() => validateMaintenanceManifest(before, before.replace("safe", "unsafe"))).toThrow(
    "cannot change",
  );
  expect(() => validateMaintenanceManifest(before, before.replace("1.0.0", "9.0.0"))).toThrow(
    "cannot change",
  );
});

test("permits an existing pnpm devEngine version update without relaxing manifest controls", () => {
  const manifest = {
    name: "pantoken-root",
    version: "0.1.0",
    private: true,
    scripts: { build: "safe" },
    exports: { ".": "./index.js" },
    devEngines: {
      packageManager: { name: "pnpm", version: "11.23.0", onFail: "warn" },
    },
  };
  const before = JSON.stringify(manifest);
  const updated = structuredClone(manifest);
  updated.devEngines.packageManager.version = "12.16.1";
  expect(() => validateMaintenanceManifest(before, JSON.stringify(updated))).not.toThrow();
  for (const mutate of [
    (candidate: typeof manifest) => (candidate.devEngines.packageManager.name = "npm"),
    (candidate: typeof manifest) => (candidate.devEngines.packageManager.onFail = "ignore"),
    (candidate: typeof manifest) => (candidate.devEngines.packageManager.version = "not-a-version"),
    (candidate: typeof manifest) => (candidate.scripts.build = "unsafe"),
    (candidate: typeof manifest) => (candidate.exports["."] = "./unsafe.js"),
    (candidate: typeof manifest) => (candidate.version = "9.0.0"),
  ]) {
    const candidate = structuredClone(updated);
    mutate(candidate);
    expect(() => validateMaintenanceManifest(before, JSON.stringify(candidate))).toThrow(
      "cannot change",
    );
  }
  const withoutVersion = structuredClone(manifest);
  Reflect.deleteProperty(withoutVersion.devEngines.packageManager, "version");
  expect(() => validateMaintenanceManifest(before, JSON.stringify(withoutVersion))).toThrow();
  expect(() =>
    validateMaintenanceManifest(JSON.stringify(withoutVersion), JSON.stringify(updated)),
  ).toThrow();
});

function githubFixture(
  result: unknown = artifact(),
  options: {
    issues?: unknown[];
    actor?: string;
    main?: string;
    checks?: string[];
    draft?: boolean;
    proposalHead?: string;
    existingPassingPr?: boolean;
    existingPassingRef?: boolean;
    passingTree?: string;
    passingRefSha?: string;
    graphError?: boolean;
    runId?: string;
    runAttempt?: string;
    tree?: Array<{ path: string; type: string; sha: string; mode: string }>;
    truncated?: boolean;
  } = {},
) {
  const directory = mkdtempSync(join(tmpdir(), "pantoken-publication-test-"));
  temporary.push(directory);
  const file = join(directory, "result.json");
  writeFileSync(file, JSON.stringify(result));
  vi.stubEnv("GITHUB_REPOSITORY", "example/pantoken");
  vi.stubEnv("GH_TOKEN", "test-token");
  vi.stubEnv("GITHUB_RUN_ID", options.runId ?? "100");
  vi.stubEnv("GITHUB_RUN_ATTEMPT", options.runAttempt ?? "1");
  const calls: Array<{
    endpoint: string;
    method: string;
    body: Record<string, unknown>;
    redirect?: RequestRedirect;
  }> = [];
  const fetcher = vi.fn(async (url: string, init: RequestInit) => {
    const endpoint = url.replace("https://api.github.com/", "");
    const method = init.method ?? "GET";
    const body = typeof init.body === "string" ? JSON.parse(init.body) : {};
    calls.push({ endpoint, method, body, redirect: init.redirect });
    let response: unknown = {};
    if (endpoint === "user") response = { login: "maintainer" };
    else if (endpoint === "repos/example/pantoken") response = { default_branch: "main" };
    else if (endpoint.includes("/issues?")) response = options.issues ?? [];
    else if (endpoint.endsWith("/git/ref/heads/main"))
      response = { object: { sha: options.main ?? base } };
    else if (
      endpoint.endsWith(`/git/ref/heads/${passingBranch}`) &&
      options.existingPassingRef === false
    )
      return { ok: false, status: 404, json: async () => ({}) };
    else if (endpoint.endsWith(`/git/ref/heads/${passingBranch}`))
      response = { object: { sha: options.passingRefSha ?? "c".repeat(40) } };
    else if (endpoint.includes("/pulls?"))
      response =
        options.existingPassingPr === false
          ? []
          : [
              {
                number: 17,
                node_id: "PR_17",
                user: { login: options.actor ?? "maintainer" },
                head: {
                  ref: passingBranch,
                  sha: options.proposalHead ?? proposal,
                  repo: { full_name: "example/pantoken" },
                },
                base: { ref: "main" },
                draft: options.draft ?? true,
              },
            ];
    else if (endpoint.endsWith("/pulls/17") || endpoint.endsWith("/pulls/42"))
      response = { head: { sha: options.proposalHead ?? proposal } };
    else if (
      method === "GET" &&
      (endpoint.endsWith(`/git/commits/${options.proposalHead ?? proposal}`) ||
        endpoint.endsWith(`/git/commits/${options.passingRefSha ?? "c".repeat(40)}`))
    )
      response = {
        tree: { sha: options.passingTree ?? "c".repeat(40) },
        parents: [{ sha: base }],
      };
    else if (endpoint.includes("/git/commits/") && method === "GET")
      response = { tree: { sha: "tree-base" } };
    else if (
      endpoint.endsWith("/git/blobs") ||
      endpoint.endsWith("/git/trees") ||
      endpoint.endsWith("/git/commits")
    )
      response = { sha: "c".repeat(40) };
    else if (endpoint.endsWith("/rules/branches/main"))
      response = [
        {
          type: "required_status_checks",
          parameters: {
            required_status_checks: (options.checks ?? ["ci-gate", "changeset-gate"]).map(
              (context) => ({ context }),
            ),
          },
        },
      ];
    else if (endpoint.endsWith("/pulls") && method === "POST")
      response = {
        number: 42,
        node_id: "PR_42",
        user: { login: "maintainer" },
        head: { ref: body.head, sha: "c".repeat(40), repo: { full_name: "example/pantoken" } },
        base: { ref: "main" },
        draft: body.draft,
      };
    else if (endpoint.endsWith("/issues") && method === "POST")
      response = { number: 42, title: body.title, body: body.body };
    else if (endpoint.includes("/git/trees/") && method === "GET")
      response = {
        truncated: options.truncated ?? false,
        tree: options.tree ?? [
          {
            path: "pnpm-workspace.yaml",
            type: "blob",
            sha: "d".repeat(40),
            mode: "100644",
          },
          { path: "pnpm-lock.yaml", type: "blob", sha: "e".repeat(40), mode: "100644" },
        ],
      };
    else if (endpoint.includes("/git/blobs/"))
      response = {
        encoding: "base64",
        content: Buffer.from('{"dependencies":{"react":"^20.0.0"}}').toString("base64"),
      };
    else if (endpoint === "graphql" && options.graphError)
      response = { errors: [{ message: "denied" }] };
    return { ok: true, status: 200, json: async () => response };
  });
  vi.stubGlobal("fetch", fetcher);
  return { file, calls, fetcher };
}

test("reuses only a content-identical passing PR and enables protected auto-merge", async () => {
  const fixture = githubFixture();
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(
    fixture.calls.some(
      (call) => call.endpoint.endsWith(`/git/commits/${proposal}`) && call.method === "GET",
    ),
  ).toBe(true);
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/git/refs") && call.method === "POST"),
  ).toBe(false);
  const mutations = fixture.calls
    .filter((call) => call.endpoint === "graphql")
    .map((call) => String(call.body.query));
  expect(mutations[0]).toContain("markPullRequestReadyForReview");
  expect(mutations[1]).toContain("enablePullRequestAutoMerge");
});

test("creates a proposal-specific passing branch instead of colliding with the Renovate proposal ref", async () => {
  const fixture = githubFixture(artifact(), {
    existingPassingPr: false,
    existingPassingRef: false,
  });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  const createdRef = fixture.calls.find(
    (call) => call.endpoint.endsWith("/git/refs") && call.method === "POST",
  );
  expect(createdRef?.body.ref).toBe(`refs/heads/${passingBranch}`);
  expect(
    fixture.calls.find((call) => call.endpoint.endsWith("/pulls") && call.method === "POST")?.body,
  ).toMatchObject({
    head: passingBranch,
    base: "main",
    draft: false,
  });
});

test("recovers an interrupted ref creation only when its immutable tree matches", async () => {
  const fixture = githubFixture(artifact(), { existingPassingPr: false, existingPassingRef: true });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/git/refs") && call.method === "POST"),
  ).toBe(false);
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/pulls") && call.method === "POST"),
  ).toBe(true);

  const stale = githubFixture(artifact(), {
    existingPassingPr: false,
    existingPassingRef: true,
    passingTree: "d".repeat(40),
  });
  await expect(publishMaintenance(["publish", stale.file, base, proposal])).rejects.toThrow(
    "Orphaned maintenance branch has different content",
  );
  expect(
    stale.calls.some((call) => call.method === "POST" && call.endpoint.endsWith("/pulls")),
  ).toBe(false);
});

test("rejects base/head races, unexpected PR actors, missing required checks, and GraphQL denial", async () => {
  for (const [options, message] of [
    [{ main: "d".repeat(40) }, "Main advanced"],
    [{ actor: "other" }, "another actor"],
    [{ proposalHead: "e".repeat(40), passingTree: "d".repeat(40) }, "tree changed"],
    [{ checks: [] }, "Protected CI"],
    [{ graphError: true }, "GraphQL operation failed"],
  ] as const) {
    const fixture = githubFixture(artifact(), options as Parameters<typeof githubFixture>[1]);
    await expect(publishMaintenance(["publish", fixture.file, base, proposal])).rejects.toThrow(
      message,
    );
  }
});

test("reconciles exact merged version evidence without calling user API with GITHUB_TOKEN", async () => {
  const fixture = githubFixture(
    { "@pantoken/react": ["19.0.0"] },
    {
      issues: [
        { number: 1, title: "Compatibility review: @pantoken/react / 19.0.0", body: "" },
        { number: 2, title: "Compatibility review: @pantoken/react / 18.0.0", body: "" },
      ],
    },
  );
  await publishMaintenance(["reconcile", fixture.file]);
  expect(fixture.calls.some((call) => call.endpoint === "user")).toBe(false);
  expect(
    fixture.calls.find((call) => call.endpoint.endsWith("/issues/1") && call.method === "PATCH")
      ?.body.state,
  ).toBe("closed");
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/issues/2") && call.method === "PATCH"),
  ).toBe(false);
});

test("records failures in individual issues and a separate draft without auto-merge", async () => {
  const result = {
    ...artifact(),
    files: {},
    failures: [
      {
        id: "f".repeat(20),
        package: "@pantoken/react",
        version: "20.0.0",
        error: "SSR failed",
        upgrades: [],
      },
    ],
  };
  const fixture = githubFixture(result);
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/issues") && call.method === "POST"),
  ).toBe(true);
  const pr = fixture.calls.find(
    (call) => call.endpoint.endsWith("/pulls") && call.method === "POST",
  );
  expect(pr?.body).toMatchObject({ head: "maintenance/failed-updates-run-100-1", draft: true });
  expect(String(pr?.body.body)).toContain("issues/42");
  expect(fixture.calls.some((call) => call.endpoint === "graphql")).toBe(false);
});

test("uses a distinct failed-updates branch for each workflow attempt", async () => {
  const result = {
    ...artifact(),
    files: {},
    failures: [
      {
        id: "f".repeat(20),
        package: "@pantoken/react",
        version: "20.0.0",
        error: "SSR failed",
        upgrades: [],
      },
    ],
  };
  const first = githubFixture(result, { runId: "200", runAttempt: "1" });
  await publishMaintenance(["publish", first.file, base, proposal]);
  const second = githubFixture(result, { runId: "200", runAttempt: "2" });
  await publishMaintenance(["publish", second.file, base, proposal]);
  const refs = [first, second].map(
    (fixture) =>
      fixture.calls.find((call) => call.endpoint.endsWith("/git/refs") && call.method === "POST")
        ?.body.ref,
  );
  expect(refs).toEqual([
    "refs/heads/maintenance/failed-updates-run-200-1",
    "refs/heads/maintenance/failed-updates-run-200-2",
  ]);
});

test.each([
  ["deferred", "Deferred verification"],
  ["infrastructure", "Infrastructure failure"],
  ["release-gate", "Release gate blocked"],
  ["compatibility", "Compatibility failure"],
] as const)("labels %s findings and deduplicates repeated issue links", async (kind, label) => {
  const failure = {
    id: "f".repeat(20),
    kind,
    package: "@pantoken/react",
    version: "20.0.0",
    error: "not verified",
    upgrades: [],
  };
  const fixture = githubFixture({ ...artifact(), files: {}, failures: [failure, failure] });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  const issues = fixture.calls.filter(
    (call) => call.endpoint.endsWith("/issues") && call.method === "POST",
  );
  expect(issues).toHaveLength(1);
  expect(issues[0].body.title).toBe(`${label}: @pantoken/react / 20.0.0`);
  const pr = fixture.calls.find(
    (call) => call.endpoint.endsWith("/pulls") && call.method === "POST",
  )!;
  expect(
    String(pr.body.body).match(/https:\/\/github.com\/example\/pantoken\/issues\/42/gu),
  ).toHaveLength(1);
});

test("resolves artifact paths through immutable repository trees and fetches only blob SHAs", async () => {
  const upgrade = {
    depName: "react",
    newValue: "^20.0.0",
    manager: "npm",
    packageFile: "pnpm-workspace.yaml",
  };
  const fixture = githubFixture({
    ...artifact(),
    files: {},
    upgrades: [upgrade],
    failures: [
      {
        id: "f".repeat(20),
        package: "react",
        version: "^20.0.0",
        error: "SSR failed",
        upgrades: [upgrade],
      },
    ],
  });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(fixture.calls.filter((call) => call.endpoint.includes("/git/trees/"))).toHaveLength(1);
  expect(fixture.calls.filter((call) => call.endpoint.includes("/git/blobs/"))).toEqual([
    expect.objectContaining({ endpoint: `repos/example/pantoken/git/blobs/${"d".repeat(40)}` }),
    expect.objectContaining({ endpoint: `repos/example/pantoken/git/blobs/${"e".repeat(40)}` }),
  ]);
  expect(fixture.calls.every((call) => call.redirect === "error")).toBe(true);
  expect(fixture.calls.some((call) => call.endpoint.includes("pnpm-workspace.yaml"))).toBe(false);
});

test("fails closed for missing files, symlinks, invalid blob SHAs, and truncated trees", async () => {
  for (const options of [
    { tree: [] },
    {
      tree: [{ path: "package.json", type: "blob", sha: "d".repeat(40), mode: "120000" }],
    },
    { tree: [{ path: "package.json", type: "blob", sha: "../other", mode: "100644" }] },
    { truncated: true },
  ]) {
    const fixture = githubFixture(
      { ...artifact(), files: { "package.json": '{"dependencies":{"react":"^20.0.0"}}' } },
      options,
    );
    await expect(publishMaintenance(["publish", fixture.file, base, proposal])).rejects.toThrow();
    expect(fixture.calls.some((call) => call.endpoint.includes("/git/blobs/"))).toBe(false);
    expect(fixture.calls.some((call) => call.method !== "GET")).toBe(false);
  }
});

test("compares dependency manifests with the base blob before writing a tree", async () => {
  const fixture = githubFixture(
    {
      ...artifact(),
      files: { ...artifact().files, "package.json": '{"dependencies":{"react":"^21.0.0"}}' },
    },
    { tree: [{ path: "package.json", type: "blob", sha: "d".repeat(40), mode: "100644" }] },
  );
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(fixture.calls).toContainEqual(
    expect.objectContaining({ endpoint: `repos/example/pantoken/git/trees/${base}?recursive=1` }),
  );
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/git/trees") && call.method === "POST"),
  ).toBe(true);
});

test.each([".renovate/verified-targets.json", ".renovate/weekly-upgrades.json"])(
  "rejects altered prepared metadata: %s",
  async (file) => {
    const fixture = githubFixture({
      ...artifact(),
      files: { ...artifact().files, [file]: "{}\n" },
    });
    await expect(publishMaintenance(["publish", fixture.file, base, proposal])).rejects.toThrow(
      "does not match accepted updates",
    );
    expect(
      fixture.calls.some((call) => call.endpoint.endsWith("/git/trees") && call.method === "POST"),
    ).toBe(false);
  },
);

test("rejects workflow content that differs from the proposal blob", async () => {
  const upgrade = {
    depName: "actions/checkout",
    newValue: "v7",
    manager: "github-actions",
    packageFile: ".github/workflows/ci.yml",
  };
  const fixture = githubFixture(
    {
      ...artifact(),
      upgrades: [upgrade],
      accepted: [upgrade],
      files: { [upgrade.packageFile]: "unexpected workflow content" },
    },
    { tree: [{ path: upgrade.packageFile, type: "blob", sha: "d".repeat(40), mode: "100644" }] },
  );
  await expect(publishMaintenance(["publish", fixture.file, base, proposal])).rejects.toThrow(
    "Workflow edits must exactly match",
  );
  expect(fixture.calls).toContainEqual(
    expect.objectContaining({
      endpoint: `repos/example/pantoken/git/trees/${proposal}?recursive=1`,
    }),
  );
  expect(fixture.calls.some((call) => call.method !== "GET")).toBe(false);
});

test("closes exact dependency failure versions after merge, including range-prefixed proposals", async () => {
  const fixture = githubFixture(
    { react: ["^20.0.0"] },
    {
      issues: [
        { number: 31, title: "Compatibility failure: react / ^20.0.0", body: "" },
        { number: 32, title: "Compatibility failure: react / ^20.0.1", body: "" },
      ],
    },
  );
  await publishMaintenance(["reconcile", fixture.file]);
  expect(
    fixture.calls.find((call) => call.endpoint.endsWith("/issues/31") && call.method === "PATCH")
      ?.body.state,
  ).toBe("closed");
  expect(
    fixture.calls.some((call) => call.endpoint.endsWith("/issues/32") && call.method === "PATCH"),
  ).toBe(false);
});

test("publishes component promotion issues and an independent scaffold draft without auto-merge", async () => {
  const empty = { rebrand: [], canvas: [], canvasHighContrast: [] };
  const reviews = componentReviews(empty, empty, {
    core: [],
    custom: ["card"],
    upstream: ["card"],
    families: ["card"],
  });

  const fixture = githubFixture({ ...artifact(), files: {}, componentReviews: reviews });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(
    fixture.calls.some(
      (call) =>
        call.endpoint.endsWith("/issues") &&
        String(call.body.title).includes("promote-component / card"),
    ),
  ).toBe(true);
  const pr = fixture.calls.find(
    (call) => call.endpoint.endsWith("/pulls") && call.method === "POST",
  );
  expect(pr?.body).toMatchObject({ head: "maintenance/component-reviews", draft: true });
  expect(String(pr?.body.body)).toContain("issues/42");
  expect(fixture.calls.some((call) => call.endpoint === "graphql")).toBe(false);
  expect(
    fixture.calls.some((call) =>
      String(call.body.content).includes("do not generate a deprecated forwarder"),
    ),
  ).toBe(true);
});

test("publishes a component review for a changed token value", async () => {
  const previous = {
    name: "--instui-component-card-padding",
    value: "1px",
    syntax: "<length>" as const,
    inherits: true,
  };
  const current = { ...previous, value: "2px" };
  const reviews = componentReviews(
    { rebrand: [previous], canvas: [previous], canvasHighContrast: [previous] },
    { rebrand: [current], canvas: [current], canvasHighContrast: [current] },
    { core: ["card"], custom: [], upstream: ["card"] },
  );
  const fixture = githubFixture({ ...artifact(), files: {}, componentReviews: reviews });
  await publishMaintenance(["publish", fixture.file, base, proposal]);
  expect(
    fixture.calls.some(
      (call) =>
        call.endpoint.endsWith("/issues") &&
        String(call.body.title).includes("component-tokens / card") &&
        String(call.body.body).includes("--instui-component-card-padding"),
    ),
  ).toBe(true);
});
