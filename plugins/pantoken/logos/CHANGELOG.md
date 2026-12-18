# CHANGELOG

## 0.5.10

### Patch Changes

- @pantoken/plugin-kit@0.3.11

## 0.5.9

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/plugin-kit@0.3.10

## 0.5.8

### Patch Changes

- @pantoken/plugin-kit@0.3.9

## 0.5.7

### Patch Changes

- @pantoken/plugin-kit@0.3.8

## 0.5.6

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/plugin-kit@0.3.7

## 0.5.5

### Patch Changes

- 8ef5ec9: Resolve custom component styles from their owning package, include them in Canvas themes, and load logo-backed component glyphs in the editor and preview.
- 8ef5ec9: Preserve logo variant colors in the shared painter and TinyMCE picker. Only explicit current-color variants inherit the text color.
- @pantoken/plugin-kit@0.3.6

## 0.5.4

### Patch Changes

- @pantoken/plugin-kit@0.3.5

## 0.5.3

### Patch Changes

- @pantoken/plugin-kit@0.3.4

## 0.5.2

### Patch Changes

- b1ba7e8: Every logo SVG now carries `width` and `height` attributes derived from its `viewBox`, so inline SVGs and `<img>` renders of a logo's data URI get an intrinsic size instead of collapsing or defaulting to 300×150.

## 0.5.1

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/plugin-kit@0.3.3

## 0.5.0

### Minor Changes

- f475012: Replace logo PNG rasterization with an aspect-ratio-aware `-logo-<name>` mask glyph, mirroring the
  `icon` painter but without squashing non-square logos into a 1:1 box.

  - `@pantoken/plugin-custom-components` adds a new `logo` utility (`.instui-logo` + the shared
    `[class*="-logo-"]::before` painter) that reads a per-logo `--pantoken-logo-aspect` custom property
    instead of assuming a 1em square.
  - `@pantoken/plugin-logos` no longer rasterizes PNGs or ships a `./*.png` export (dropping the
    `@resvg/resvg-js` build dependency). Its generated `.-icon-<name>` glyph classes are renamed to
    `.-logo-<name>` and now carry `--pantoken-logo-aspect` derived from each logo's own SVG `viewBox`.
    `LogoMeta.width`/`height` now describe that natural `viewBox` size, not a rasterized display size.
  - `@pantoken/tinymce`'s logos picker inserts a mask-painted `<span class="instui-logo -logo-<name>"
    role="img" aria-label="…">` instead of a CDN-hosted `<img>`, using the same CSS asset-tracking
    (`trackAndInjectAsset`) the icons picker already relies on for Canvas RCE compatibility.
  - The Canvas theme editor scaffold template resolves the logo's `.css` export (not `.png`) for its
    local/offline preview mode, and re-syncs `-logo-*` classes found in loaded editor content the same
    way it already does for `-icon-*` classes.

### Patch Changes

- @pantoken/plugin-kit@0.3.2

## 0.4.1

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/plugin-kit@0.3.1

## 0.4.0

### Minor Changes

- 63e06cb: Added the `pantoken` product logo, including localized wordmark variants keyed by a trailing
  language code (e.g. `horizontal-full-color-ar.svg`, `horizontal-reversed-zh.svg`). `LogoMeta` gained
  an optional `lang` field, and `getLogoSvg`/`getLogoDataUri` accept an optional `lang` argument to
  resolve a localized variant.

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2
  - @pantoken/plugin-kit@0.3.0

## 0.3.6

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
  - @pantoken/model@0.3.1
  - @pantoken/plugin-kit@0.2.7

## 0.3.5

### Patch Changes

- @pantoken/plugin-kit@0.2.6

## 0.3.4

### Patch Changes

- @pantoken/plugin-kit@0.2.5

## 0.3.3

### Patch Changes

- @pantoken/plugin-kit@0.2.4

## 0.3.2

### Patch Changes

- @pantoken/plugin-kit@0.2.3

## 0.3.1

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2

## 0.3.0

### Minor Changes

- 853659c: Expose per-item CSS as individual package exports. `@pantoken/plugin-logos` now ships a `<product>.css` sheet per product (canvas, igniteai, instructure, learnplatform, mastery, parchment) and a `<name>.css` sheet per individual logo variant, alongside the existing combined `logos.css`. `@pantoken/plugin-custom-components` now exposes its existing per-component sheets (`card.css`, `agent-shell.css`) as real package exports via a `./*.css` wildcard, matching `@pantoken/components`' pattern.

## 0.2.0

### Minor Changes

- f97aeb6: **`@pantoken/plugin-logos`** — adds a `current-color` color mode. Six new source SVGs (one per brand: canvas, igniteai, instructure ×2, learnplatform, mastery, parchment) use `currentColor` so the logo adapts to the surrounding text color via CSS. The generate script now recognises `current-color` as a valid mode; new tokens follow the `--instui-logo-<product>-<layout>-current-color` naming convention.

  **`@pantoken/pendo`** — CSS architecture cleanup and token aliases:

  - File structure renamed: `manual.css` → `vars.css`, `view.css` → `chrome.css`; `video.css`, `img.css`, and `mask.css` merged into `chrome.css`. The `"icons"` cascade layer is removed; `"vars"` and `"chrome"` replace `"manual"`, `"view"`, `"mask"`, and `"img"` in `LAYER_ORDER`.
  - New `--pendo-*` aliases in `vars.css`: `--pendo-space-0`, `--pendo-alert-indent`, `--pendo-embedded-width`, `--pendo-overlay-width`, `--pendo-input-border-style` (workaround for missing upstream border-style token). All 38 `--instui-component-shared-tokens-spacing-general-space-none` references replaced with `--pendo-space-0`.
  - Focus-outline delegation extended: `select._pendo-multi-choice-poll-select`, `._pendo-open-text-poll-input`, and `input.pendo-radio` added to `FOCUSABLES`; verbose 5-declaration `:focus` outline blocks removed from `select.css`, `textarea.css`, and `radio-group.css`; only component-specific `background`/`border-color` resets and radio sibling suppression remain.
  - Radio-group token overrides resolved: `width`/`height` corrected from `--instui-component-shared-tokens-spacing-general-space-lg` to `--instui-component-radio-input-control-size-sm`; checked-inset `/ 2` compensation removed; `@TODO` comments cleared.
  - `@layer` order declaration moved inside `@scope` (was previously hoisted outside by `addScope`, making it dead code); `addScope` now only hoists `@property` at-rules.

  **`@pantoken/components`** — adds `/* fallow-ignore-next-line css-duplicate-block */` comments to structurally required duplicate declaration blocks: the visually-hidden clip pattern in `alert.css`, `form-field-messages.css`, and `screen-reader-content.css`; vendor pseudo-element pairs in `range-input.css`.

## 0.1.8

### Patch Changes

- Updated dependencies [2b814bd]
  - @pantoken/plugin-kit@0.2.1

## 0.1.7

### Patch Changes

- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/plugin-kit@0.2.0

## 0.1.6

### Patch Changes

- @pantoken/plugin-kit@0.1.5

## 0.1.5

### Patch Changes

- @pantoken/plugin-kit@0.1.4

## 0.1.4

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/model@0.2.0
  - @pantoken/plugin-kit@0.1.3

## 0.1.3

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/model@0.1.1
  - @pantoken/plugin-kit@0.1.2

## 0.1.2

### Patch Changes

- @pantoken/plugin-kit@0.1.1

## 0.1.1

### Changed

- Updated internal workspace dependency versions.

## 0.1.0

### Added

- Initial release of @pantoken/plugin-logos.
