import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { MaintenanceResult } from "./weekly-maintenance.ts";
import { runAsMain } from "./cli.ts";
import { renderComponentReview } from "./component-reviews.ts";

const passingBranch = (proposal: string): string => `maintenance/weekly-passing-${proposal}`;
const failedUpdatesBranch = (runId: string, attempt: string): string =>
  `maintenance/failed-updates-run-${runId}-${attempt}`;
const generatedPaths = new Set([
  "pnpm-workspace.yaml",
  "pnpm-lock.yaml",
  "compatibility.json",
  "docs/compatibility.md",
  "docs/public/accessibility/results.json",
  ".renovate/verified-targets.json",
  ".renovate/weekly-upgrades.json",
  "formats/tokens/deprecations.json",
  "formats/tokens/known-syntax-issues.json",
  "scripts/release/target-compatibility.json",
  "tools/upstream-diff/baseline/manifest.json",
]);
const nonComponentReviewDestinations = new Set(
  ["component-tokens", "reference-change", "removed-family"].flatMap((kind) => [
    `truncate-text:${kind}:formats/components/src/utilities/truncate`,
    `icon:${kind}:formats/components/src/utilities/icon`,
    `shared-tokens:${kind}:packages/core/src/build.ts`,
    `mobile-shared-tokens:${kind}:packages/core/src/build.ts`,
  ]),
);

const componentReviewKinds = new Set([
  "new-component",
  "component-tokens",
  "reference-change",
  "promote-component",
  "removed-family",
  "inventory-unavailable",
]);
const maintenanceFailureKinds = new Set([
  "compatibility",
  "infrastructure",
  "deferred",
  "release-gate",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isReviewReference(value: unknown): boolean {
  if (!isRecord(value)) return false;
  if (typeof value.token !== "string" || typeof value.theme !== "string") return false;
  if (value.before !== undefined && typeof value.before !== "string") return false;
  if (value.after !== undefined && typeof value.after !== "string") return false;
  return value.automatic === undefined || typeof value.automatic === "boolean";
}

function validateReviewIdentity(review: Record<string, unknown>): void {
  assert.ok(typeof review.id === "string" && /^[a-f0-9]{20}$/u.test(review.id));
  assert.ok(typeof review.component === "string" && /^[a-z][a-z0-9-]*$/u.test(review.component));
  assert.ok(typeof review.kind === "string" && componentReviewKinds.has(review.kind));
  assert.ok(review.upstream === null || typeof review.upstream === "boolean");
}

function validateReviewDetails(review: Record<string, unknown>): void {
  assert.ok(
    review.scaffold === undefined ||
      (typeof review.scaffold === "string" && Buffer.byteLength(review.scaffold) <= 256 * 1024),
  );
  assert.ok(
    Array.isArray(review.tokens) &&
      review.tokens.every(
        (token: unknown) => typeof token === "string" && /^--[a-z0-9-]+$/u.test(token),
      ),
  );
  assert.ok(Array.isArray(review.references) && review.references.every(isReviewReference));
}

function validateReviewDestination(review: Record<string, unknown>): void {
  const destination = review.destination;
  const isComponentDestination =
    typeof destination === "string" &&
    /^(?:formats\/components|plugins\/pantoken\/custom-components)\/src\/components\/[a-z][a-z0-9-]*$/u.test(
      destination,
    );
  const isKnownException =
    typeof destination === "string" &&
    typeof review.component === "string" &&
    typeof review.kind === "string" &&
    (nonComponentReviewDestinations.has(`${review.component}:${review.kind}:${destination}`) ||
      (review.kind === "reference-change" && destination === "packages/core/src/resolve.ts"));
  assert.ok(typeof destination === "string" && (isComponentDestination || isKnownException));
}

function validateComponentReviews(value: unknown): void {
  if (value === undefined) return;
  assert.ok(Array.isArray(value));
  for (const review of value) {
    assert.ok(isRecord(review));
    validateReviewIdentity(review);
    validateReviewDetails(review);
    validateReviewDestination(review);
  }
}

function validateEvidence(value: unknown): void {
  assert.ok(isRecord(value));
  for (const [name, versions] of Object.entries(value)) {
    assert.ok(/^@pantoken\/[a-z-]+$/u.test(name));
    assert.ok(
      Array.isArray(versions) &&
        versions.every(
          (version: unknown) =>
            typeof version === "string" && /^\d+\.\d+(?:\.\d+)?$/u.test(version),
        ),
    );
  }
}

function validateUpgrade(value: unknown): void {
  assert.ok(isRecord(value));
  assert.ok(
    typeof value.depName === "string" &&
      typeof value.newValue === "string" &&
      typeof value.manager === "string",
  );
  assert.ok(
    typeof value.packageFile === "string" &&
      /^[\w./@-]+$/u.test(value.packageFile) &&
      !value.packageFile.split("/").some((part) => !part || part === "." || part === ".."),
  );
}

function sameUpgrade(left: unknown, right: unknown): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function includesUpgrade(upgrades: unknown[], candidate: unknown): boolean {
  return upgrades.some((upgrade) => sameUpgrade(upgrade, candidate));
}

function failureIncludesUpgrade(failure: unknown, candidate: unknown): boolean {
  return (
    isRecord(failure) &&
    Array.isArray(failure.upgrades) &&
    failure.upgrades.some((upgrade: unknown) => sameUpgrade(upgrade, candidate))
  );
}

function validateMaintenanceFailure(value: unknown, upgrades: unknown[]): void {
  assert.ok(isRecord(value));
  assert.ok(typeof value.id === "string" && /^[a-f0-9]{20}$/u.test(value.id));
  assert.ok(
    value.kind === undefined ||
      (typeof value.kind === "string" && maintenanceFailureKinds.has(value.kind)),
    "Invalid maintenance failure kind",
  );
  assert.ok(
    typeof value.package === "string" &&
      typeof value.version === "string" &&
      typeof value.error === "string" &&
      Array.isArray(value.upgrades),
  );
  for (const upgrade of value.upgrades) {
    assert.ok(includesUpgrade(upgrades, upgrade), "Unproposed failed update");
  }
}

function validateUpgrades(result: Record<string, unknown>): unknown[] {
  const upgrades = result.upgrades;
  const accepted = result.accepted;
  const failures = result.failures;
  const unchanged = result.unchanged === undefined ? [] : result.unchanged;
  assert.ok(Array.isArray(upgrades) && Array.isArray(accepted) && Array.isArray(failures));
  assert.ok(Array.isArray(unchanged));

  for (const upgrade of [...upgrades, ...accepted, ...unchanged]) validateUpgrade(upgrade);
  for (const upgrade of [...accepted, ...unchanged]) {
    assert.ok(includesUpgrade(upgrades, upgrade), "Unproposed accepted update");
  }
  for (const upgrade of unchanged) {
    assert.ok(
      !includesUpgrade(accepted, upgrade) &&
        !failures.some((failure: unknown) => failureIncludesUpgrade(failure, upgrade)),
      "Unchanged entry cannot also be accepted or excluded",
    );
  }
  for (const failure of failures) validateMaintenanceFailure(failure, upgrades);
  return accepted;
}

function validateFiles(value: unknown, accepted: unknown[]): void {
  assert.ok(isRecord(value));
  let bytes = 0;
  for (const [file, content] of Object.entries(value)) {
    assert.ok(
      /^[\w./@-]+$/u.test(file) &&
        !file.split("/").some((part) => !part || part === "." || part === ".."),
      `Unsafe artifact path: ${file}`,
    );
    assert.ok(
      generatedPaths.has(file) ||
        /^(?:(?:packages|formats|platforms|renderers|bundlers|design|plugins|tools|ai|apps)\/[\w/-]+\/)?package\.json$/u.test(
          file,
        ) ||
        /^\.changeset\/weekly-[a-f0-9]{20}\.md$/u.test(file) ||
        (file.startsWith(".github/workflows/") &&
          accepted.some((upgrade) => isRecord(upgrade) && upgrade.packageFile === file)),
      `Unexpected generated path: ${file}`,
    );
    assert.ok(content === null || typeof content === "string", "Invalid generated content");
    assert.ok(
      content !== null || !generatedPaths.has(file),
      "Required generated files cannot be deleted",
    );
    const fileBytes = typeof content === "string" ? Buffer.byteLength(content) : 0;
    assert.ok(fileBytes <= 32 * 1024 * 1024, "Generated file too large");
    bytes += fileBytes;
  }
  assert.ok(bytes <= 100 * 1024 * 1024, "Maintenance artifact too large");
}

function assertValidMaintenanceResult(
  value: unknown,
  base: string,
  proposal: string,
): asserts value is MaintenanceResult {
  assert.ok(isRecord(value), "Missing maintenance artifact");
  const result = value;
  assert.match(base, /^[a-f0-9]{40}$/u);
  assert.match(proposal, /^[a-f0-9]{40}$/u);
  assert.equal(result.base, base, "Stale maintenance base");
  assert.equal(result.proposal, proposal, "Stale Renovate proposal");
  validateComponentReviews(result.componentReviews);
  validateEvidence(result.evidence);
  const accepted = validateUpgrades(result);
  validateFiles(result.files, accepted);
}

/** Fail closed before publishing a candidate-produced artifact into a privileged branch. */
export function validateMaintenanceResult(
  value: unknown,
  base: string,
  proposal: string,
): MaintenanceResult {
  assertValidMaintenanceResult(value, base, proposal);
  return value;
}

/** Compare immutable manifest fields independently of dependency changes. */
export function validateMaintenanceManifest(before: string, after: string): void {
  const original = JSON.parse(before) as {
    devEngines?: { packageManager?: { name?: unknown; version?: unknown } };
  };
  const originalManager = original.devEngines?.packageManager;
  const strip = (source: string): string => {
    const data = JSON.parse(source) as Record<string, unknown> & typeof original;
    const manager = data.devEngines?.packageManager;
    if (
      originalManager?.name === "pnpm" &&
      typeof originalManager.version === "string" &&
      manager?.name === "pnpm" &&
      typeof manager.version === "string" &&
      /^\d+\.\d+\.\d+$/u.test(manager.version)
    )
      manager.version = originalManager.version;
    for (const field of [
      "dependencies",
      "optionalDependencies",
      "peerDependencies",
      "devDependencies",
      "overrides",
      "resolutions",
    ])
      delete data[field];
    return JSON.stringify(data);
  };
  assert.equal(
    strip(after),
    strip(before),
    "Maintenance cannot change scripts, versions, exports, or other non-dependency fields",
  );
}

/** Publish a validated maintenance artifact or reconcile evidence already merged to main. */
export async function publishMaintenance(
  args: readonly string[] = process.argv.slice(2),
): Promise<void> {
  const [action, file, base, proposal] = args;
  const repository = process.env.GITHUB_REPOSITORY;
  const token = process.env.GH_TOKEN;
  assert.ok(repository && /^[\w.-]+\/[\w.-]+$/u.test(repository), "Repository identity required");
  assert.ok(token, "Publication requires a scoped repository token");
  const api = async <T>(
    endpoint: string,
    method = "GET",
    body?: unknown,
    allowNotFound = false,
  ): Promise<T> => {
    const response = await fetch(`https://api.github.com/${endpoint}`, {
      method,
      redirect: "error",
      signal: AbortSignal.timeout(30_000),
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    if (!response.ok) {
      if (allowNotFound && response.status === 404) return undefined as T;
      throw new Error(`GitHub ${method} ${endpoint}: HTTP ${response.status}`);
    }
    if (response.status === 204) return undefined as T;
    const payload = (await response.json()) as { errors?: unknown[] };
    assert.ok(!payload.errors?.length, `GitHub ${method} ${endpoint}: GraphQL operation failed`);
    return payload as T;
  };
  const prefix = `repos/${repository}`;
  const defaultBranch = (await api<{ default_branch: string }>(prefix)).default_branch;
  assert.equal(defaultBranch, "main", "Maintenance only supports the protected main release flow");
  const issues: Array<{
    number: number;
    title: string;
    body: string | null;
    pull_request?: unknown;
  }> = [];
  for (let page = 1; ; page += 1) {
    const batch = await api<typeof issues>(`${prefix}/issues?state=open&per_page=100&page=${page}`);
    issues.push(...batch.filter((issue) => !issue.pull_request));
    if (batch.length < 100) break;
  }
  if (action === "reconcile") {
    const evidence = JSON.parse(readFileSync(file, "utf8")) as Record<string, string[]>;
    for (const issue of issues) {
      const match =
        /^(?:Compatibility (?:review|failure)|Infrastructure failure|Deferred verification): (.+) \/ (.+)$/u.exec(
          issue.title,
        );
      if (match && evidence[match[1]]?.includes(match[2])) {
        await api(`${prefix}/issues/${issue.number}/comments`, "POST", {
          body: `Verified ${match[2]} in the merged maintenance evidence on main: https://github.com/${repository}/blob/main/.renovate/verified-targets.json`,
        });
        await api(`${prefix}/issues/${issue.number}`, "PATCH", {
          state: "closed",
          state_reason: "completed",
        });
      }
    }
    return;
  }
  const actor = (await api<{ login: string }>("user")).login;
  assert.equal(
    action,
    "publish",
    "Usage: maintenance-publication.ts <publish|reconcile> FILE BASE PROPOSAL",
  );
  const runId = process.env.GITHUB_RUN_ID ?? "";
  const runAttempt = process.env.GITHUB_RUN_ATTEMPT ?? "";
  assert.match(runId, /^\d+$/u, "Publication requires a GitHub workflow run ID");
  assert.match(runAttempt, /^\d+$/u, "Publication requires a GitHub workflow attempt");
  const failureBranch = failedUpdatesBranch(runId, runAttempt);
  const result = validateMaintenanceResult(JSON.parse(readFileSync(file, "utf8")), base, proposal);
  const mainRef = await api<{ object: { sha: string } }>(`${prefix}/git/ref/heads/main`);
  assert.equal(
    mainRef.object.sha,
    base,
    "Main advanced during preparation; rerun against the new base",
  );
  const trees = new Map<string, Array<{ path: string; type: string; sha: string; mode: string }>>();
  const content = async (path: string, ref: string): Promise<string> => {
    let tree = trees.get(ref);
    if (!tree) {
      const response = await api<{ tree: NonNullable<typeof tree>; truncated: boolean }>(
        `${prefix}/git/trees/${ref}?recursive=1`,
      );
      assert.equal(response.truncated, false, "Cannot validate a truncated repository tree");
      tree = response.tree;
      trees.set(ref, tree);
    }
    const entry = tree.find((entry) => entry.path === path);
    assert.ok(
      entry?.type === "blob" && (entry.mode === "100644" || entry.mode === "100755"),
      `Missing regular repository file: ${path}`,
    );
    assert.match(entry.sha, /^[a-f0-9]{40}$/u, "Invalid repository blob SHA");
    const file = await api<{ content: string; encoding: string }>(
      `${prefix}/git/blobs/${entry.sha}`,
    );
    assert.equal(file.encoding, "base64");
    return Buffer.from(file.content, "base64").toString("utf8");
  };
  for (const [path, data] of Object.entries(result.files)) {
    if (path.endsWith("package.json")) {
      assert.ok(data);
      validateMaintenanceManifest(await content(path, base), data);
    }
    if (path.startsWith(".github/workflows/"))
      assert.equal(
        data,
        await content(path, proposal),
        "Workflow edits must exactly match Renovate's proposal",
      );
  }
  const writeTree = async (
    treeBase: string,
    files: Record<string, string | null>,
  ): Promise<string> => {
    const commit = await api<{ tree: { sha: string } }>(`${prefix}/git/commits/${treeBase}`);
    const tree = [];
    for (const [path, data] of Object.entries(files)) {
      const sha =
        data === null
          ? null
          : (
              await api<{ sha: string }>(`${prefix}/git/blobs`, "POST", {
                content: data,
                encoding: "utf-8",
              })
            ).sha;
      tree.push({ path, mode: "100644", type: "blob", sha });
    }
    return (
      await api<{ sha: string }>(`${prefix}/git/trees`, "POST", {
        base_tree: commit.tree.sha,
        tree,
      })
    ).sha;
  };
  const pullRequests = await api<
    Array<{
      number: number;
      node_id: string;
      user: { login: string };
      head: { ref: string; sha: string; repo: { full_name: string } };
      base: { ref: string };
      draft: boolean;
    }>
  >(`${prefix}/pulls?state=open&per_page=100`);
  const publish = async (
    head: string,
    tree: string,
    title: string,
    body: string,
    draft: boolean,
    expected: string,
    reuseValidatedTree = false,
  ) => {
    let pr = pullRequests.find((candidate) => candidate.head.ref === head);
    if (pr) {
      assert.equal(pr.user.login, actor, "Refusing to overwrite a PR from another actor");
      assert.equal(pr.head.repo.full_name, repository);
      assert.equal(pr.base.ref, "main");
      if (draft && !pr.draft)
        throw new Error(
          "Failure tracking PR was manually marked ready; automation will not overwrite it",
        );
      if (reuseValidatedTree) {
        const existing = await api<{
          tree: { sha: string };
          parents: Array<{ sha: string }>;
        }>(`${prefix}/git/commits/${pr.head.sha}`);
        assert.equal(existing.tree.sha, tree, "Maintenance PR tree changed after validation");
        assert.deepEqual(
          existing.parents.map((parent) => parent.sha),
          [base],
        );
        await api(`${prefix}/pulls/${pr.number}`, "PATCH", { title, body });
        return pr;
      }
      assert.equal(pr.head.sha, expected, "Maintenance branch changed during validation");
    }
    if (!pr && reuseValidatedTree) {
      const ref = await api<{ object: { sha: string } } | undefined>(
        `${prefix}/git/ref/heads/${head}`,
        "GET",
        undefined,
        true,
      );
      let sha: string;
      if (ref) {
        const existing = await api<{
          tree: { sha: string };
          parents: Array<{ sha: string }>;
        }>(`${prefix}/git/commits/${ref.object.sha}`);
        assert.equal(existing.tree.sha, tree, "Orphaned maintenance branch has different content");
        assert.deepEqual(
          existing.parents.map((parent) => parent.sha),
          [base],
        );
        sha = ref.object.sha;
      } else {
        const commit = await api<{ sha: string }>(`${prefix}/git/commits`, "POST", {
          message: title,
          tree,
          parents: [base],
          author: {
            name: "Pantoken Renovate",
            email: "pantoken-renovate@users.noreply.github.com",
          },
        });
        sha = commit.sha;
        await api(`${prefix}/git/refs`, "POST", { ref: `refs/heads/${head}`, sha });
      }
      pr = await api<(typeof pullRequests)[number]>(`${prefix}/pulls`, "POST", {
        head,
        base: "main",
        title,
        body,
        draft,
      });
      await api(`${prefix}/pulls/${pr.number}`, "PATCH", { title, body });
      return pr;
    }
    const parent = pr ? expected : base;
    const commit = await api<{ sha: string }>(`${prefix}/git/commits`, "POST", {
      message: title,
      tree,
      parents: [parent],
      author: { name: "Pantoken Renovate", email: "pantoken-renovate@users.noreply.github.com" },
    });
    if (pr)
      await api(`${prefix}/git/refs/heads/${head}`, "PATCH", { sha: commit.sha, force: false });
    else {
      await api(`${prefix}/git/refs`, "POST", { ref: `refs/heads/${head}`, sha: commit.sha });
      pr = await api<(typeof pullRequests)[number]>(`${prefix}/pulls`, "POST", {
        head,
        base: "main",
        title,
        body,
        draft: true,
      });
    }
    await api(`${prefix}/pulls/${pr.number}`, "PATCH", { title, body });
    return pr;
  };
  const passingFiles = { ...result.files };
  const hasChanges = Object.keys(passingFiles).length > 0;
  let passingCommit = base;
  if (hasChanges) {
    const mergedEvidence = structuredClone(result.evidence);
    for (const upgrade of result.accepted) {
      mergedEvidence[upgrade.depName] = [
        ...new Set([...(mergedEvidence[upgrade.depName] ?? []), upgrade.newValue]),
      ];
    }
    assert.deepEqual(
      JSON.parse(passingFiles[".renovate/verified-targets.json"] ?? "null"),
      mergedEvidence,
      "Prepared verification evidence does not match accepted updates",
    );
    assert.deepEqual(
      JSON.parse(passingFiles[".renovate/weekly-upgrades.json"] ?? "null"),
      result.accepted,
      "Prepared proposal does not match accepted updates",
    );
    const tree = await writeTree(base, passingFiles);
    const pr = await publish(
      passingBranch(proposal),
      tree,
      "chore(deps): prepare weekly maintenance",
      `Tested weekly maintenance.\n\nAccepted dependency changes: ${result.accepted.length}\n\n${result.accepted.map((upgrade) => `- ${upgrade.depName}: ${upgrade.newValue}`).join("\n")}\n\nAlready present on base (unchanged): ${result.unchanged?.length ?? 0}\n\n${(result.unchanged ?? []).map((upgrade) => `- ${upgrade.depName}: ${upgrade.newValue}`).join("\n")}\n\nExcluded failures: ${result.failures.length}. Final-head CI remains required.`,
      false,
      proposal,
      true,
    );
    passingCommit = (await api<{ head: { sha: string } }>(`${prefix}/pulls/${pr.number}`)).head.sha;
    const rules = await api<
      Array<{ type: string; parameters?: { required_status_checks?: Array<{ context: string }> } }>
    >(`${prefix}/rules/branches/main`);
    const required = rules.flatMap(
      (rule) => rule.parameters?.required_status_checks?.map((check) => check.context) ?? [],
    );
    assert.ok(
      required.includes("ci-gate") && required.includes("changeset-gate"),
      "Protected CI and Changeset checks are required before auto-merge",
    );
    if (pr.draft)
      await api("graphql", "POST", {
        query:
          "mutation($id:ID!){markPullRequestReadyForReview(input:{pullRequestId:$id}){pullRequest{id}}}",
        variables: { id: pr.node_id },
      });
    const enabled = await api<{ errors?: unknown[] }>("graphql", "POST", {
      query:
        "mutation($id:ID!){enablePullRequestAutoMerge(input:{pullRequestId:$id,mergeMethod:SQUASH}){pullRequest{id}}}",
      variables: { id: pr.node_id },
    });
    assert.ok(!enabled.errors?.length, "Could not enable gated auto-merge");
  }
  const issueLinks: string[] = [];
  const failures = [...new Map(result.failures.map((failure) => [failure.id, failure])).values()];
  for (const failure of failures) {
    const marker = `<!-- pantoken-maintenance:${failure.id} -->`;
    const label =
      failure.kind === "deferred"
        ? "Deferred verification"
        : failure.kind === "infrastructure"
          ? "Infrastructure failure"
          : failure.kind === "release-gate"
            ? "Release gate blocked"
            : "Compatibility failure";
    const title = `${label}: ${failure.package} / ${failure.version}`;
    const body = `${marker}\n\nCandidate: ${failure.package} ${failure.version}\n\n\`\`\`text\n${failure.error.slice(-12_000)}\n\`\`\`\n\nTracked in the failed-updates draft; excluded from automatic merging.`;
    let issue = issues.find(
      (issue) =>
        issue.body?.includes(marker) ||
        issue.title === title ||
        issue.title === `Compatibility review: ${failure.package} / ${failure.version}`,
    );
    if (issue) await api(`${prefix}/issues/${issue.number}`, "PATCH", { title, body });
    else {
      issue = await api<(typeof issues)[number]>(`${prefix}/issues`, "POST", { title, body });
      issues.push(issue);
    }
    issueLinks.push(`- https://github.com/${repository}/issues/${issue.number}`);
  }
  if (failures.length) {
    const failedFiles: Record<string, string | null> = {
      ".renovate/failed-targets.json": `${JSON.stringify(failures, null, 2)}\n`,
    };
    for (const failure of failures)
      for (const upgrade of failure.upgrades)
        failedFiles[upgrade.packageFile] = await content(upgrade.packageFile, proposal);
    if (failures.some((failure) => failure.upgrades.length))
      failedFiles["pnpm-lock.yaml"] = await content("pnpm-lock.yaml", proposal);
    const existing = pullRequests.find((pr) => pr.head.ref === failureBranch);
    await publish(
      failureBranch,
      await writeTree(passingCommit, failedFiles),
      "chore(deps): track failed maintenance updates",
      `Failed candidate updates, never auto-merged.\n\n${issueLinks.join("\n")}`,
      true,
      existing?.head.sha ?? base,
    );
  }
  const reviews = (result.componentReviews ?? []).filter(
    (review) =>
      review.kind !== "reference-change" ||
      review.references.some((reference) => !reference.automatic),
  );
  if (reviews.length) {
    const files: Record<string, string> = {};
    const links: string[] = [];
    for (const review of reviews) {
      const marker = `<!-- pantoken-component-review:${review.id} -->`;
      const title = `Component review: ${review.kind} / ${review.component}`;
      const body = `${marker}\n\n${renderComponentReview(review)}`;
      let issue = issues.find((candidate) => candidate.body?.includes(marker));
      if (issue) await api(`${prefix}/issues/${issue.number}`, "PATCH", { title, body });
      else {
        issue = await api<(typeof issues)[number]>(`${prefix}/issues`, "POST", { title, body });
        issues.push(issue);
      }
      links.push(`- https://github.com/${repository}/issues/${issue.number}`);
      files[`.renovate/component-reviews/${review.id}.md`] = `${renderComponentReview(review)}\n`;
      if (review.scaffold)
        files[`.renovate/component-reviews/${review.id}.patch`] = review.scaffold;
    }
    const head = "maintenance/component-reviews";
    const existing = pullRequests.find((pr) => pr.head.ref === head);
    await publish(
      head,
      await writeTree(passingCommit, files),
      "chore(components): scaffold upstream component reviews",
      `Human-reviewed component implementation scaffolds. No auto-merge.\n\n${links.join("\n")}`,
      true,
      existing?.head.sha ?? base,
    );
  }
}

runAsMain(import.meta.url, publishMaintenance);
