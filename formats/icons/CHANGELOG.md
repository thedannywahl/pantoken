# CHANGELOG

## 0.4.0

### Minor Changes

- 264f682: Upgrade to Instructure design tokens v3.0.0, update resolved token values and icons, retain removed GlobalNav tokens and Lucide icons as deprecated shims, and retire the previously deprecated --instui-component-pill-padding-vertical token at its v3 deadline.

### Patch Changes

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

## 0.3.8

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/utils@1.4.3

## 0.3.7

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2
  - @pantoken/tokens@0.8.3

## 0.3.6

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/tokens@0.8.3
  - @pantoken/utils@1.4.1

## 0.3.5

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0
  - @pantoken/tokens@0.8.2

## 0.3.4

### Patch Changes

- c91395a: Include the 13 new Lucide 1.57.0 icons and synchronize the reviewed upstream baseline.
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0
  - @pantoken/tokens@0.8.2

## 0.3.3

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1

## 0.3.2

### Patch Changes

- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/utils@1.2.1

## 0.3.1

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/utils@1.2.0
  - @pantoken/tokens@0.7.0

## 0.3.0

### Minor Changes

- f475012: Ship the complete canonical Lucide icon catalog alongside Instructure's custom icons. Custom glyphs
  continue to win same-name collisions, token provenance now records the direct Lucide version, and
  `@pantoken/icons` exports `lucideIcons` and `customIcons` views in addition to the unified `icons`
  collection.
- f475012: Upgrade the vendored Instructure UI sources to 11.7.7. Add the canonical `ai-spinner` icon and AI Spinner variants, including `variant="ai"` and `variant="ai-on-color"` on the web component. Mark Spinner as requiring icon CSS in the CDN capability manifest.

### Patch Changes

- f475012: Fix InstUI/Lucide icons losing to same-named simple-icons or Lucide Lab glyphs (e.g. the `x` close
  icon vs. the X/Twitter brand logo). `@pantoken/plugin-simple-icons` and `@pantoken/plugin-lucide-lab`
  now skip (and warn on) a slug/name that already exists in the token IR instead of overwriting it, and
  `buildIconResolverChain` now tries the built-in icon set before plugin `rehype` resolvers so a
  colliding `:code:` resolves to the built-in icon.
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/tokens@0.6.0
  - @pantoken/utils@1.1.0

## 0.2.4

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/tokens@0.5.0
  - @pantoken/utils@1.0.3

## 0.2.3

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0

## 0.2.2

### Patch Changes

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2

## 0.2.1

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/utils@1.0.2

## 0.2.0

### Minor Changes

- 8aa88bb: Export `buildIconResolverChain` from `@pantoken/icons` and use it from `@pantoken/rehype` and `@pantoken/markdown-it`, removing the duplicated resolver-chain logic between the two renderers.

  Refactor the `pantoken-ai` CLI's command dispatch and `@pantoken/scaffold`'s JSONC comment stripping to reduce cognitive complexity; no behavior change.

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/utils@1.0.1
  - @pantoken/model@0.3.1
  - @pantoken/tokens@0.3.0

## 0.1.9

### Patch Changes

- Updated dependencies [aaf4751]
- Updated dependencies [aaf4751]
  - @pantoken/utils@1.0.0
  - @pantoken/tokens@0.2.4

## 0.1.8

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/utils@0.5.0

## 0.1.7

### Patch Changes

- Updated dependencies [90ce910]
  - @pantoken/utils@0.4.0
  - @pantoken/tokens@0.2.3

## 0.1.6

### Patch Changes

- Updated dependencies [db834de]
  - @pantoken/utils@0.3.0
  - @pantoken/tokens@0.2.3

## 0.1.5

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/tokens@0.2.3
  - @pantoken/utils@0.2.6

## 0.1.4

### Patch Changes

- 8391068: Add `sanitizeSvg` to `@pantoken/utils`: a zero-dependency regex-based helper
  that strips `<script>` elements and `on*` event-handler attributes from SVG
  markup. Applied at decode time in `@pantoken/icons` so every icon in the
  `icons` array and `iconsByName` map has script injection removed before
  exposure to consumers. Defense-in-depth for the vendored IR; does not change
  clean SVG content.
- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/utils@0.2.5
  - @pantoken/tokens@0.2.2

## 0.1.3

### Patch Changes

- Updated dependencies [424f57a]
  - @pantoken/tokens@0.2.1

## 0.1.2

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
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
  - @pantoken/tokens@0.1.1

## 0.1.0

### Added

- Initial release of @pantoken/icons.
