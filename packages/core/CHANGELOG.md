# CHANGELOG

## 0.6.8

### Patch Changes

- 264f682: chore: bump design tokens to v2.6.0

  Updated component token mappings to align with instructure-design-tokens v2.6.0.

- 264f682: Upgrade to Instructure design tokens v3.0.0, update resolved token values and icons, retain removed GlobalNav tokens and Lucide icons as deprecated shims, and retire the previously deprecated --instui-component-pill-padding-vertical token at its v3 deadline.
- 264f682: Update the InstUI icon dependency to 11.7.11.
- 264f682: Update the InstUI icon dependency to 11.7.12.
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/utils@1.5.0
  - @pantoken/plugin-kit@0.3.11

## 0.6.7

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/plugin-kit@0.3.10

## 0.6.6

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/utils@1.4.3
  - @pantoken/plugin-kit@0.3.9

## 0.6.5

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2
  - @pantoken/plugin-kit@0.3.8

## 0.6.4

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/plugin-kit@0.3.7
  - @pantoken/utils@1.4.1

## 0.6.3

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0
  - @pantoken/plugin-kit@0.3.6

## 0.6.2

### Patch Changes

- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0
  - @pantoken/plugin-kit@0.3.5

## 0.6.1

### Patch Changes

- 962c640: Preserve nested color channels in native token resolution, advertise only iOS for UIKit Swift output, and add mise-managed SwiftPM scaffolding and native checks.
- Updated dependencies [962c640]
  - @pantoken/utils@1.2.1
  - @pantoken/plugin-kit@0.3.4

## 0.6.0

### Minor Changes

- 626ffc1: Tokens Studio colour modifiers (`alpha` / `lighten` / `darken`) now keep their `var()` origin
  instead of being flattened to a hex. `@pantoken/core` emits the modifier as a CSS expression —
  `color-mix(in srgb, var(--…) 20%, transparent)`, `hsl(from var(--…) h s calc(…))` — and records the
  old flattened literal on the new `Token.flatValue`.

  This fixes derived brand colours that could never follow a custom theme colour. A secondary
  button's hover and active backgrounds (upstream: `lighten`/`darken` over the brand token) resolved
  to literals like `#4d7eb333` that matched no primitive step, so `@pantoken/plugin-custom-theme-colors`
  had nothing to re-point and they stayed navy under every `[data-pantoken-color]` scope — in both
  schemes, and on `.instui-button.-color-secondary` and `.instui-button.-color-secondary.-toggle`
  alike. They now resolve through the primitive the scope already overrides.

  Emitters that need a real colour rather than a CSS expression are unaffected: the shared resolver in
  `@pantoken/utils` (`makeResolver` / `resolveTokens`) prefers `flatValue`, so the native lineage,
  Figma, swatches, and the preprocessor formats keep emitting exactly the same literals as before.

  The `unknownReferences` drift check now accepts `--instui-*` properties declared in the stylesheet
  itself, so plugin-owned custom properties can be referenced without being mistaken for missing IR
  tokens.

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/utils@1.2.0
  - @pantoken/plugin-kit@0.3.3

## 0.5.0

### Minor Changes

- f475012: Ship the complete canonical Lucide icon catalog alongside Instructure's custom icons. Custom glyphs
  continue to win same-name collisions, token provenance now records the direct Lucide version, and
  `@pantoken/icons` exports `lucideIcons` and `customIcons` views in addition to the unified `icons`
  collection.

### Patch Changes

- f475012: Upgrade the vendored Instructure UI sources to 11.7.7. Add the canonical `ai-spinner` icon and AI Spinner variants, including `variant="ai"` and `variant="ai-on-color"` on the web component. Mark Spinner as requiring icon CSS in the CDN capability manifest.
- Updated dependencies [f475012]
  - @pantoken/utils@1.1.0
  - @pantoken/plugin-kit@0.3.2

## 0.4.0

### Minor Changes

- 23c9ffb: Validate and resolve Tokens Studio alpha, darken, and lighten modifiers into concrete IR colors.
- 23c9ffb: Support Tokens Studio darken and lighten modifiers that use the CIE LCH color space.

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/plugin-kit@0.3.1
  - @pantoken/utils@1.0.3

## 0.3.1

### Patch Changes

- 1bbe6c6: Upgrade the vendored Instructure sources to design tokens v1.9.0 and InstUI 11.7.6. The token IR now includes the new pastel and pill contracts, with alert and pill implementations aligned to the upstream spacing, sizing, color, and typography changes. Banner continues to use its hand-authored behavior while consuming the upstream pastel-backed banner tokens. The core icon reader supports the updated InstUI Lucide export format, and removed upstream tokens and icons are recorded through the compatibility ledger.

## 0.3.0

### Minor Changes

- db34dec: fix(core): keep the GitHub-only design-tokens dependency out of downstream consumers

  `buildTokens` moved off the main `@pantoken/core` entry onto a new `@pantoken/core/build` subpath.
  It was the only export needing `@instructure/instructure-design-tokens` (a `github:`-protocol,
  "exotic" dependency), but every consumer of the main entry — including `platforms/{android,compose,
  flutter,rust,swift}` via `@pantoken/pantoken` — pulled it in transitively, since the package bundled
  to a single file. That made the exotic dependency a subdependency for anyone installing
  `create-pantoken-app` or `@pantoken/pantoken`, which pnpm's `blockExoticSubdeps` policy rejects
  (`ERR_PNPM_EXOTIC_SUBDEP`).

  `@instructure/instructure-design-tokens` also moved from `dependencies` to `devDependencies` on
  `@pantoken/core`, so published consumers no longer see it at all. In-repo callers of `buildTokens`
  (`@pantoken/tokens`'s generator) now import it from `@pantoken/core/build`.

  **Breaking:** `import { buildTokens } from "@pantoken/core"` no longer works — use
  `import { buildTokens } from "@pantoken/core/build"` instead. All other exports are unchanged.

### Patch Changes

- db34dec: fix(core): keep upstream token assets available to `buildTokens`

  The core build now leaves the upstream design-token loader external so its bundled `tokensStudio` assets resolve from the installed dependency. This restores semantic and component tokens when the tokens package regenerates its vendored IR.

## 0.2.9

### Patch Changes

- 7d964ee: chore: upgrade to Instructure UI 11.7.5

  Bump `@instructure/ui-icons` and related `@instructure/ui-*` packages (heading, text, link, list, table, view, img, alerts) from 11.7.4 to 11.7.5. This patch release adds two new custom icons (`user-round-star`, `venetian-mask-stem`), fixes accessibility/prop-level issues in components (Checkbox toggle, TextInput/Select, InlineSVG), and includes ref-plumbing fixes for Transition-wrapped components. No token removals or deprecations; all downstream packages regenerated successfully via the upgrade pipeline.

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2
  - @pantoken/utils@1.0.2
  - @pantoken/plugin-kit@0.3.0

## 0.2.8

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/utils@1.0.1
  - @pantoken/model@0.3.1
  - @pantoken/plugin-kit@0.2.7

## 0.2.7

### Patch Changes

- Updated dependencies [aaf4751]
- Updated dependencies [aaf4751]
  - @pantoken/utils@1.0.0
  - @pantoken/plugin-kit@0.2.6

## 0.2.6

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/utils@0.5.0
  - @pantoken/plugin-kit@0.2.5

## 0.2.5

### Patch Changes

- Updated dependencies [90ce910]
  - @pantoken/utils@0.4.0
  - @pantoken/plugin-kit@0.2.4

## 0.2.4

### Patch Changes

- Updated dependencies [db834de]
  - @pantoken/utils@0.3.0
  - @pantoken/plugin-kit@0.2.3

## 0.2.3

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2
  - @pantoken/utils@0.2.6

## 0.2.2

### Patch Changes

- f97aeb6: `buildTokens({ includeIcons: false })` now skips the icon-plugin stage instead of running it against token-only plugins.

  This removes noisy "has no \"icons\" hook" warnings in token-only builds and tests while keeping token hooks unchanged.

## 0.2.1

### Patch Changes

- Updated dependencies [2b814bd]
  - @pantoken/plugin-kit@0.2.1

## 0.2.0

### Minor Changes

- 8391068: **Breaking (minor/beta)**: Plugin hook contexts are now data-only to enable Worker thread
  serialisation.

  - `TokenHookContext` drops the `define` helper; plugins import `defineToken` from
    `@pantoken/model` (or `@pantoken/core` for CSS-syntax inference).
  - `IconHookContext` changes from `{ add, resolve }` to `{ icons, theme }` where `icons` is
    a lightweight list of already-registered icon names. The `icons` hook now returns
    `IconEntry[] | void` instead of mutating via `add`.
  - `@pantoken/model` exports a new zero-dependency `defineToken(input): Token` helper.
  - `@pantoken/plugin-kit` exports `SandboxedPluginEntry`, `isSandboxed`, and `runPluginHook`
    for running individual plugin hooks in an isolated Worker thread (`sandbox: 'thread'`)
    or child process with `--permission` flags (`sandbox: 'process'`).
  - All four first-party pantoken plugins migrated to the new context API.
  - `extendPlugin` icons composition now merges returned `IconEntry[]` arrays.

### Patch Changes

- 8391068: Validate plugin hook output at the IR boundary in `runTokenPlugins` and
  `runIconPlugins`. Token names are checked against the CSS custom property
  pattern; invalid names are dropped with a warning. `<image>` tokens from
  plugins have their SVG data-URI sanitized through `sanitizeSvg`. Plugin-
  contributed `IconEntry.svg` values are sanitized before being encoded into
  the IR. Both layers are needed: `@pantoken/icons` sanitizes at decode time
  (vendored IR), this sanitizes at encode time (plugin output).
- Updated dependencies [8391068]
- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/plugin-kit@0.2.0
  - @pantoken/utils@0.2.5

## 0.1.6

### Patch Changes

- Updated dependencies [0306bf4]
  - @pantoken/utils@0.2.4
  - @pantoken/plugin-kit@0.1.5

## 0.1.5

### Patch Changes

- 2e5bb88: Integrate fast-check property-based testing framework to replace jazzer.js fuzzer infrastructure.
- 2e5bb88: Refactor shapeToPathData function to reduce cyclomatic complexity by extracting SVG shape conversion logic into separate helper functions.
- Updated dependencies [2e5bb88]
  - @pantoken/utils@0.2.3
  - @pantoken/plugin-kit@0.1.4

## 0.1.4

### Patch Changes

- 424f57a: Internal code-quality baseline: dead-code removal, behavior-preserving refactors of oversized/complex functions, TSDoc coverage on exported symbols, and expanded test coverage to the new 85% floor. No API or behavior changes.

## 0.1.3

### Patch Changes

- e099a51: Upgrade to Instructure UI 11.7.4 and design tokens v1.5.0, and add a reusable upgrade pipeline.

  - **`@pantoken/tokens`** re-vendors from `@instructure/instructure-design-tokens` v1.5.0 (now pinned to
    a release tag) and `@instructure/ui-icons` 11.7.4 — 52 new icons, a renamed icon, a new
    `badge-primary-text-color` token, and a smaller `badge-size`. Adds a `./meta` export exposing the
    vendored provenance (the design-tokens ref + commit and the ui-icons version), and reshapes the
    `./raw` provenance to match. Bakes in token deprecation shims so dropped upstream tokens keep
    resolving.
  - **`@pantoken/plugin-deprecations`** (new) emits lifecycle-aware compatibility shims for dropped
    upstream tokens from a hand-authored ledger — either a `var()` forward or a frozen last-known value —
    tracking when each was deprecated and the upstream minor that will remove it.
  - **`@pantoken/model`** adds the `DeprecationEntry` / `DeprecationLedger` types and a `deprecated`
    field on `TokenMeta`.
  - **`@pantoken/core`** tolerates lucide-react's `.js` → `.mjs` ESM layout so an `@instructure/ui-icons`
    bump can't break icon ingestion.

  Deprecated this release (kept as working shims until design-tokens v1.6.0 is adopted):
  `--instui-component-truncate-text-line-height` (forwards to `--instui-line-height-paragraph-base`; the
  upstream Truncate v2 no longer sets line-height) and `--instui-component-badge-notification-z-index`
  (frozen to `1`; dropped upstream with no replacement).

- Updated dependencies [e099a51]
  - @pantoken/model@0.2.0
  - @pantoken/plugin-kit@0.1.3
  - @pantoken/utils@0.2.2

## 0.1.2

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/model@0.1.1
  - @pantoken/plugin-kit@0.1.2
  - @pantoken/utils@0.2.1

## 0.1.1

### Patch Changes

- Updated dependencies [c8b956d]
  - @pantoken/utils@0.2.0
  - @pantoken/plugin-kit@0.1.1

## 0.1.0

### Added

- Initial release of @pantoken/core.
