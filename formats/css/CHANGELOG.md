# CHANGELOG

## 0.5.0

### Minor Changes

- 264f682: Upgrade to Instructure design tokens v3.0.0, update resolved token values and icons, retain removed GlobalNav tokens and Lucide icons as deprecated shims, and retire the previously deprecated --instui-component-pill-padding-vertical token at its v3 deadline.

### Patch Changes

- 264f682: Preserve Lucide and Feather license notices in standalone icon-bearing stylesheets and browser bundles.
- 264f682: Include the Lucide and Feather license notices with packages that distribute icon artwork.
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/utils@1.5.0
  - @pantoken/tokens@0.9.0
  - @pantoken/plugin-kit@0.3.11

## 0.4.9

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/plugin-kit@0.3.10
  - @pantoken/tokens@0.8.4

## 0.4.8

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

- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/utils@1.4.3
  - @pantoken/plugin-kit@0.3.9

## 0.4.7

### Patch Changes

- af2a649: Build runtime and development workspace dependencies before CSS generation so docs startup can restore missing plugin outputs.
- af2a649: Apply system color schemes, contrast preferences, and reduced transparency automatically. Preserve explicit scheme pins and theme palettes, keep nested theme aliases local, strengthen boundaries for more contrast, reduce decorative shadows for less contrast, and retain slider focus in forced colors.
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2
  - @pantoken/tokens@0.8.3
  - @pantoken/plugin-kit@0.3.8

## 0.4.6

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/tokens@0.8.3
  - @pantoken/plugin-kit@0.3.7
  - @pantoken/utils@1.4.1

## 0.4.5

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0
  - @pantoken/tokens@0.8.2
  - @pantoken/plugin-kit@0.3.6

## 0.4.4

### Patch Changes

- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0
  - @pantoken/tokens@0.8.2
  - @pantoken/plugin-kit@0.3.5

## 0.4.3

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1

## 0.4.2

### Patch Changes

- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/utils@1.2.1
  - @pantoken/plugin-kit@0.3.4

## 0.4.1

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/utils@1.2.0
  - @pantoken/tokens@0.7.0
  - @pantoken/plugin-kit@0.3.3

## 0.4.0

### Minor Changes

- f475012: Support several pantoken themes and color schemes in one document.

  Theme blocks are now keyed to `data-pantoken-theme` on any element rather than `:root`, so theming is
  a property of a subtree instead of the page. New `@pantoken/css/properties.css` and
  `@pantoken/css/scope.css` split the document-global `@property` registrations from the per-theme
  declarations, and `[data-pantoken-scheme]` forcing blocks let a light subtree sit beside a dark one.

  The new `@pantoken/scope` package resolves the theme, scheme, and color in effect for any element by
  walking its ancestors, and lets an embedded app declare its own scope — with its own persisted state,
  its own frame messages, and an optional hard boundary — so two pantoken instances on a page no longer
  overwrite each other.

### Patch Changes

- f475012: Emit every generated CSS entry exposed by the package exports so properties, scope, and scheme styles are included in published packages.
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/tokens@0.6.0
  - @pantoken/utils@1.1.0
  - @pantoken/plugin-kit@0.3.2

## 0.3.11

### Patch Changes

- 23c9ffb: Use resolved modifier-bearing colors directly in component, CSS, and Pendo output.
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/tokens@0.5.0
  - @pantoken/plugin-kit@0.3.1
  - @pantoken/utils@1.0.3

## 0.3.10

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0

## 0.3.9

### Patch Changes

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2

## 0.3.8

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/utils@1.0.2
  - @pantoken/plugin-kit@0.3.0

## 0.3.7

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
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

- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/utils@1.0.1
  - @pantoken/model@0.3.1
  - @pantoken/plugin-kit@0.2.7
  - @pantoken/tokens@0.3.0

## 0.3.6

### Patch Changes

- Updated dependencies [aaf4751]
- Updated dependencies [aaf4751]
  - @pantoken/utils@1.0.0
  - @pantoken/tokens@0.2.4
  - @pantoken/plugin-kit@0.2.6

## 0.3.5

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/utils@0.5.0
  - @pantoken/plugin-kit@0.2.5

## 0.3.4

### Patch Changes

- Updated dependencies [90ce910]
  - @pantoken/utils@0.4.0
  - @pantoken/plugin-kit@0.2.4
  - @pantoken/tokens@0.2.3

## 0.3.3

### Patch Changes

- Updated dependencies [db834de]
  - @pantoken/utils@0.3.0
  - @pantoken/plugin-kit@0.2.3
  - @pantoken/tokens@0.2.3

## 0.3.2

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2
  - @pantoken/tokens@0.2.3
  - @pantoken/utils@0.2.6

## 0.3.1

### Patch Changes

- 47f3275: abstract component interactions into shared package

## 0.3.0

### Minor Changes

- 231680f: Add generated theme-specific token sheets for CDN usage, including a rebrand light-only variant and canvas/canvas-high-contrast lean/full outputs.

  The generator now emits these files and the package exports map exposes them under `dist/` paths for direct CDN linking.

## 0.2.8

### Patch Changes

- 658021f: `@property` at-rules are now flattened to plain `--name: value` declarations in the generated `style.css` and `style.lean.css`, reducing bundle size. The CSS Typed OM registration semantics are removed; consumers who rely on typed transitions or `@starting-style` against these properties should opt out by removing `@pantoken/plugin-css-minify` from their generate step.

## 0.2.7

### Patch Changes

- 2b814bd: Restore elevation and focus-outline foundation variables in the docs site's custom multi-theme token sheet.
- Updated dependencies [2b814bd]
  - @pantoken/plugin-kit@0.2.1
  - @pantoken/tokens@0.2.2

## 0.2.6

### Patch Changes

- Updated dependencies [8391068]
- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/plugin-kit@0.2.0
  - @pantoken/utils@0.2.5
  - @pantoken/tokens@0.2.2

## 0.2.5

### Patch Changes

- Updated dependencies [0306bf4]
  - @pantoken/utils@0.2.4
  - @pantoken/plugin-kit@0.1.5
  - @pantoken/tokens@0.2.1

## 0.2.4

### Patch Changes

- Updated dependencies [2e5bb88]
  - @pantoken/utils@0.2.3
  - @pantoken/tokens@0.2.1
  - @pantoken/plugin-kit@0.1.4

## 0.2.3

### Patch Changes

- Updated dependencies [424f57a]
  - @pantoken/tokens@0.2.1

## 0.2.2

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
  - @pantoken/model@0.2.0
  - @pantoken/plugin-kit@0.1.3
  - @pantoken/utils@0.2.2

## 0.2.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/model@0.1.1
  - @pantoken/plugin-kit@0.1.2
  - @pantoken/tokens@0.1.1
  - @pantoken/utils@0.2.1

## 0.2.0

### Minor Changes

- c8b956d: # CDN distribution: lean token sheet, component-icons, and web-component drop-ins

  Publish the files the CDN combine URLs (and the docs picker) point at:

  - **`@pantoken/css`** — new `style.lean.css` export: the full sheet minus the
    `--instui-icon-*` glyph set (~22.5 KB gzip vs ~140 KB), the recommended CDN
    foundation. Both sheets now carry the elevation + focus-outline custom
    properties. Adds a runtime dependency on `@pantoken/utils`.
  - **`@pantoken/components`** — new `component-icons.css` export (the ~11 icons the
    component sheets reference), so a per-component CDN load resolves its icons
    against the lean sheet. The elevation + focus-outline custom properties are no
    longer defined in `components.css`/`base.css` — they now ship in the token
    sheet, so load a token sheet alongside the component CSS (already required for
    all other tokens). Adds a runtime dependency on `@pantoken/utils`.
  - **`@pantoken/web-components`** — `register(target, { only })` registers a subset
    of elements (nested dependencies pulled in automatically); new
    `dist/web-components.iife.js` `<script>` drop-in. The `foundationCss` export and
    its auto-injected `<style>` are removed — the required token sheet now carries
    those custom properties.
  - **`@pantoken/utils`** — now owns the elevation + focus-outline declaration
    builders (`elevationDeclarations`, `focusOutlineDeclarations`, `focusOutlineRules`,
    `ELEVATION_NAMES`, `FOCUSABLE_SELECTOR`) so the token sheet can emit them.

### Patch Changes

- Updated dependencies [c8b956d]
  - @pantoken/utils@0.2.0
  - @pantoken/plugin-kit@0.1.1
  - @pantoken/tokens@0.1.0

## 0.1.0

### Added

- Initial release of @pantoken/css.
