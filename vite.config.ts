import { defineConfig } from "vite-plus";

export default defineConfig({
  test: {
    // Reads FC_NUM_RUNS to adjust fast-check iteration counts without changing test source.
    // Default: 100 (fast). Stress runs (vp run property:stress): 10 000.
    setupFiles: ["./scripts/quality/fast-check-setup.ts"],
    // Keep coverage workers within the CPU/memory budget shared with the ready task DAG.
    maxWorkers: 2,
    // Default (5000ms) is too tight for a full-suite local run (277 files) where module transform/
    // import contends for CPU; slower CI/gh runners need the same headroom.
    testTimeout: 20_000,
    include: [
      "packages/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "formats/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "platforms/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "renderers/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "bundlers/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "design/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "ai/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "plugins/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "tools/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "docs/**/*.{test,spec}.?(c|m)[jt]s?(x)",
      "scripts/**/*.{test,spec}.?(c|m)[jt]s?(x)",
    ],
    coverage: {
      provider: "v8",
      // text-summary for humans, lcov for Codecov, json for `fallow health --coverage`.
      reporter: ["text-summary", "lcov", "json"],
      include: [
        "packages/*/src/**",
        "formats/*/src/**",
        "platforms/*/src/**",
        "renderers/*/src/**",
        "bundlers/*/src/**",
        "design/*/src/**",
        "ai/*/src/**",
        "plugins/*/*/src/**",
        "tools/*/src/**",
        "tools/*/*.ts",
        "scripts/**/*.ts",
        // Build/docs tooling brought under coverage (specific files, not a broad glob, so untested
        // siblings don't drag the floor). These are the high-complexity scripts now unit-tested so
        // their CRAP reflects real coverage rather than a worst-case zero.
        "formats/*/scripts/{fonts,generate}.ts",
        "formats/components/scripts/audit-accessibility.ts",
        "docs/scripts/{accessibility-evidence,translation-memory,api-translation,build-api-locales,build-css-api,changed-pages,check-locale-drift,segment-markdown,style-api-badges}.ts",
        "docs/scripts/lib/scope-components.ts",
        "renderers/web-components/src/locales/**",
        "renderers/web-components/src/i18n.ts",
        "renderers/web-components/src/locale-bundle.ts",
        "renderers/web-components/src/lib/{locales,runtime}.ts",
        "renderers/web-components/scripts/build-bundles.ts",
      ],
      exclude: [
        "**/*.{test,spec}.?(c|m)[jt]s?(x)",
        "**/tests/**",
        "**/generated/**",
        "**/dist/**",
        "**/*.config.*",
        "**/*.d.ts",
        // Ships as raw source for the consumer's Vue compiler; V8's parser can't instrument SFCs.
        "plugins/vitepress/side-bar-toggle/src/SidebarToggle.vue",
        // Data files and raw snippets, not executable code — nothing for v8 to instrument.
        "**/*.html",
        "**/*.json",
        // Type-only package — no runtime statements to cover, so it can't meet an 85% floor.
        "packages/model/**",
      ],
      // Hard coverage floor (grade-A number). Vitest fails the run below these; codecov.yml enforces
      // the same 85% project + patch in CI. Branches sit at 70 (85% branch coverage isn't realistic
      // across I/O and DOM code); statements/functions/lines hold the 85 line.
      thresholds: { statements: 85, branches: 70, functions: 85, lines: 85 },
    },
  },
  staged: {
    "*": "vp check --fix",
    "*.md": "vp exec markdownlint-cli2",
    // Stylelint fixes CSS; cssdoc then gates its documentation comments.
    "*.css": "vp exec stylelint --fix && vp exec cssdoc lint --max-warnings 0",
  },
  fmt: {
    overrides: [{ files: ["**/*.jsonc"], options: { trailingComma: "none" } }],
    // Generated TypeDoc API reference (including per-locale copies) is never hand-edited and is
    // rebuilt by `docs:build`; oxfmt's markdown formatter isn't idempotent on the escaped generic-type
    // angle brackets TypeDoc emits in signature lines (e.g. `` `Readonly`\<`Record`\<`string`,
    // `string`\>\> ``) — each pass through `vp check --fix` (including the `staged` pre-commit hook)
    // duplicated more `>` characters into already-committed locale API docs. Excluded the same way
    // `.markdownlint-cli2.yaml` already excludes this tree.
    // `ai/create-pantoken-app-site` is a separate git submodule (github.com/thedannywahl/
    // create-pantoken-app): its `index.html` is plain-text skill content wearing an `.html`
    // extension only so the static host resolves it as the directory index, not real markup to format.
    // A2UI catalog copies are generated from the exhaustive component contracts and checked by
    // generate-a2ui-catalog.ts; formatting them independently would invalidate that check.
    ignorePatterns: [
      ".entire/settings.json",
      "docs/api/**",
      "docs/*/api/**",
      "ai/create-pantoken-app-site/**",
      "ai/pantoken-ai/catalogs/pantoken-v1.json",
      "renderers/web-components/src/generated/a2ui-catalog.json",
      "docs/.vitepress/theme/generated/a2ui-catalog.json",
      "docs/public/a2ui/catalog.json",
    ],
  },
  lint: {
    jsPlugins: [
      { name: "vite-plus", specifier: "vite-plus/oxlint-plugin" },
      // TSDoc has no oxlint-native equivalent; these two ESLint plugins run through oxlint's
      // ESLint-compatible JS-plugin bridge. Neither needs type information or a custom parser.
      { name: "tsdoc", specifier: "eslint-plugin-tsdoc" },
      { name: "tsdoc-require-2", specifier: "eslint-plugin-tsdoc-require-2" },
    ],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    options: { typeAware: true, typeCheck: true },
    ignorePatterns: ["**/coverage/**", "**/dist/**"],
    overrides: [
      {
        // Every exported declaration needs a doc comment (tsdoc-require-2/require) and comments must
        // be valid TSDoc (tsdoc/syntax, honouring tsdoc.json). Tests, generated output, and
        // declaration files are exempt.
        files: ["**/*.ts", "**/*.tsx", "**/*.mts", "**/*.cts"],
        excludeFiles: [
          "**/*.test.ts",
          "**/*.test.tsx",
          "**/*.test.mts",
          "**/*.test.cts",
          "**/*.spec.ts",
          "**/*.spec.tsx",
          "**/*.spec.mts",
          "**/*.spec.cts",
          "**/tests/**",
          "**/generated/**",
          "**/dist/**",
          "**/*.d.ts",
        ],
        rules: { "tsdoc/syntax": "error", "tsdoc-require-2/require": "error" },
      },
      {
        // `scripts/` trees are invoked as `node script.ts`, and Node's strip-only type removal
        // can't rewrite a TS parameter property into a field assignment — it's a runtime
        // SyntaxError that both typecheck and the (transpiling) test runner miss, so it only
        // surfaces in CI. Package sources and tests are bundled or transpiled, where the syntax is
        // fine, so the ban is scoped to the files Node parses directly.
        files: ["**/scripts/**/*.ts", "**/scripts/**/*.mts"],
        rules: { "typescript/parameter-properties": "error" },
      },
    ],
  },
  run: {
    cache: true,
    tasks: {
      // `ready:all` is a task DAG, not a serial `&&` chain: `build:all` runs once, then the independent
      // gates fan out concurrently. `command: "true"` makes it a pure aggregator whose only job is to
      // pull its `dependsOn` (the root `ready` script is `vp run ready:all` — a task and a package.json
      // script may not share a name). Everything that needs generated output funnels through `build:all`,
      // the single generation path, so no two nodes run the component codegen at once. Serialize the
      // recursive build as well: concurrently replayed task outputs can invalidate another package's
      // workspace dependency while its generator is importing it.
      "build:all": {
        command: "vp run -r --concurrency-limit 1 build",
      },
      "check:all": {
        command: "node docs/scripts/site-themes.ts && vp check",
        dependsOn: ["build:all"],
      },
      "test:all": {
        command: "vp run -r test",
        dependsOn: ["build:all"],
      },
      // Coverage run for Codecov + fallow health; needs generated output like the plain test run.
      "test:coverage": {
        command: "vp test --coverage",
        dependsOn: ["build:all"],
      },
      "test:a2ui": {
        command: "vp run @pantoken/a2ui-conformance#check:browser",
        dependsOn: ["build:all"],
      },
      "validate:generated:only": {
        command: "vp run @pantoken/validate-generated#validate",
        dependsOn: ["build:all"],
      },
      "lint:markdown": {
        command: 'vp exec markdownlint-cli2 "**/*.md"',
      },
      // Workspace/catalog consistency + internal-version alignment. Pure manifest read, no build dep.
      "check:manypkg": {
        command: "vp exec manypkg check",
      },
      // On-demand dependency vulnerability scan via the bundled Snyk CLI (devDependency, so every
      // contributor gets it from `pnpm install` — a Snyk account/`snyk auth` is still needed to run).
      // NOT in `ready:all`: it needs auth + network, which CI and fresh clones lack. Run
      // `pnpm run security:snyk` (or `vp run snyk:scan`); `vp exec snyk monitor` to track over time.
      // Task name differs from the `security:snyk` package.json script — vp forbids the two matching.
      "snyk:scan": {
        command:
          "vp exec snyk test --all-projects --severity-threshold=medium --exclude=generated,dist",
      },
      // Snyk Code (SAST) gate. Snyk has no GitHub App on this repo, so CI can't run it — the pre-push
      // hook runs this instead (see .vite-hooks/pre-push) and it's here for on-demand runs. The wrapper
      // blocks on findings but skips gracefully when Snyk isn't authenticated. NOT in `ready:all`: it
      // needs `snyk auth` + network, which CI and fresh clones lack. Task name differs from the
      // `security:code` package.json script — vp forbids the two matching.
      "snyk:code": {
        command: "vpx scripts/quality/snyk-code-gate.ts",
      },
      // Fallow gate: dead-code = error, health = grade A, duplicates = thresholded. Needs generated
      // output (build:all) so the CSS-codegen sources and workspace graph resolve.
      "health:fallow": {
        command: "vpx scripts/quality/fallow-health-gate.ts",
        dependsOn: ["build:all"],
      },
      "ready:all": {
        command: "true",
        dependsOn: [
          "check:all",
          // Coverage run (not the plain test run) so the 85% threshold floor is enforced in `ready`.
          "test:coverage",
          "lint:css",
          "lint:cssdoc",
          "validate:generated:only",
          "gate:compatibility",
          "gate:target-compatibility",
          "lint:markdown",
          "check:manypkg",
          "health:fallow",
        ],
      },
      // The upstream-upgrade pipeline. `upgrade:check` is the drift gate — it fails when the committed
      // baseline doesn't match the current build, so a bump must be blessed in the same change. It's kept
      // OUT of `ready:all` (a routine core-output change would trip it and force a baseline re-commit) and
      // gated instead by the paths-filtered `upstream-drift` CI job, which fires only on a pin change.
      // `upgrade:bless` accepts a reviewed bump (and refuses if a removed token lacks a ledger entry).
      "upgrade:check": {
        command: "vp run @pantoken/upstream-diff#diff",
        dependsOn: ["build:all"],
      },
      "upgrade:bless": {
        command: "vp run @pantoken/upstream-diff#bless",
        dependsOn: ["build:all"],
      },
      // Writer/gate pair for the consumer compatibility manifest, mirroring sync:/gate:repository.
      // `gate:compatibility` is cheap and correct on every PR (compatibility.json changes only when the
      // pins or the consumer set change), so it joins `ready:all`; `sync:compatibility` regenerates it.
      "sync:compatibility": {
        command: "vpx scripts/release/generate-compatibility.ts",
        dependsOn: ["build:all"],
      },
      "gate:compatibility": {
        command: "vpx scripts/release/check-compatibility.ts",
        dependsOn: ["build:all"],
      },
      "gate:target-compatibility": {
        command: "vpx scripts/release/check-target-compatibility.ts",
      },
      // Networked downstream release monitoring belongs in the scheduled workflow, not ready:all.
      "downstream:check": {
        command: "vpx scripts/release/check-target-releases.ts",
      },
      "downstream:test": {
        command: "vpx scripts/release/downstream.ts test",
      },
      "downstream:bless": {
        command: "vpx scripts/release/downstream.ts bless",
      },
      // CSS/cssdoc linting needs `@pantoken/components`'s generated sheets (`src/generated/_records.css`,
      // the cssdoc sibling-record provider, and the `generated/*.css` sheets). They depend on `build:all`
      // rather than `@pantoken/components#generate` directly so generation happens exactly once, through
      // the same node `check:all`/`test:all` wait on — otherwise, under the parallel `ready` DAG, this
      // task and `build:all`'s internal build would regenerate concurrently into the same files.
      "lint:css": {
        command:
          'vp exec stylelint "renderers/web-components/src/**/*.css" "formats/components/src/{components,utilities,rules}/*.css" "formats/components/generated/*.css" "plugins/pantoken/*/generated/*.css"',
        dependsOn: ["build:all"],
      },
      "lint:cssdoc": {
        command:
          'vp exec cssdoc lint --no-ignore --max-warnings 0 "renderers/web-components/src/**/*.css" "formats/components/src/{components,utilities,rules}/**/*.{css,ts}" "plugins/pantoken/{custom-components,layouts}/src/**/*.css" "formats/components/generated/*.css" "plugins/pantoken/*/generated/*.css"',
        dependsOn: ["build:all"],
      },
      // ── Property-based testing ────────────────────────────────────────────────────────────────
      // `vp test` already runs property tests at 100 iterations (the fast default); that is part of
      // `test:coverage` in `ready:all`. `property:stress` runs only the property test files with
      // 10 000 iterations per property — used by the weekly `property.yml` CI workflow and for
      // on-demand deep checks before a release. `FC_NUM_RUNS` is read by
      // `scripts/quality/fast-check-setup.ts`, which is wired as a Vitest `setupFiles` entry.
      "property:stress": {
        command: 'FC_NUM_RUNS=10000 vp test "property.test" --reporter=verbose',
        dependsOn: ["build:all"],
      },
      // Convenience alias matching the security: namespace convention.
      "security:property:stress": {
        command: "vp run property:stress",
      },
      // i18n locale bundle management. translate is local-only (AI credentials required);
      // check:drift asserts committed caches are current (CI-safe, no network).
      // Catalog extraction: rewrites each l10n/*.pot from its source. `translate` does this on its
      // own now; these tasks exist to refresh a POT without spending translation credits.
      "ui:extract": {
        command: "vp run @pantoken/web-components#extract",
        cache: false,
      },
      "tinymce:extract": {
        command: "vp run @pantoken/tinymce#extract",
        cache: false,
      },
      "layouts:extract": {
        command: "vp run @pantoken/plugin-layouts#extract",
        cache: false,
      },
      "cli:extract": {
        command: "vp run @pantoken/scaffold#extract && vp run @pantoken/ai#extract",
        cache: false,
      },
      // docs.api is extracted by its own build script (it needs the TypeDoc tree built first).
      "docs:extract": {
        command: [
          "node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json extract docs.home",
          "node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json extract docs.chrome",
          "node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json extract docs.demos",
          "node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json extract docs.guides",
        ].join(" && "),
        cache: false,
      },
      "i18n:extract": {
        command: "true",
        dependsOn: [
          "ui:extract",
          "tinymce:extract",
          "layouts:extract",
          "cli:extract",
          "docs:extract",
        ],
        cache: false,
      },
      // UI (web-components) string localization.
      "ui:translate": {
        command: "vp run @pantoken/web-components#translate",
        cache: false,
      },
      "ui:translate:agy": {
        command: "vp run @pantoken/web-components#translate:agy",
        cache: false,
      },
      "ui:translate:copilot": {
        command: "vp run @pantoken/web-components#translate:copilot",
        cache: false,
      },
      "ui:translate:force": {
        command: "vp run @pantoken/web-components#translate:force",
        cache: false,
      },
      "ui:translate:force:agy": {
        command: "vp run @pantoken/web-components#translate:force:agy",
        cache: false,
      },
      "ui:translate:force:copilot": {
        command: "vp run @pantoken/web-components#translate:force:copilot",
        cache: false,
      },
      // TinyMCE string localization.
      "tinymce:translate": {
        command: "vp run @pantoken/tinymce#translate",
        cache: false,
      },
      "tinymce:translate:agy": {
        command: "vp run @pantoken/tinymce#translate:agy",
        cache: false,
      },
      "tinymce:translate:copilot": {
        command: "vp run @pantoken/tinymce#translate:copilot",
        cache: false,
      },
      "tinymce:translate:force": {
        command: "vp run @pantoken/tinymce#translate:force",
        cache: false,
      },
      "tinymce:translate:force:agy": {
        command: "vp run @pantoken/tinymce#translate:force:agy",
        cache: false,
      },
      "tinymce:translate:force:copilot": {
        command: "vp run @pantoken/tinymce#translate:force:copilot",
        cache: false,
      },
      // Layouts (plugins/pantoken/layouts) string localization.
      "layouts:translate": {
        command: "vp run @pantoken/plugin-layouts#translate",
        cache: false,
      },
      "layouts:translate:agy": {
        command: "vp run @pantoken/plugin-layouts#translate:agy",
        cache: false,
      },
      "layouts:translate:copilot": {
        command: "vp run @pantoken/plugin-layouts#translate:copilot",
        cache: false,
      },
      "layouts:translate:force": {
        command: "vp run @pantoken/plugin-layouts#translate:force",
        cache: false,
      },
      "layouts:translate:force:agy": {
        command: "vp run @pantoken/plugin-layouts#translate:force:agy",
        cache: false,
      },
      "layouts:translate:force:copilot": {
        command: "vp run @pantoken/plugin-layouts#translate:force:copilot",
        cache: false,
      },
      // Docs locale translation (both claude and agy variants).
      "docs:translate": {
        command: "vp run @pantoken/docs#docs:locales:translate",
        cache: false,
      },
      "docs:translate:agy": {
        command: "vp run @pantoken/docs#docs:locales:translate:agy",
        cache: false,
      },
      "docs:translate:copilot": {
        command: "vp run @pantoken/docs#docs:locales:translate:copilot",
        cache: false,
      },
      "docs:translate:force": {
        command: "vp run @pantoken/docs#docs:locales:translate:force",
        cache: false,
      },
      "docs:translate:force:agy": {
        command: "vp run @pantoken/docs#docs:locales:translate:agy:force",
        cache: false,
      },
      "docs:translate:force:copilot": {
        command: "vp run @pantoken/docs#docs:locales:translate:copilot:force",
        cache: false,
      },
      // CLI (scaffold and ai) string localization.
      "cli:translate": {
        command: "vp run @pantoken/scaffold#translate && vp run @pantoken/ai#translate",
        cache: false,
      },
      "cli:translate:agy": {
        command: "vp run @pantoken/scaffold#translate:agy && vp run @pantoken/ai#translate:agy",
        cache: false,
      },
      "cli:translate:copilot": {
        command:
          "vp run @pantoken/scaffold#translate:copilot && vp run @pantoken/ai#translate:copilot",
        cache: false,
      },
      "cli:translate:force": {
        command: "vp run @pantoken/scaffold#translate:force && vp run @pantoken/ai#translate:force",
        cache: false,
      },
      "cli:translate:force:agy": {
        command:
          "vp run @pantoken/scaffold#translate:force:agy && vp run @pantoken/ai#translate:force:agy",
        cache: false,
      },
      "cli:translate:force:copilot": {
        command:
          "vp run @pantoken/scaffold#translate:force:copilot && vp run @pantoken/ai#translate:force:copilot",
        cache: false,
      },
      // Umbrella tasks for all translation domains.
      "i18n:translate": {
        command: "true",
        dependsOn: [
          "ui:translate",
          "tinymce:translate",
          "layouts:translate",
          "docs:translate",
          "cli:translate",
        ],
        cache: false,
      },
      "i18n:translate:agy": {
        command: "true",
        dependsOn: [
          "ui:translate:agy",
          "tinymce:translate:agy",
          "layouts:translate:agy",
          "docs:translate:agy",
          "cli:translate:agy",
        ],
        cache: false,
      },
      "i18n:translate:copilot": {
        command: "true",
        dependsOn: [
          "ui:translate:copilot",
          "tinymce:translate:copilot",
          "layouts:translate:copilot",
          "docs:translate:copilot",
          "cli:translate:copilot",
        ],
        cache: false,
      },
      // Bypasses every domain's translation-memory cache — retranslates and overwrites everything,
      // even already-cached content. Use after fixing an adapter bug or a bad translation; see
      // DOCS_TRANSLATION_FORCE / I18N_TRANSLATION_FORCE in the respective translation pipelines.
      "i18n:translate:force": {
        command: "true",
        dependsOn: [
          "ui:translate:force",
          "tinymce:translate:force",
          "layouts:translate:force",
          "docs:translate:force",
          "cli:translate:force",
        ],
        cache: false,
      },
      // Same as i18n:translate:force but routed through the agy adapter wrapper.
      "i18n:translate:force:agy": {
        command: "true",
        dependsOn: [
          "ui:translate:force:agy",
          "tinymce:translate:force:agy",
          "layouts:translate:force:agy",
          "docs:translate:force:agy",
          "cli:translate:force:agy",
        ],
        cache: false,
      },
      // Same as i18n:translate:force but routed through the copilot adapter wrapper.
      "i18n:translate:force:copilot": {
        command: "true",
        dependsOn: [
          "ui:translate:force:copilot",
          "tinymce:translate:force:copilot",
          "layouts:translate:force:copilot",
          "docs:translate:force:copilot",
          "cli:translate:force:copilot",
        ],
        cache: false,
      },
      // CI-safe drift checks for the UI and CLI i18n domains. Every configured translation gap is
      // blocking now that the locale catalogs are complete. Docs drift needs the generated EN API
      // tree and is included in the all-surface task below.
      "i18n:check:drift": {
        command:
          "vp run @pantoken/translation-adapters#build && vp run @pantoken/i18n-engine#build && vp run @pantoken/web-components#check:drift && vp run @pantoken/tinymce#check:drift && vp run @pantoken/plugin-layouts#check:drift && vp run @pantoken/scaffold#check:drift && vp run @pantoken/ai#check:drift",
      },
      "i18n:drift:fix": {
        command: "vpx scripts/i18n-drift-fix.ts --provider copilot",
        dependsOn: ["build:all"],
        cache: false,
      },
      "i18n:drift:fix:claude": {
        command: "vpx scripts/i18n-drift-fix.ts --provider claude",
        dependsOn: ["build:all"],
        cache: false,
      },
      "i18n:drift:fix:agy": {
        command: "vpx scripts/i18n-drift-fix.ts --provider agy",
        dependsOn: ["build:all"],
        cache: false,
      },
      "i18n:drift:fix:copilot": {
        command: "vpx scripts/i18n-drift-fix.ts --provider copilot",
        dependsOn: ["build:all"],
        cache: false,
      },
      // Generate the local, git-ignored language coverage report. Keep this uncached so the report
      // always reflects the current PO catalogs and policy configuration.
      "i18n:coverage": {
        command:
          "vp run @pantoken/i18n-engine#build && node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json stats --html",
        cache: false,
      },
      // Keep the local HTML coverage dashboard synchronized while translation jobs update catalogs.
      "i18n:coverage:watch": {
        command:
          "vp run @pantoken/i18n-engine#build && node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json stats --html --watch",
        cache: false,
      },
      // Every read-only catalog-backed i18n surface at once, including docs translations. The docs
      // check uses an existing generated API tree when one is present; it must not regenerate the
      // tree or rewrite `l10n/docs.api.pot`. Structural locale parity remains part of the docs build,
      // which already generates all locale trees before checking them.
      "i18n:check:drift:all": {
        command:
          "node tools/i18n-engine/bin/i18n.mjs --config i18n.config.json lint && vp run i18n:check:drift && vp run @pantoken/docs#docs:check:drift",
        cache: false,
      },
      // Backward-compatible alias for the complete blocking drift sweep.
      "i18n:check:drift:strict": {
        command: "I18N_DRIFT_STRICT=1 vp run i18n:check:drift:all",
        cache: false,
      },
      // Publishing validates the complete English API tree; TypeDoc alone does not include CSS API
      // pages, so CSS generation must finish before the drift check refreshes its source catalog.
      "gate:i18n": {
        command:
          "vp run @pantoken/docs#docs:api:en:build && vp run @pantoken/docs#docs:api:css && vp run i18n:check:drift:all",
        dependsOn: ["build:all"],
      },
      "i18n:bundles:build": {
        command: "vp run @pantoken/web-components#generate",
        dependsOn: ["build:all"],
      },
      "changeset:add": {
        command: "vpx changeset",
        cache: false,
      },
      "release:status": {
        command: "vpx changeset status --verbose",
      },
      "release:coverage": {
        command: "vpx scripts/release/check-changeset-coverage.ts",
      },
      // Driven by the changesets action (.github/workflows/release.yml): `version` opens/updates the
      // Version Packages PR, `publish` ships it via the npm CLI (not `changeset publish`, which shells out
      // to pnpm, whose OIDC token exchange is broken). The script prints `New tag:` lines the action turns
      // into git tags + GitHub releases. See scripts/release/publish-npm.ts. NOTE: CI runs the publish
      // script with plain `node`, NOT `vp run release:publish` — the `vp run` launcher scrubs the
      // `ACTIONS_ID_TOKEN_REQUEST_*` env vars npm needs for OIDC. This task stays for local/manual runs.
      // Bump versions AND refresh the fallow regression baseline so each release re-bases the floor
      // (the changesets action commits both into the Version PR). fallow runs as a direct bin — never
      // a nested `vp` — and `|| true` keeps its non-zero "findings present" exit from failing the
      // version step; it still writes fallow-baseline.json. fallow writes that JSON unformatted, and
      // changesets can emit changelog lines with trailing whitespace, so `vp fmt` both afterwards —
      // otherwise the Version PR can fail the `vp check` format gate on generated files.
      // Assumes build already ran (release.yml).
      "release:version": {
        command:
          'vpx changeset version && (node_modules/.bin/fallow dead-code --save-regression-baseline fallow-baseline.json || true) && vp fmt "**/CHANGELOG.md" fallow-baseline.json',
      },
      "release:publish": {
        command: "vpx scripts/release/publish-npm.ts",
      },
      "release:pre:enter": {
        command: "vpx changeset pre enter next",
      },
      "release:pre:exit": {
        command: "vpx changeset pre exit",
      },
      // The publish gate. `check:publish` → `gate:publish`, which fans out the three publish-correctness
      // checks: repository metadata (needed for npm OIDC provenance — a missing `repository.url` silently
      // breaks it), publint, and attw. publint/attw pack each package, so they wait on `build:all`;
      // `gate:repository` is a pure manifest read with no build dependency.
      "gate:repository": {
        command: "vpx scripts/release/check-repository-metadata.ts",
      },
      // Writer counterpart to `gate:repository`: stamps the canonical npm metadata onto every
      // publishable package.json. Run after adding a package; the gate then keeps it correct.
      "sync:repository": {
        command: "vpx scripts/release/sync-repository-metadata.ts",
      },
      "gate:publint": {
        command:
          'vp exec -F "./packages/**" -F "./formats/**" -F "./platforms/**" -F "./renderers/**" -F "./bundlers/**" -F "./design/**" -F "./ai/**" -F "./plugins/**" -F "./tools/**" publint',
        dependsOn: ["build:all"],
      },
      "gate:attw": {
        command:
          'vp exec -F "./packages/**" -F "./formats/**" -F "./platforms/**" -F "./renderers/**" -F "./bundlers/**" -F "./design/**" -F "./ai/**" -F "./plugins/**" -F "./tools/**" attw --pack --profile strict --no-emoji --ignore-rules no-resolution cjs-resolves-to-esm',
        dependsOn: ["build:all"],
      },
      "gate:publish": {
        command: "true",
        dependsOn: ["gate:repository", "gate:publint", "gate:attw", "gate:i18n"],
      },
      // Root convenience alias so `vp run scaffold:dev <platform>` works from anywhere in the repo;
      // args pass through to the underlying package task. See packages/scaffold/scripts/scaffold-dev.ts.
      "scaffold:dev": {
        command: "vp run @pantoken/scaffold#scaffold:dev",
        cache: false,
      },
    },
  },
});
