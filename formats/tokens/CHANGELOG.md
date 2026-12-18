# CHANGELOG

## 0.9.0

### Minor Changes

- 264f682: Preserve Lucide and Feather license notices in standalone icon-bearing stylesheets and browser bundles.
- 264f682: Upgrade to Instructure design tokens v3.0.0, update resolved token values and icons, retain removed GlobalNav tokens and Lucide icons as deprecated shims, and retire the previously deprecated --instui-component-pill-padding-vertical token at its v3 deadline.

### Patch Changes

- 264f682: chore: bump design tokens to v2.6.0

  Updated component token mappings to align with instructure-design-tokens v2.6.0.

- 264f682: Include Lucide and Feather notices in generated native icon assets.
- 264f682: Include the Lucide and Feather license notices with packages that distribute icon artwork.

## 0.8.4

### Patch Changes

- 2784dba: @pantoken/drupal: verified 10.6.18, 10.6.21, 11.3.2, 11.4.12; support starts at 10.6.18.

  @pantoken/markdown-it: verified 14.0.0, 14.1.1, 14.2.0, 14.3.2, 14.3.3, 15.0.2, 15.0.3; support starts at 14.0.0.

  @pantoken/mui: verified 7.0.0, 7.3.11, 9.0.0, 9.4.0, 9.5.0; support starts at 7.0.0.

  @pantoken/panda: verified 1.12.1, 1.12.2, 2.0.0, 2.1.1, 2.2.0, 2.5.0; support starts at 1.12.1.

  @pantoken/postcss: verified 8.0.0, 8.0.9, 8.1.14, 8.2.15, 8.3.11, 8.4.49, 8.5.28, 8.5.29, 8.5.32; support starts at 8.0.0.

  @pantoken/react-markdown: verified 9.1.0, 10.1.0; support starts at 9.1.0.

  @pantoken/react: verified 19.3.0, 19.3.1; support starts at 19.3.0.

  @pantoken/shadcn: verified 4.3.3, 4.3.5; support starts at 4.3.3.

  @pantoken/storybook: verified 8.6.14, 8.6.19; support starts at 8.6.14.

  @pantoken/svelte: verified 4.2.20, 5.57.1, 5.57.2, 5.57.3; support starts at 4.2.20.

  @pantoken/tailwind: verified 4.0.17, 4.1.18, 4.2.4, 4.3.3, 4.3.5; support starts at 4.0.17.

  @pantoken/vue: verified 3.0.0, 3.5.43, 3.5.45; support starts at 3.0.0.

  @pantoken/webpack: verified 5.61.0, 5.76.0, 5.90.0, 5.111.1, 5.112.2; support starts at 5.61.0.

  @pantoken/wordpress: verified 6.6, 6.7, 6.8, 6.9, 6.9.11, 7.0, 7.1.2, 7.1.3, 7.1.4; support starts at 6.6.

  Update @codemirror/autocomplete to ^6.20.3.

  Update @codemirror/view to ^6.43.14.

  Update @codspeed/vitest-plugin to ^6.0.1.

  Update @commitlint/cli to ^21.2.3.

  Update @commitlint/config-conventional to ^21.2.3.

  Update @lucide/lab to ^0.12.0.

  Update @shikijs/langs to ^4.5.0.

  Update @shikijs/themes to ^4.5.0.

  Update @shikijs/types to ^4.5.0.

  Update @types/node to ^26.6.5.

  Update @vscode/vsce to ^4.0.0.

  Update @vue/server-renderer to ^3.5.44.

  Update CodSpeedHQ/action to v5.6.3.

  Update actions/setup-node to v7.

  Update actions/upload-artifact to v7.

  Update arkregex to ^0.0.14.

  Update commander to ^15.0.0.

  Update core-js to ^3.50.0.

  Update fallow to ^3.33.1.

  Update github/codeql-action to v4.39.3.

  Update happy-dom to ^21.0.0.

  Update juice to ^12.2.0.

  Update lucide to ^1.57.0.

  Update markdown-it to >=14.0.0 <=15.0.3.

  Update markdown-it to ^15.0.2.

  Update markdownlint-cli2 to ^0.24.0.

  Update mermaid to ^12.0.0.

  Update node to 26.

  Update ossf/scorecard-action to v2.5.0.

  Update oxc-minify to ^0.157.0.

  Update pnpm/setup to v3.1.2.

  Update postcss to >=8.0.0 <=8.5.32.

  Update postcss to ^8.5.30.

  Update renovatebot/github-action to v46.3.12.

  Update sass to ^1.105.1.

  Update shiki to ^4.5.0.

  Update simple-icons to ^16.35.0.

  Update snyk to ^1.1308.1.

  Update style-dictionary to ^5.6.1.

  Update stylelint to ^18.0.0.

  Update tailwindcss to >=4.0.17 <=4.3.5.

  Update tinybench to ^6.2.2.

  Update tinymce to ^8.10.0.

  Update tinymce-i18n to 26.11.2.

  Update typedoc-plugin-markdown to ^4.14.0.

  Update unist-util-visit to ^5.1.0.

  Update voidzero-dev/setup-vp to v1.22.0.

  Update vscode-languageclient to ^11.0.0.

  Update vscode-languageserver to ^11.0.0.

  Update vue to ^3.5.44.

  Update webpack-sources to ^3.6.0.

## 0.8.3

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0

## 0.8.2

### Patch Changes

- c91395a: Upgrade InstUI to 11.7.10 and bless the unchanged token/icon content with updated ui-icons provenance. Promote Card to `@pantoken/components` with the official `base`/`nested` variants and container-width sizing, while retaining the custom-components CSS and `cardRules` APIs as deprecated aliases. Keep Card's existing localized API pages and translations, migrating their stylesheet imports without retranslation; mark locale-specific identical API prose as verbatim to avoid repeat translation attempts. Update scaffold guidance and the Next compatibility record.
- c91395a: Include the 13 new Lucide 1.57.0 icons and synchronize the reviewed upstream baseline.

## 0.8.1

### Patch Changes

- ba4f28b: Update the recorded InstUI source to 11.7.8 and verify the Next.js adapter against the new release. Refresh the upstream baseline for Lucide 1.52.0, including 12 added icons and updated nut, nut-off, and wifi-cog glyphs. InstUI token and icon content is unchanged.

## 0.8.0

### Minor Changes

- 962c640: Vendor instructure-design-tokens v2.1.0, including segmented-control tokens and updated rebrand interaction colors. Record the reviewed upstream drift baseline.

## 0.7.0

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

## 0.6.0

### Minor Changes

- f475012: Ship the complete canonical Lucide icon catalog alongside Instructure's custom icons. Custom glyphs
  continue to win same-name collisions, token provenance now records the direct Lucide version, and
  `@pantoken/icons` exports `lucideIcons` and `customIcons` views in addition to the unified `icons`
  collection.
- f475012: Upgrade the vendored Instructure UI sources to 11.7.7. Add the canonical `ai-spinner` icon and AI Spinner variants, including `variant="ai"` and `variant="ai-on-color"` on the web component. Mark Spinner as requiring icon CSS in the CDN capability manifest.
- f475012: Upgrade the vendored Instructure design tokens to v2.0.0 and retire the six compatibility shims whose upstream removal milestones were reached.

## 0.5.0

### Minor Changes

- 23c9ffb: Record malformed color modifiers in the syntax issue ledger and require an explicit reviewed rewrite before generation succeeds.

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0

## 0.4.0

### Minor Changes

- 1bbe6c6: Upgrade the vendored Instructure sources to design tokens v1.9.0 and InstUI 11.7.6. The token IR now includes the new pastel and pill contracts, with alert and pill implementations aligned to the upstream spacing, sizing, color, and typography changes. Banner continues to use its hand-authored behavior while consuming the upstream pastel-backed banner tokens. The core icon reader supports the updated InstUI Lucide export format, and removed upstream tokens and icons are recorded through the compatibility ledger.

## 0.3.2

### Patch Changes

- db34dec: fix(core): keep upstream token assets available to `buildTokens`

  The core build now leaves the upstream design-token loader external so its bundled `tokensStudio` assets resolve from the installed dependency. This restores semantic and component tokens when the tokens package regenerates its vendored IR.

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

## 0.3.1

### Patch Changes

- 7d964ee: Align button, banner, and Pendo button styling with the BaseButton component tokens, add the button-group wrapper gap, and temporarily rewrite secondary and tertiary button light-mode tokens to the current Figma values while preserving the existing dark-mode values.
- 7d964ee: chore: upgrade to Instructure UI 11.7.5

  Bump `@instructure/ui-icons` and related `@instructure/ui-*` packages (heading, text, link, list, table, view, img, alerts) from 11.7.4 to 11.7.5. This patch release adds two new custom icons (`user-round-star`, `venetian-mask-stem`), fixes accessibility/prop-level issues in components (Checkbox toggle, TextInput/Select, InlineSVG), and includes ref-plumbing fixes for Transition-wrapped components. No token removals or deprecations; all downstream packages regenerated successfully via the upgrade pipeline.

- 63e06cb: Build workspace dependencies before running token generation so the token-syntax export is available during docs and package builds.
- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2

## 0.3.0

### Minor Changes

- 8aa88bb: Bump `@instructure/instructure-design-tokens` from `v1.5.0` to `v1.8.0`.

  - New dedicated `--instui-component-card-*` tokens (border-radius, padding, background, nested-border,
    and breakpoints) replace the legacy `--instui-component-shared-tokens-*card*` variables the custom
    `card` component previously used. `card`'s `lg` breakpoint moves from 684px (42.75rem) to 640px
    (40rem) to match the new dedicated `--instui-component-card-breakpoint-lg` value — a visible sizing
    change at that breakpoint.
  - New `banner` custom component (`@pantoken/plugin-custom-components`), backed by the new
    `--instui-component-banner-*` tokens: `-size-relaxed`/`-size-compact`, `-color-violet`/`-color-sea`,
    and a `-variant-ai` gradient fill, plus an icon swatch and close-button placement.
  - New `--instui-component-tag-lead-element-label` spacing token (not yet consumed by `tag`).
  - New `--instui-color-background-pastel-{violet,sea}` semantic colors (feed the new `banner` tokens).
  - `rebrandLight`'s `interactive.action.secondary.{base,hover,active}` colors were recolored upstream
    (flows through automatically; no code change).
  - Retired two deprecation-ledger shims whose `removeIn` milestone (`design-tokens@v1.6.0`) was reached:
    `--instui-component-truncate-text-line-height` (the `truncate` utility now references its replacement,
    `--instui-line-height-paragraph-base`, directly) and `--instui-component-badge-notification-z-index`
    (the real upstream token has returned with a proper `<integer>` `@property` syntax, so the frozen
    shim is no longer needed).

- 8aa88bb: Retire two deprecation shims that passed their removeIn window:

  - --instui-component-truncate-text-line-height
  - --instui-component-badge-notification-z-index

  This aligns deprecations with the current upstream contract and unblocks the upstream-drift gate.

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
  - @pantoken/model@0.3.1

## 0.2.4

### Patch Changes

- e6c0d3b: The token generator no longer fails the build on a syntax mismatch covered by `formats/tokens/known-syntax-issues.json` — it patches the value (to the entry's `rewriteValue`, or the `unset` CSS-wide keyword by default) and warns instead. The ledger self-maintains on every generator run: entries that stop reproducing are dropped, and newly discovered mismatches are appended for review via the committed file's git diff.
- e6c0d3b: `known-syntax-issues.json` entries can now declare `supplemental` tokens to add to the IR alongside a patched value, for upstream bugs that squash two properties into one bad string (e.g. `--instui-component-text-content-quote-font-weight: "Medium Italic"` now also emits `--instui-component-text-content-quote-font-style: italic`). `@pantoken/utils`' token syntax validator also gains a real `font-style` property mapping. The component CSS/utilities and `base.css` that hand-authored a `500`/`italic` literal fallback for the broken token now reference it directly.
- e6c0d3b: Add `syntaxMismatches` to `@pantoken/utils/token-syntax`: validates a resolved token's value against the real CSS grammar for the property its name implies (via `css-tree`'s `mdn-data`-backed lexer), catching upstream data corruption a value-shape sniff alone would miss. It's a separate entry point (not the main `@pantoken/utils` barrel) because `css-tree` isn't Node-free — bundling it into a browser/SSR graph breaks its runtime JSON require. `@pantoken/tokens`' generator now fails the build on a mismatch (e.g. a `font-weight` token holding a non-numeric string) and warns on a token name with no modeled CSS property.

## 0.2.3

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.

## 0.2.2

### Patch Changes

- Updated dependencies [8391068]
  - @pantoken/model@0.3.0

## 0.2.1

### Patch Changes

- 424f57a: Export internal helpers in the token generate script so they can be unit-tested. No change to the generated token output.

## 0.2.0

### Minor Changes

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

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/model@0.2.0

## 0.1.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/model@0.1.1

## 0.1.0

### Added

- Initial release of @pantoken/tokens.
