# Build, release, and the docs site

## Figma design evidence

The read-only capture script saves a complete Figma file as key-sorted `design.json`, with volatile
file metadata in `capture.json` so snapshots of the same file can be diffed. It uses a new output
directory and never overwrites an existing one. From the repository root, store a token with the
`file_content:read` scope using dotenvx's masked prompt:

```sh
vp exec dotenvx set FIGMA_TOKEN -f .env.local --no-armor --no-native --no-1password --no-bitwarden
```

Don't pass the token as a command argument, paste it into a chat, or commit it. Dotenvx encrypts the
value in `.env.local` and stores its private key in `.env.keys`. Both files are Git-ignored. Protect
the private key: anyone with both files can decrypt the token. Alternatively, keep the key outside
the checkout and provide `DOTENV_PRIVATE_KEY_LOCAL` through a trusted environment.

If `.env.local` already contains a plaintext token, encrypt it in place with
`vp exec dotenvx encrypt -f .env.local --no-armor --no-native --no-1password --no-bitwarden`.
The capture CLI rejects plaintext `FIGMA_TOKEN` entries in `.env.local` and `.env`; other variables
aren't checked for encryption. Inherited environment variables take precedence, followed by
`.env.local` and then `.env`. The files are optional, but a token is required.

Dotenvx can expand variables and execute command substitutions from env files, so only load files
you trust. The capture CLI disables dotenvx's external secret-store integrations.

```sh
vpx scripts/capture-figma.ts --file-key FILE_KEY --output /path/to/new-capture
vpx scripts/capture-figma.ts --file-key FILE_KEY --output /path/to/filtered-capture \
  --nodes 10843:12955,32177:2504 --images 10843:12955,32177:2504
vpx scripts/capture-figma.ts --file-key FILE_KEY --output /path/to/another-capture \
  --images 10843:12955,32177:2504 --variables
git --no-pager diff --no-index /path/to/old/design.json /path/to/new/design.json
```

`--nodes` limits the file request to the selected nodes. Figma also includes their ancestors,
top-level pages, and sometimes dependencies; this is a partial capture, not a whole-library snapshot.
The requested node IDs are recorded in `capture.json`. Use it when an unfiltered file request is too
large. Filtering may still exceed Figma's response limit; reduce the selection if needed.

`--images` adds a single Figma image-render request for the selected nodes, pinned to the captured
file version, then downloads the PNGs. `--variables` adds a request for local and used remote
variables and their modes; Figma requires the `file_variables:read` scope and full membership in an
Enterprise organization for this endpoint. Variable data is current at its request time, not
version-pinned. A 403 or 429 stops the capture without retrying; honor Figma's rate limits. A failed
run may leave partial files and won't write `capture.json`; choose a fresh destination to retry. The
CLI reports each capture stage and displays Figma's error message when available, with the token and
URLs redacted. Review any diagnostic output before sharing it.

Snapshots can contain private designs and must be stored and shared according to their owner's
policy. Component IDs may differ across copies, and snapshots can't replace theme/mode review,
interaction testing, or visual comparisons. Images are accepted only from HTTPS Figma or AWS hosts.
The API capture is the Figma evidence workflow; it doesn't require MCP. Inspect `boundVariables`
in the captured node tree against `variables.json`, including aliases and collection modes. The
captured version applies to the file and PNGs, not the variables request. An absent mode binding or
a matching color doesn't prove the active mode. Capture component guides separately or inspect them
in Figma; the script doesn't reproduce an interaction or motion timeline. Record missing evidence
and don't claim parity for unverified details.

## Catalog browser localization

The A2UI and shadcn registry browsers use `docs.chrome` for their labels and visible catalog prose.
`docs/scripts/catalog-i18n.ts` derives the catalog message source from the component contracts and
registry generator; don't edit `docs/.vitepress/catalog-i18n.json` by hand. The docs asset and
chrome translation commands refresh it, and `node docs/scripts/catalog-i18n.ts --check` checks for
drift without translating. The asset build also stages locale-specific browser pages; their
untranslated messages fall back to English. Catalog JSON, component names, properties, commands,
and code examples remain unchanged.

## Generated values and translation identity

Compatibility Markdown is formatted through `vite-plus/fmt` before it is written, so running
`sync:compatibility` or rendering translated compatibility pages doesn't need a later table-format
repair commit.

CSS API metadata with a known glossary group translates the `Group` label and group name through
the glossary, separately from its source link. Adding `Boilerplates` therefore retains the existing
`**Source:** …` translation keys instead of invalidating reviewed source-link translations.

Generated package compatibility paragraphs opt in with `<!-- pantoken-generated-values -->`.
Their code spans and link destinations become stable `{{ptk_code_N}}` placeholders during
extraction and lookup. Generated JS callouts use the same contract; authored descriptions,
examples, and prose numbers don't opt in automatically. CSS value/code columns and HTML `<code>`
content already stay outside translatable units.

The compatibility page keeps its prose, table headers, and table rows in separate catalog units.
Each row uses its table and code identifier as its scope, so a reordered or inserted row can't attach
another row's translation to it. Its **Current format** column treats numeric version metadata as
bindings while keeping explanatory words translatable. Version-only changes don't require a
translation; changed claims and new wording do. Generated API templates include a stable page scope
so existing translations with different wording aren't merged just because their machine values
differ.

To migrate reviewed whole-page compatibility entries to the row-based catalog without a provider:

```sh
vp exec node scripts/release/migrate-compatibility-translations.ts --write
vp exec node scripts/release/migrate-compatibility-translations.ts --check
```

For catalogs whose old reviewed entry no longer matches the current source, both commands accept
optional Git refs for the matching English source and historical catalogs, in that order. The
migration preserves existing catalog bytes and doesn't approve fuzzy entries. It can reuse identical
reviewed row wording within a table only when all matching translations agree. Ambiguous or genuinely
new wording remains incomplete and requires review. Run `docs:values:render` after migration to
refresh localized pages; `docs:values:check` reports stale pages without changing them.

After generating English API pages, migrate existing catalogs without invoking a provider:

```sh
vp exec node scripts/release/migrate-generated-values.ts --check
vp exec node scripts/release/migrate-generated-values.ts --write
vp run @pantoken/docs#docs:values:render
vp run @pantoken/docs#docs:values:check
```

Migration preserves unrelated catalog formatting, headers, comments, and obsolete history.
An obsolete, non-fuzzy translation can seed a new active generated entry only when its literal
English source exactly matches the current generated source; the historical entry stays unchanged.
It preserves fuzzy/empty entries as incomplete and rejects conflicting or ambiguous mappings.
Review those entries separately; don't clear their flags just to pass the gate.
The renderer also refuses incomplete generated templates. These commands never start an AI adapter.
The normal API locale build refreshes compatibility guide values before rendering package pages.
Compatibility units participate in the guide drift check, and guide translation reports missing
reviewed units as a failure rather than letting an API build fail later.

The guide translation command retries nonempty fuzzy generated templates through the configured
provider. It validates restored placeholders before saving a response or clearing fuzzy flags.
Failed translations remain incomplete and aren't rendered as reviewed compatibility pages.

Bindings are restored from each current source after translation lookup. A template can outlive a
version bump without retaining the old value. Missing, repeated, unknown, or corrupted slots fail;
they never silently fall back to stale data. Rendered Markdown, HTML, and agent-facing exports
contain literal values, not unresolved placeholders.

## Use the `vp` toolchain, never pnpm directly

- `vp` / `vpr` / `vpx` are **global** bins. Run tasks via `vp run <task>`, execute bins via `vp exec
  [-F <glob>] <bin>`.
- **Package scripts must never shell out to `pnpm`.** CI (`.github/workflows/docs.yml`) provides `vp`
  via `voidzero-dev/setup-vp` but **not** `pnpm` on PATH, so a `pnpm run …` inside any script breaks
  the docs deploy with `pnpm: command not found`. Local dev has pnpm, so a top-level `pnpm run X` is
  fine — but scripts it calls must stay pnpm-free internally.
- `.css` formatting: `vp fmt` (oxc) is JS/TS/JSON only and no-ops on `.css`. Stylelint owns core CSS
  correctness; cssdoc owns documentation comments. `lint:css` and `lint:cssdoc` run in `ready`, and
  both are wired into the `vite.config.ts` staged hook.
- `vp check --fix` formats Markdown but doesn't run markdownlint. Run `vp run lint:markdown` for the
  same Markdown rules as CI; `ready` includes this gate too. The staged hook also runs markdownlint
  on changed Markdown files, using the exclusions in `.markdownlint-cli2.yaml`.
- The Copilot translation wrapper requests `--silent --no-color` output so model-selection banners,
  statistics, and terminal colors don't enter translation catalogs. If a banner was saved, repair
  the catalog first, then regenerate its pages; editing rendered Markdown alone won't persist.
  CLI wrappers read the inherited stdin pipe with `cat`, rather than reopening `/dev/stdin`, so
  prompts survive Node child-process pipes on Linux as well as macOS.

`vpr docs:dev` builds interactions before staging its browser bundles. The interactions build task
declares its workspace dependencies' builds as prerequisites, so `@pantoken/utils` is built even
when its `dist` output is missing. Run `vp run @pantoken/interactions#build` rather than invoking
`scripts/build-iife.ts` directly when prerequisites haven't been built.
CSS generation also declares both runtime and development workspace builds as prerequisites:
its generator imports `@pantoken/plugin-props-minify` from development dependencies. Keep these
prerequisites on the generator task so standalone generation and docs startup use the same order.

Docs deployment serializes every filtered dependency build with
`vp run -F "@pantoken/docs..." --concurrency-limit 1 build`, including partial and full deploys.
This prevents generators from importing workspace output while another build cleans or restores it.
The locale-build concurrency setting is independent of this dependency-build limit.

## Accessibility evidence in the docs build

The docs build keeps the checked-in evidence (`docs/public/accessibility/results.json`) current, so
the `## Accessibility` tables on each CSS API page match the code that ships. The `accessibility`
asset task (`docs/scripts/accessibility-refresh.ts`, run by `docs:assets`) fingerprints every audited
record from its CSS and examples, built stylesheet and behavior script, and the inputs every page
shares (tokens, base, focus, elevation, the automatica11y version, and the audit harness). It
re-audits only records whose fingerprint differs from the one stored in the snapshot and merges the
results back, so an unchanged tree is a fast no-op.

- `vp run @pantoken/docs#docs:accessibility` refreshes stale records. `--check` (via
  `docs:accessibility:check`) reports them without auditing; `--all` re-audits everything; `--adopt`
  stamps current fingerprints onto existing evidence when you know the inputs didn't change the results.
- Commit the updated snapshot with the change that caused it. The `component-accessibility` CI job
  re-audits stale records and fails when the committed snapshot differs.
- Weekly maintenance refreshes this snapshot before API generation and final release validation.
  It also formats proposal and verified-target metadata before validation; publication preserves
  those prepared files instead of creating unchecked files after the gates.
- On CI (or with `DOCS_ACCESSIBILITY_INSTALL_BROWSER=1`) the refresh provisions the audit browser
  when it needs one. `docs:dev` sets `DOCS_ACCESSIBILITY_AUDIT=skip` so a dev server never starts an audit.
- The tables are raw HTML in the generated page. The segmenter classifies them as `audit` blocks, so
  their visible text (headings, pill labels, details) enters `l10n/docs.api.pot` through the normal API
  translation pipeline while markup and `<code>` selectors stay verbatim. The fixed labels live in
  `ACCESSIBILITY_AUDIT_STRINGS` in `docs/.vitepress/i18n.ts`.

## Local component accessibility reports

`vp run audit:components` is an explicit, uncached full audit task, separate from `ready` (the docs build re-audits only stale records; see above). It uses the
catalog-backed automatica11y development dependency, current local package builds, and authored
component examples. It doesn't send examples to a remote audit service.
The task first runs the shared `build:all` prerequisite, restoring the complete workspace build
graph in dependency order. A fresh checkout or restored CI task cache doesn't contain package
outputs until those tasks run; building only components, CSS, and interactions can leave their
build-time workspace dependencies missing.

The tool requires Chrome or Chromium. Check setup with
`vp exec -F @pantoken/components automatica11y doctor`. If a browser is missing, explicitly opt into
its download with `vp exec -F @pantoken/components automatica11y doctor --install-browser`.
Don't bypass an outdated-browser warning without understanding its effect on results.

Each run retains the tool's original Markdown and JSON reports and a coverage index in
`a11y-report/<run>/`. The command returns an error for infrastructure failures; accessibility
violations alone don't fail it. Keep axe and IBM findings separate, and read incomplete and
needs-review results rather than treating an empty violations list as a verdict.
The index separates explicit gaps/undetermined checks from coverage notices and lists tier
execution per target, archetype, and state. Notices preserve `outcome.coverage`, summary gaps,
and not-testable notes, with missing requested tiers derived when absent from the tool's outcome.
Notices can overlap explicit gap counts; they aren't unique defects, and the counts aren't additive.
Target completion doesn't mean every requested tier ran in every state. In automatica11y 0.11.0,
supplemental npm states run rules and simulated VSR only. Interaction, computed, and condition
checks run on fresh pages and are attached to the initial configuration. Missing supplemental tiers
remain visible limitations, not passes or infrastructure errors. Nested execution errors still fail
the command. Original reports stay unchanged.
The npm archetype suite retains its authored fixture mapping and local package tarballs alongside
the reports. These tarballs are test inputs, not release artifacts. Each theme/scheme case uses
the same semantic example. Keep the report's authored-fixture provenance and browser warnings.
Each npm report batch gets its own mapping; automatica11y rejects mapping entries for targets
outside that invocation.

The supported matrix has four combinations: rebrand light/dark, Canvas light, and Canvas High
Contrast light. Canvas themes don't support dark mode. Older raw reports retain their unsupported
Canvas dark cases as historical evidence; don't count those cases as supported product coverage.

### Results on component API pages

Generated component pages append the audit to the record's **Accessibility** section, without a
separate header, so it follows the authored `@accessibility` (or `@a11y`) guidance. The audit is
one table per tier (axe-core rules, conditions, interactions, computed styles) plus a simulated screen-reader
table. axe reports only failed and needs-review rules, so its table lists those rules with their
WCAG criteria; a listed rule with no finding in a column that ran axe shows Pass. IBM Equal Access
results aren't rendered because they don't align to WCAG. Rows are checks (name, then `WCAG 2.2` and the success criteria on a second line; the name
may wrap, pills never do); columns are the supported theme/scheme
pairs, and each cell is an `instui-pill` with an icon (Pass, Fail, Not applicable, or Review needed; missing or undetermined results always show the last so they're never read as passes). A check that's Not applicable in every column is omitted, and so is a table with no remaining rows.
A cell takes the worst result across the page and npm evidence for that column. A row that fails or
needs manual review spans two table rows: the label cell uses `rowspan="2"` and a second row spans
every theme column with the tool's explanation (columns with identical text share one paragraph).
Because Markdown tables can't span rows, the audit tables are raw HTML blocks with no blank lines
inside, escaped with `html()`; the segmenter preserves them verbatim, so their labels aren't
machine-translated. Every record
needs that tag; a record without one still gets a bare **Accessibility** section, but a test fails.
The docs build reads a checked-in snapshot at `docs/public/accessibility/results.json`; it doesn't
run a browser or select whichever local audit happens to be newest. A component without evidence
shows **Not audited**, including plugin components outside the core audit inventory.

Refresh that snapshot explicitly from a complete audit run at the repository root:

```sh
vp exec node docs/scripts/accessibility-evidence.ts a11y-report/<run>
vp run @pantoken/docs#docs:api:css
```

Commit the snapshot with the implementation and Changeset. The importer validates expected target
inventories and execution, retains per-check results with their WCAG criteria, condition failures,
undetermined results, simulated flags, missing tiers, browser warnings, dates, tool versions, and
SHA-256 digests of the original results files. It still stores axe/IBM counts in the snapshot but the
API section doesn't show them. It excludes historical unsupported Canvas dark
cases without editing raw evidence. The snapshot is a compact summary, not the original tool report.
Keep the original `a11y-report/<run>/` files or CI artifact for investigation.

The current snapshot comes from `2026-10-28T02-50-41.851Z`. Its page assets predate the final
forced-color painter fixes, and that run didn't record an exact source revision. The API section
shows only summary tables and the manual-review caveat; it has no preamble, download link, or
per-run details. The full provenance stays in `results.json`. It's
historical evidence, not verification of the current code. Refreshing evidence is explicit;
a code change alone doesn't update or validate these results. Never turn missing evidence into a
pass or publish a combined engine score. Page/npm evidence and supplemental-state coverage differ.
Static section strings live in `docs/.vitepress/i18n.ts`; generated prose uses the existing API
glossary/prose translation pipeline. Translation synchronization is still required before merging.

The `component-accessibility` CI job runs this command after the build and stays outside
`ci-gate`. It's advisory even when setup or execution fails; such a failure isn't a clean audit.
The job always attempts to publish a summary and upload `component-accessibility` evidence
with 14-day retention. Download that artifact to follow the index's relative report links.
The complete matrix is browser-intensive: it runs at most two report batches at once, and CI
allows up to two hours. Original audit reports are excluded from contributor Markdown linting.
Generated pages and their assets share the `pages/` directory: automatica11y's local HTTP server
serves only the HTML file's containing directory. Verify styles over that HTTP boundary, not
only through `file://` URLs.

## The gate

Social-card builds use only vendored brand and Noto fonts. Noto signatures and SHA-256 digests are
checked before use; the renderer never downloads replacement fonts or writes a font cache.
See the [font provenance and update procedure](../assets/fonts/noto/README.md) when updating
upstream faces or their SIL OFL notices.

- `pnpm run ready` — the pass/fail gate. It's a `vp` task DAG (`ready:all`), not a serial chain:
  `build:all` runs once, then `check:all` (`vp check`), `test:all` (`vp run -r test`), `lint:css`,
  `lint:cssdoc`, `validate:generated:only`, and `lint:markdown` fan out concurrently. Everything that reads
  generated output depends on `build:all`, so generation happens exactly once (no concurrent codegen
  race). Must pass before you're done.
- Vitest defaults to at most two workers, including coverage runs launched through the task DAG.
  This bounds test-process contention without increasing timeouts or skipping tests. For an explicit
  standalone override on a larger machine, use `vp test --maxWorkers=<count>`.
- `pnpm run check:publish` — the publish gate (`gate:publish`): `gate:repository` (asserts every
  publishable manifest has the `repository.url` npm OIDC provenance needs), `gate:publint`, and
  `gate:attw`. Publint/attw depend on `build:all`; the repository check is a pure manifest read.
- **CI runs the same checks on every PR** (`.github/workflows/ci.yml`): `build` → parallel
  `typecheck`/`test`/`lint`/`publint`/`attw`, plus a `repository` job and a `commitlint` job that lints
  the PR's commit range. Jobs share a persisted vp task cache (`node_modules/.vite/task-cache`), so the
  `build` job warms it and downstream jobs restore it and re-materialize generated dirs from cache.
- **`publint`/`attw` are scoped to what the PR touches.** `scripts/release/changed-packages.ts` maps
  the diff against the base branch to the affected publishable packages (each changed package plus its
  workspace dependents, since a dependency change can break a dependent's pack/types), and the jobs run
  `vp exec -F <those>` instead of packing all ~70. A change to a global file (root `package.json`,
  lockfile, `vite.config.ts`, …) widens back to the full gate; a change touching no publishable package
  skips them.
- **Commit messages are conventional-commit-linted** locally by the `.vite-hooks/commit-msg` hook
  (`vp exec commitlint --edit`) and in CI by the `commitlint` job.
- Release automation uses Changesets on pushes to `main` in
  `.github/workflows/release.yml`. That workflow verifies a clean build/typecheck/test + `gate:repository`,
  then scopes the pack-heavy `publint`/`attw` gates to exactly the publish set (the full `ready` already
  ran on the merge-to-main commit). Weekly Renovate proposals are prepared and partitioned by
  `.github/workflows/renovate.yml`; only the final tested passing branch enables auto-merge.
- Use `pnpm run release:version` to apply package changelog/version updates, then
  `vp run release:changelog:root` to rebuild the strict chronological root `CHANGELOG.md` before
  creating package tags.
- Generated artifacts are gitignored and reproduced on build: `platforms/tokens/src/generated/`,
  `platforms/css/style.css`, each preprocessor's static file, and web-components `src/generated/`.
  `build:all` produces them before any gate that reads them runs.

See `docs/internal/release-strategy.md` for the runbook, dist-tag mapping, prerelease flow, and npm
organization governance model.

## Weekly maintenance

TypeScript majors remain below 7 while TypeDoc's supported compiler peer range ends at 6.0.x.
Revisit the Renovate rule when TypeDoc advertises and passes support for the new compiler API;
don't treat a TypeDoc import crash as a Pantoken adapter incompatibility.

Coupled Angular runtime and compiler proposals validate atomically. The Angular adapter accepts
one maintenance version only when an explicit compiler/zone.js companion entry exists. The Jekyll
harness installs the exact validated gem in a pinned Ruby image rather than assuming a matching
Jekyll image tag exists; it compiles a consumed Sass token and checks the copied CSS independently.

The recorded candidate failures are handled as follows:

| Candidate                                                                   | Cause and disposition                                                                                                                                        |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Angular common/core/platform-browser                                        | Separate updates mixed compiler/runtime releases; atomic grouping, explicit companions, real compiler checks, and browser conformance verify the update.     |
| Vite+, Vite, Vitest/coverage, VitePress                                     | Alias routing was repaired; aliases now align, and Arabic demos use the upgraded formatter's wrapping. Real Vite builds and focused tests verify the update. |
| pnpm                                                                        | Mismatched Vite+ aliases broke task resolution; aligned aliases pass installation and the sequential workspace build with the proposed pnpm release.         |
| Bingo Stratum                                                               | Removed block type renamed to the installed BlockWithoutProps API; scaffold tests and declarations verify the update.                                        |
| Zod                                                                         | The checked React fixture boundary needs explicit type erasure; framework browser conformance verifies the update without removing runtime guards.           |
| TypeScript                                                                  | TypeDoc doesn't support the proposed compiler API; Renovate holds major 7 until upstream support exists.                                                     |
| Jekyll                                                                      | Missing per-release Docker tag and an invalid Sass assertion; exact gem builds verify both supported major families.                                         |
| PostCSS, Vite, Hugo, Angular, Astro, Bootstrap, Mintlify, TinyMCE discovery | Latest releases were younger than the five-day policy or lacked timestamps. These remain deferred, not verified or marked incompatible.                      |

`.github/workflows/renovate.yml` runs self-hosted Renovate Monday at 06:00 UTC, with a manual
dispatch for retries. One draft proposal groups dependency updates, including majors, GitHub
Actions, and the GitHub-only Instructure design-token tag. The existing five-day maturity delay
still applies. Native standalone lockfile-maintenance PRs are disabled; the coordinator refreshes
the lockfile and downstream support even on weeks without manifest bumps.

Maintenance can update an existing pnpm `devEngines.packageManager.version` to a numeric stable
version. Candidate application checks the proposed current value and preserves the package-manager
name and `onFail` policy. Preparation and publication still reject changes to scripts, package
versions, exports, and unrelated manifest fields.

`scripts/release/weekly-maintenance.ts` tests coupled candidate groups in disposable worktrees
without repository-write credentials. It runs explicit owning-adapter checks for framework bumps,
prepares frozen upstream deprecations, blesses the baseline, regenerates compatibility files, and
creates deterministic package Changesets. The final combined tree passes `vp run ready` and
`vp run check:publish`; final-head PR CI must pass again before GitHub auto-merges it.
Renovate's `renovate/weekly-maintenance` branch is proposal input only. Publication opens the passing
PR from `maintenance/weekly-passing-<proposal-sha>` so a closed or stale proposal PR cannot collide
with the authenticated publisher. A retry reuses that branch only if its tree and sole parent exactly
match the current validated result and base.

Npm adapter checks match Renovate's underlying `packageName` (falling back to `depName`), not
the local alias name. For example, `vite` aliased to Vite+ core must not send a Vite+ version to
the Vite adapter. Planning and preparation compare npm proposals with the immutable base using
structured dependency edits. Entries already at the proposed value are reported as unchanged,
not added to candidate groups, accepted upgrades, or release notes. PRs report accepted dependency
changes, unchanged base entries, and excluded failures separately. Metadata-only maintenance
doesn't require new package versions; Changesets still follow actual output and support changes.

The workflow plans immutable coupled groups, runs a clean-baseline preflight, and validates groups
in a matrix with `max-parallel: 4` and `fail-fast: false`. Each job has its own disposable worktrees
and no repository-write credentials. A rejected update is recorded as an outcome; transport,
resource, and subprocess-timeout errors fail the job instead. The baseline preflight catches
shared build/check failures before the matrix spends time classifying dependency updates.

Integration accepts only complete same-run outcomes matching the base, proposal, validator, group,
and attempt. Artifact discovery accepts a flat `result.json` when the download action extracts a
single artifact directly, or one-level per-artifact directories for multiple downloads. Both layouts
use the same bounded, no-follow descriptor validation. The newest attempt wins; duplicate attempts, missing groups, and incomplete or
infrastructure-failed outcomes block publication. It first validates the combined passing set and
bisects failures along coupled-group boundaries. Each integration trial regenerates the English API
and runs `vp run @pantoken/docs#docs:check:drift`, so untranslated generated prose is attributed to
the update group that introduced it. It then runs the full release gates once on the final accepted
set; full-gate failures still block publication rather than silently dropping checks. Failed-update
drafts use a per-run/per-attempt `maintenance/failed-updates-run-<run>-<attempt>` branch, so a closed draft from a
previous run can't collide with a later publication; the merge policy rejects that whole namespace.
The existing publisher still rejects an advanced `main` and requires final-head PR CI before
auto-merge.
Before `vp run ready`, final integration runs `vp run @pantoken/docs#docs:api:en`; docs API tests
import generated pages from `docs/api`, which are intentionally not checked into Git. This step does
not refresh the translation catalog directly, but the `ready` i18n gate rebuilds the English API POT.
That generated `l10n/docs.api.pot` is excluded from the maintenance handoff: localization catalogs
are maintained by their dedicated workflow and must not be published as a side effect of a dependency
update.

### Retry maintenance validation

After deploying this workflow, start a fresh run on `main`; rerunning an older run still uses its
older workflow definition.

Use **Re-run failed jobs** on the existing Actions run to retry infrastructure failures or a failed
integration. Completed matrix groups retain their immutable artifacts; only failed jobs need to
repeat. Artifact names include the group and run attempt, so retries cannot overwrite earlier
outcomes. Cross-run reuse is intentionally disabled. If `main` advanced or seven-day artifacts
expired, start a new workflow run to validate the new base; don't relabel old evidence as current.

Each validation job uploads command timings, immediate failure diagnostics, and any terminal group
outcome even after a step failure. A group starts with a `running` record; cancellation is not a
pass. Progress upload is best-effort if the runner itself disappears. Candidate validation has a
70-minute step budget in a 90-minute job; integration has 175 minutes in a 200-minute job, leaving
time for artifact uploads. Look at `maintenance-candidate-*` and `maintenance-diagnostics-*` when
diagnosing a timeout. No partial candidate files become a publication handoff.

Maintenance jobs set `PANTOKEN_MAINTENANCE_VALIDATION=1` to omit optional Codecov bundle-analysis
uploads from disposable builds. This avoids unauthenticated upload retries without skipping test
coverage, the full release gates, or normal PR CI bundle analysis.

Baseline and candidate recursive builds use `--concurrency-limit 1`, matching normal generation.
This prevents generators from importing workspace dependency output while another build cleans it.

Downstream support retains the current and previous released stable major. Older majors age out
even when passing; a compatibility assertion can drop the previous major early. Infrastructure
errors and missing evidence never withdraw support. Adding support gets a minor; support-floor
increases and public shim removals are breaking (minor during 0.x, major from 1.0). Compatible
dependency/output refreshes get patches; Actions-only changes do not invent package releases.

Removed upstream tokens freeze complete prior-build values separately for each theme, including
removed icon artwork. Automation does not infer replacements. Shims retire at the earlier of two
upstream minor increments or the next upstream major; existing earlier deadlines remain valid.

`scripts/release/maintenance-publication.ts` uses trusted base code to validate the bounded handoff,
immutable refs, allowed paths, and manifest invariants before pushing. Failures get individual
deduplicated issues and a separate draft containing failed updates. That draft cannot pass the
automation guard. Exact-version issues close only after matching evidence merges to `main`.

Rollout needs `RELEASE_PAT` with repository Contents, Pull requests, Issues, and workflow-update
permissions; candidate execution never receives it. Set `RELEASE_ACTOR` if the token's login
differs from the repository owner. Require `ci-gate`, `changeset-gate`, and existing security and
coverage checks, enable auto-merge, and avoid competing hosted Renovate processing. Do not grant
an administrative bypass. Verify the maintenance merge, authenticated Changesets version PR,
OIDC publish, immutable release attestations, and docs deployment request in a controlled run;
local tests and workflow linting do not prove the live GitHub event chain.

## GitHub Ruleset Setup

GitHub branch rules match the destination branch, not the PR author or source branch. Extend
the existing `main` ruleset rather than applying a blanket update/force-push restriction to
`renovate/*`, which Renovate needs to rebase.

1. Merge `.github/workflows/renovate-policy.yml` and `scripts/release/renovate-policy.ts` into
   `main` first. The policy executes trusted base-branch code, never candidate code, and posts
   the `renovate-policy` commit status directly on the current PR head SHA.
2. Open or synchronize a PR targeting `main` and wait for `Renovate merge policy` to report.
   Do not require the status before this first run; otherwise every open PR can be stranded
   waiting for a workflow that is not available on the default branch yet.
3. In repository **Settings > Rules > Rulesets**, edit the existing **main** branch ruleset.
   Keep enforcement **Active** and target **Default branch** (or `refs/heads/main`).
4. Under **Require status checks to pass**, keep `ci-gate`, `changeset-gate`, and `codecov/patch`.
   Add **renovate-policy**, selecting **GitHub Actions** as the expected source. Require branches
   to be up to date before merging. Do not select the workflow job label
   `Evaluate trusted automation policy`; the required status context is `renovate-policy`.
5. Keep **Require a pull request before merging**, **Require conversation resolution**, and
   **Squash** as the allowed merge method. Keep the global required-approval count at **0** so
   passing weekly-maintenance and Changesets PRs can auto-merge. The new policy separately requires
   approval for component follow-ups; raising the global count would block the automatic chain.
6. Preserve **Block force pushes**, **Restrict deletions**, the existing **85% code coverage** and
   **5% maximum coverage drop**, **CodeQL medium-or-higher security alerts / errors**, and
   **Code quality: errors** rules on `main`. Do not add a bot/admin bypass around these gates.
7. Leave repository **Settings > General > Allow auto-merge** enabled. Under
   **Settings > Secrets and variables > Actions > Variables**, set `RELEASE_ACTOR` and
   `RENOVATE_ACTOR` only if their token/App logins differ from the repository owner. They must
   match the real PR authors, not display names. `RENOVATE_ACTOR` otherwise inherits `RELEASE_ACTOR`.
8. Verify a normal feature PR passes, an incorrect author on a reserved automation branch fails,
   `maintenance/failed-updates` fails, and `maintenance/component-reviews` requires a human
   maintainer other than its author to approve its current commit. New commits and dismissed
   approvals must invalidate that permission; component follow-ups must have auto-merge disabled.

If the automation PAT belongs to the only human maintainer, that person cannot approve their own
component-review PR. Use a separate bot identity or another maintainer's review rather than
weakening the rule. The workflow token has read access plus commit-status write permission only;
it receives no `RELEASE_PAT` and cannot push source or publish packages. Existing rulesets remain
unchanged until an administrator follows these activation steps.

## Upstream Component Follow-Up

Weekly maintenance also produces a separate `maintenance/component-reviews` draft and deduplicated
issues for new component token families, added or changed component tokens, unresolved reference-map
changes, and token-backed custom components that need an ownership review. Value, resolved-value,
syntax, inheritance, and theme-scope changes trigger review even when the token name is stable. These
authoring tasks do not auto-merge with dependency updates. Review whether a token family represents
a real component rather than shared infrastructure before adding it under `formats/components`.
Token-backed components already in the custom-components plugin are migration candidates.
The inventory requires the generated raw Canvas and Rebrand component families; maintenance fails
explicitly if that evidence is missing or empty instead of treating it as an empty inventory.
Empty source directories aren't component records; a nonempty directory without an `index.ts` record
stops the inventory rather than being classified as an owner.
It compares the family inventory with the built baseline and flags additions and removals for review,
even when the IR contains no uniquely named tokens for that family.
Known nonmatching families route to their existing records: `BaseButton` to `button`,
`FormFieldLayout` to `form-field`, `FormFieldMessage` to `form-field-messages`, `ProgressBar` to
`progress`, `RadioInput` to `radio`, and `RatingIcon` to `rating`. Review all other consumers of a
changed family too; the destination isn't an exhaustive impact analysis.

Stable token names follow changed upstream references through the existing core resolver when
registration and target evidence agree. Ambiguous changes list their before/after references and
themes for manual mapping review. A failed version-pinned InstUI export lookup is itself reported;
automation never treats a token's existence as proof of upstream component availability.

For migrations, the draft includes an unapplied patch moving custom CSS into the canonical component
directory without generating a deprecated plugin forwarder. Remove the old plugin export, aggregate
rules, and CSS subpath as part of the reviewed migration. Verify the versioned InstUI export before
classifying a component as stable or using `@stage beta`; unavailable evidence isn't proof of
absence. Registry order, exports, focused drift tests, guides, demos, and browser verification remain
mandatory human-reviewed work before applying and merging the patch.

## Linting CSS

Root `stylelint.config.js` runs error-only core CSS rules; anchor-positioning props are ignored and
`@scope` is allowed. `lint:cssdoc` runs `@cssdoc/cli` with `--max-warnings 0` over authored CSS,
interpolated component TypeScript, and generated CSS. It uses `--no-ignore` because the generated
sheets are Git-ignored. Stylelint remains because the CLI covers doc hygiene, not the 24 core CSS
correctness rules.

## The docs site

There are three site builds, and they exist for different jobs:

| Script              | Locale API | Where it runs                   | Why                                                                                      |
| ------------------- | ---------- | ------------------------------- | ---------------------------------------------------------------------------------------- |
| `docs:build`        | English    | CI, every PR and main push      | A fast breakage check. Sets `DOCS_ROOT_LOCALE_ONLY=1`, so `<locale>/api/**` is excluded. |
| `docs:build:deploy` | All        | The `Deploy docs` workflow only | What ships. Deterministic `glossary` adapter — no AI, no network.                        |
| `docs:build:all`    | All        | Local                           | `docs:build:deploy` plus `docs:check:locales` (the parity gate).                         |

`docs:build` renders a site whose non-root locales have no API tree, so under
`DOCS_ROOT_LOCALE_ONLY=1` `config.ts` points every localized API nav link, sidebar route, and home-hero
action at the English `/api/` tree instead of a route it didn't build. Don't remove that fallback —
it's what keeps the English-only build internally consistent.

**Deploys are diff-scoped.** `Deploy docs` can run from three paths: a docs-affecting push to `main`,
the `Release` workflow's publish path via its `docs-deploy-request` marker artifact, or a manual
`workflow_dispatch`. The workflow first runs `docs/scripts/changed-pages.ts` against the selected base
ref. Page-scoped guide/API/home changes can render through `docs:build:deploy:partial`; global inputs
(VitePress config/theme, docs scripts, public assets, shared component/token/plugin sources, lockfile,
and deleted pages) fall back to the full `docs:build:deploy` route. Manual dispatches default to the
full build unless a base ref is supplied.

Partial deploy builds write VitePress output to `docs/.vitepress/partial-dist`, then overlay that onto
a restored complete `docs/.vitepress/dist` cache before preparing the deploy. If the full dist cache
is missing, a partial candidate falls back to the full docs build. The deploy workflow builds the site
itself; CI no longer uploads a `docs-site` artifact.

**The site deploys as a static site tree plus an asset bucket behind an edge router.** The
full-locale site is ~42k pages / ~138k files / ~3.8 GB, which is past the size, timeout, and
per-directory file caps of typical static hosts. The deploy workflow splits the output via
`docs/scripts/prepare-deploy.ts`, which also fails the deploy if the static tree exceeds 100,000
files or any file exceeds 25 MiB:

- **Static site tree** (`docs/.vitepress/deploy-site`): HTML pages (44 locales), root files (`sitemap.xml`, `hashmap.json`, `robots.txt`, `favicon.*`, `llms.txt`), and shadcn registry files (`/r/*`) (~43k files).
- **Asset bucket** (`docs/.vitepress/deploy-assets`): High-volume hashed client bundles (`/assets/*`) and demo assets (`/demos-assets/*`) (~95k files), synced via `docs/scripts/sync-assets.ts`. Only changed objects upload.
- **Edge router** (`docs/edge/src/index.ts`, configured by `docs/edge/wrangler.jsonc`): Routes `/assets/*` and `/demos-assets/*` to the bucket with immutable caching headers (`public, max-age=31536000, immutable`) and falls back to the static site tree for HTML and root documents. Deploy needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets; `DOCS_ASSETS_BUCKET` and `DOCS_ASSETS_UPLOAD_CONCURRENCY` are optional repo variables.

**The deploy build is memory-bound.** Three settings keep it inside a 16 GB runner, and all three
have a reason:

- `themeConfig.search.options._render` skips `<locale>/api/**`. The local-search plugin runs a
  _second_ full markdown-it pass over every page and holds one MiniSearch index per locale in memory
  for the whole build; indexing the translated API mirrors meant ~38k extra renders and ~77 MB of
  retained indexes, to produce per-locale indexes so large that opening search would have downloaded
  them.
- `buildConcurrency` (`DOCS_BUILD_CONCURRENCY`) drops from VitePress's default of 64 to 12. Every
  in-flight page holds its rendered HTML and Vue SSR context alive.
- The workflow swaps the runner's 4 GB swapfile for 24 GB. When peak RSS crosses physical memory the
  kernel OOM-killer takes out the runner _agent_, and the job reports only "the runner has received a
  shutdown signal" — no V8 heap error, no stack, no clue. Swap converts that into slow progress.

**Why the full build stays in CI.** The localized API tree is ~875 pages per locale across 44
locales — roughly 35k generated files. Those are gitignored on purpose (they were committed once and
removed), so building locally would mean either re-committing them or hand-pushing `dist`. Paying for
one full render per release in CI keeps the generated output out of git and off your machine. The
translation half is already incremental: `TranslationMemory` serves unchanged strings from
`l10n/<locale>/docs.api.po`, so a guide or API edit only re-translates what actually changed.

`docs/` is a VitePress site (`@pantoken/docs`) with two locales — `root` (English, `/…`) and `hu`
(Magyar, `/hu/…`) — a symmetric prefix swap that VitePress's default routing already handles (don't
set a custom `i18nRouting`).

- **Consumed-token types come from pantoken.** `docs/scripts/build-css-api.ts` supplies cssdoc's
  `resolveToken` hook with display types and resolved values. Color functions, including
  `color-mix()`, display as `<color>`; border-style tokens display as `<line-style>`.
  These display types don't change the IR's `@property` registration syntax.
- **Translation layer is `docs/.vitepress/i18n.ts`.** `LOCALE_THEMES[locale]` holds every localizable
  UI string (nav/sidebar labels, `editText`, the theme selector, VitePress chrome labels, and local
  search). `config.ts` expands these into per-locale `themeConfig` (search is the exception — it lives
  in the global `themeConfig.search.options.locales`). Add new UI strings here, never inline.
- **Block-level API translation.** `build-api-locales.ts` doesn't translate whole `.md` files — it
  runs `segment-markdown.ts` to split each generated page into blocks: `prose` (descriptions,
  remarks, `@example` captions, visible text nodes in HTML example fences, cssdoc table Description
  cells), `glossary` (section headings, stability-badge pills, table column labels), and `preserve`
  (non-HTML code fences, signatures, breadcrumbs, token tables). HTML example markup, attributes,
  comments, and script/style/code contents remain verbatim. Only prose carries a content key, so a
  page's prose survives the scaffolding churn (badge flips, token-value changes, signature edits) that
  used to bust a whole-file key. `glossary` blocks always go through the deterministic
  `GlossaryTranslationAdapter` (keyless, never cached); `preserve` blocks are emitted verbatim.
- **The committed cache carries the prose; CI serves it.** The translation memory
  (`docs/i18n-cache/hu.api.json`) is content-addressed and adapter-agnostic, so a claude-authored
  prose entry is served to a `glossary` build as a plain cache hit. The workflow: run
  `pnpm run docs:api:locales:claude` **locally** to author prose (a cold run is bounded to ~30–40
  batched `claude -p` calls, resumable via the memory's autosave), then commit `hu.api.json`. The
  deploy build (`docs:build:deploy`) runs the `glossary` adapter, which serves that prose from cache
  and only ever fills
  structural headings/labels. Brand-new prose that isn't cached yet passes through as English — the
  glossary **never** caches its own prose passthrough (that would permanently mask the block from a
  later claude run), so it stays a miss until claude authors it. Never wire `:claude` into CI.
- **Cognates are cached, echoes aren't.** Some translations are legitimately identical to English
  ("Interfaces" in French, "Classes" in Catalan). An identical value from a batch in which other
  units _did_ change is cached and stamped `pantoken-verbatim` in the PO catalog, so it isn't
  re-flagged and re-paid for on every run. A batch that comes back wholly unchanged still fails the
  guard — that's the shape of a silently broken adapter.
- **Approve known identity labels per locale.** `LOCALE_VERBATIM_API_PROSE` in
  `docs/scripts/refresh-api-pot.ts` records verified cognates and weekday abbreviations, so they
  don't depend on another string changing in the same batch. Never exempt all Latin-script locales:
  ordinary labels such as "Checkbox" still need translation. The targeted API catalog fixer retries
  fuzzy and unapproved source-identical entries, not just empty entries, and successful translations
  clear their fuzzy flag.
- **Running the cold pass.** Each `claude -p` call cold-starts a full agent, and the dominant cost is
  the per-call bootstrap — loading MCP servers, plugins, and project settings — not the translation
  itself (it dwarfs even a small model's inference). So the `:claude` tasks pass
  `--model claude-haiku-4-5-20251001 --strict-mcp-config --setting-sources user`: a fast model, **no
  MCP**, and user settings only (keeps auth, drops project/local hooks). That cuts each call from
  minutes to a few seconds. Override by editing the task or exporting your own
  `DOCS_TRANSLATION_COMMAND_ARGS` before a direct `node scripts/…` run (`DOCS_TRANSLATION_COMMAND`
  overrides the `claude` binary itself). Either task logs progress (`… N/M labels + prose blocks
  translated`) and saves the memory after **each** chunk, so it's resumable — a kill or crash keeps
  completed chunks and a re-run serves them from cache.
- **The cold pass is generation-bound, so it runs chunks concurrently.** Once MCP is stripped, the
  wall-clock cost is the model streaming translations, not startup — so `ClaudeCodeTranslationAdapter`
  runs up to `DOCS_TRANSLATION_CONCURRENCY` (default 5) `claude -p` calls at once. Prose is batched at
  `DOCS_TRANSLATION_BATCH_BUDGET` chars/request (default 4k) — small enough that each JSON response
  stays reliable and progress is fine-grained, with the pool hiding the per-call startup. A chunk that
  errors is logged and skipped (its blocks stay uncached and retry next run), never sinking the whole
  run. Raise concurrency for more speed if you're not rate-limited; lower the budget if a run trips the
  per-item fallback (the model dropping a key from a large response).
- **Every call is bounded by `DOCS_TRANSLATION_TIMEOUT_MS` (default 120000).** A CLI that wedges
  without exiting used to stall a locale indefinitely (the run appears to stop mid-file list); the
  timed-out chunk is now killed, logged, and skipped, and its strings retry on the next run. Raise it
  for a slow model or big batch budget.
- **Scope a run with `DOCS_TRANSLATION_LOCALE`.** A locale tag (`hu`), a tier name from
  `i18n.config.json`'s `locales.tiers` (`primary` → `en-AU en-CA en-GB hu`, `secondary` → the rest),
  or a comma/space-separated mix of both (`DOCS_TRANSLATION_LOCALE="primary,ga"`). A `-` prefix
  subtracts — `"-ga"` is every locale but Irish, `"primary,-hu"` is the primary tier without
  Hungarian. Unset means every locale. An unrecognized entry, or a selection that resolves to nothing
  (a tier with no docs locale like `source`, or `"hu,-hu"`), throws rather than building an empty
  directory. Honored by `build-api-locales.ts` and `translate-guide-po.ts`.
- **Scope a guide translation with `DOCS_TRANSLATION_FILE`.** Pass one or more comma/space-separated
  guide paths relative to `docs/` (for example, `DOCS_TRANSLATION_FILE=guide/components.md`) when a
  force run should repair only selected hand-written guides. Paths are validated against the guide
  source file list, and unknown values throw rather than silently running every guide. Combine with
  `DOCS_TRANSLATION_LOCALE` and `DOCS_TRANSLATION_FORCE=1` for a single-file retry.

## Translation drift: what blocks a merge

Every drift checker in the repo reports through one shared policy, embedded in `i18n.config.json` at the repo
root. A checker no longer decides its own exit code — it hands findings to a `DriftReporter`
(`tools/translation-adapters/src/drift-policy.ts`), which resolves a severity per finding and returns
the exit code.

- **`block`** fails the job, so `ci-gate` blocks the merge.
- **`warn`** reports the finding as a GitHub annotation on the PR diff plus a job-summary table, and
  exits clean.
- **`off`** drops the finding entirely.

Severity is a `(surface, locale-tier)` matrix. Tiers are named locale groups matched in declaration
order, so a specific tier must precede the `"*"` catch-all; patterns use the same syntax as a
`VerbatimPolicy` (exact tag, `"prefix*"` glob, or `"*"`). This matters because a hard gate's cost
scales with locale count — blocking every surface across ~90 locales means no English string lands
until every translation does.

| Surface        | Checker                                | What it covers                                                      |
| -------------- | -------------------------------------- | ------------------------------------------------------------------- |
| `ui.strings`   | `@pantoken/web-components#check:drift` | `src/i18n.json` → `l10n/<locale>/ui.strings.po` (via `i18n-engine`) |
| `cli.scaffold` | `@pantoken/scaffold#check:drift`       | `l10n/<locale>/cli.scaffold.po` (via `i18n-engine`)                 |
| `cli.ai`       | `@pantoken/ai#check:drift`             | `l10n/<locale>/cli.ai.po` (via `i18n-engine`)                       |
| `docs.guides`  | `docs:check:drift`                     | `docs/guide/*.md` → `l10n/<locale>/docs.guides.po` whole-file units |
| `docs.api`     | `docs:check:drift`                     | generated API segments → `l10n/<locale>/docs.api.po`                |
| `docs.home`    | `docs:check:drift`                     | translatable `docs/index.md` frontmatter (hero, actions, features)  |
| `docs.chrome`  | `docs:check:drift`                     | `.vitepress/i18n.json` → `l10n/<locale>/docs.chrome.po`             |
| `docs.demos`   | `docs:check:drift`                     | `demos/*/i18n.json` → `l10n/<locale>/docs.demos.po`                 |
| `docs.parity`  | `docs:check:locales`                   | structural locale-tree parity                                       |

didn't run, not that a translator is behind.
The committed default: **every configured locale blocks on translation drift.** A missing source key,
translation, or structural parity gap fails the build. `docs.parity` blocks for every locale because
`docs:build:all` runs `docs:api:locales` before it, so a gap there means a generator didn't run.

A surface the config doesn't name inherits `fallback`, which is tier-aware — so a checker's brand-new
surface id still blocks on English before anyone edits the policy.

Two escape hatches:

- `I18N_DRIFT_STRICT=1` still escalates an explicitly configured `warn` to `block` (it never
  resurrects an `off`). `vp run i18n:check:drift:strict` remains a compatibility alias for the
  complete blocking audit.
- `I18N_CONFIG=/path/to/i18n.config.json` swaps the configuration file.

CI wiring: the `i18n-drift` job runs `vp run gate:i18n` when catalog, source, or policy paths change;
that gate generates the English API tree and checks every surface. `gate:i18n` also runs before npm
publishing. AI translation is never wired into CI; fill drift locally with `vp run i18n:translate`.

### Repair all drift with one command

Run `vp run i18n:drift:fix` to prepare current English sources and templates, translate
outstanding units, render localized content, and verify that no drift remains. Copilot is the
default; `i18n:drift:fix:copilot`, `i18n:drift:fix:claude`, and `i18n:drift:fix:agy` select a provider
explicitly. That provider applies to every translation surface, including docs, TinyMCE, and layouts.
The task leaves changes uncommitted; review and commit the updated catalogs and tracked output.

The repair prepares the English API tree before translating it and renders locales from that same
source snapshot. It also repairs stale templates and missing or stale generated locale files.
It doesn't disable checks, approve fuzzy entries without translation, or force retranslation of
valid catalog entries. Existing locale exclusions and disabled checks keep their policy meaning.

Each translation pass is followed by a fresh drift check. Only remaining units are retried, with
at most three passes, stopping early if no findings are resolved. Provider process failures stop
the task immediately. Completed translations persist, and unresolved findings are saved with exact
unit selectors in `.i18n/drift-fix.remaining.json`. An incomplete repair exits nonzero rather than
asking you to alternate between translation commands. Success requires zero remaining findings,
including advisory drift, plus catalog validation and structural parity.

For a smaller repair, pass `--surfaces docs.api` (or a comma-separated list) to the task. This checks
and repairs only the selected surfaces; its success message names that scope. Selecting
`docs.parity` also selects the docs translation surfaces needed to rebuild the locale trees.
Running the full task again on an unchanged, repaired tree must make no provider calls.

To translate only homepage frontmatter and regenerate localized home pages, run
`vp run @pantoken/docs#docs:home:locales:claude` (or `:agy` / `:copilot`). The aggregate
`docs:locales:translate` commands select the same provider for the homepage as for other surfaces.
Homepage synchronization honors `DOCS_TRANSLATION_LOCALE`, `DOCS_TRANSLATION_UNITS`, and
`DOCS_TRANSLATION_FORCE`, reports each locale's translation counts, and fails if entries remain
untranslated rather than silently rendering English fallback.

API drift requires active, reviewed catalog entries; obsolete and fuzzy translations don't count.
The API fixer reports incomplete or unavailable selected units as an error so they can be retried.
It preserves code-shaped declarations marked verbatim in the generated template instead of sending
them to a translation provider.

`translate` re-extracts a space's `l10n/<space>.pot` from its source before merging, so a newly added
key reaches the PO catalogs without a separate step, and `check` reports a stale template as drift in
its own right. Run `vp run i18n:extract` when you want to refresh a template without spending
translation credits. A messages space has no generic render step — the owning package's `generate`
script rebuilds its locale bundles from the PO catalogs.

`i18n translate` takes four narrowing options: `--locale <tag>` and `--tier <tier>` limit which
locales run, `--provider <profile>` picks a `provider.profiles` entry (`copilot`, `agy`, `claude`)
for the command, model, and effort, `--concurrency <n>` bounds parallel provider calls, and `--force`
retranslates entries that already have a translation. `I18N_TRANSLATION_COMMAND` and
`I18N_TRANSLATION_COMMAND_ARGS` still override whatever `--provider` resolves.

## Publishing the create-pantoken-app skill

`packages/scaffold/skills/create-pantoken-app/SKILL.md` is the one canonical source, staged into two
places by tasks in `docs/.vitepress/config.ts`:

- `stage-create-pantoken-app-skill.ts` → `docs/public/create-pantoken-app.md`, served by the main
  docs site at `pantoken.app/create-pantoken-app.md`.
- `stage-create-pantoken-app-domain.ts` → `ai/create-pantoken-app-site/` (a git submodule pointing at
  [`thedannywahl/create-pantoken-app`](https://github.com/thedannywahl/create-pantoken-app)), whose
  static-site deployment serves the same content at the domain root `create.pantoken.app` — a
  URL-hack shortcut so an agent CLI can fetch the skill without the `/create-pantoken-app.md` path.

Both tasks only stage the local working tree. The submodule is a separate GitHub repo, so publishing
a skill update to `create.pantoken.app` needs a commit + push inside it. `.github/workflows/
publish-create-pantoken-app.yml` automates this: on every push to `main` that touches
`packages/scaffold/skills/create-pantoken-app/**`, it re-runs the staging script, commits+pushes the
submodule if changed, then opens a PR that bumps the submodule pointer in this repo. It needs a repo secret
`CREATE_PANTOKEN_APP_PAT` (a fine-grained PAT scoped to just `thedannywahl/create-pantoken-app`,
Contents: Read and write — the default `GITHUB_TOKEN` can't push to a different repo); without it
the workflow warns and skips the push instead of failing. The pointer PR uses `RELEASE_PAT` when
available so CI runs automatically; otherwise it uses `GITHUB_TOKEN`, and its checks must be run
manually before merging.

To do the same thing manually (e.g. testing a change before it's merged, or if the secret isn't set
yet):

```sh
vp exec node docs/scripts/stage-create-pantoken-app-domain.ts
cd ai/create-pantoken-app-site
git commit -am "sync create-pantoken-app skill"
git push
```

Then, in the main repo, commit the submodule's new pinned commit (`git add
ai/create-pantoken-app-site && git commit`) so the two stay in lockstep.

## The cssdoc integration

pantoken consumes `@cssdoc/*` from **npm** (catalog entries; consumers use `catalog:`), not a local
workspace link. `docs/scripts/build-css-api.ts` is a thin wrapper: it builds pantoken's `resolveToken`
(syntax + value + local vars) and `resolveDemo` hooks, then calls `@cssdoc/typedoc`'s `emitCssApi`,
and keeps the `unknownReferences` drift guard. All page/index/sidebar rendering lives in
`@cssdoc/markdown`. The live `<div class="css-example">` preview is pantoken's own
`@pantoken/typedoc-plugin-live-example`, kept out of `@cssdoc/markdown` so the upstream stays generic.

**Catalog gotcha:** cssdoc packages reference `catalog:` deps; if cssdoc adds a new one, pantoken's
catalog must carry it too, or install fails with `ERR_PNPM_CATALOG_ENTRY_NOT_FOUND_FOR_SPEC`.

## The nested-`vp`-spawn limitation

Under `vpr docs:dev`, VitePress runs _under_ `vp`. Any `vp run …` / `vp pack` spawned from **inside**
that process dies with `Failed to spawn process: Invalid argument (os error 22)` on a cache miss. A
direct `node scripts/x.ts` is unaffected. So:

- The docs orchestrator's `upstream[].build` uses `["node","scripts/generate.ts"]` (cwd = the package
  dir), not a nested `vp run`.
- The CSS-API node runs `["node","scripts/build-css-api.ts"]` (cwd `docs`).
- `@pantoken/web-components`' `register()` bundle genuinely needs `vp pack` (which also can't nest), so
  it's not in the live orchestrator — rebuild it in a separate top-level shell
  (`vpr @pantoken/web-components#build`); `outputWatchPaths` on its `dist` bridges the change into HMR.

A `vp run X && vp run Y` chain _inside_ a package.json script is fine — that's a top-level
script-runner context, not a spawn from within the running VitePress process.
