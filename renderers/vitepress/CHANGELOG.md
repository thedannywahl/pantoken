# CHANGELOG

## 0.3.1

### Patch Changes

- 264f682: Migrate cssdoc integration to 1.0.0-rc.2. Published provider models now use the
  versioned cssdoc model envelope instead of an array. TinyMCE and the example
  audits consume structured examples and their labels.

## 0.3.0

### Minor Changes

- 962c640: Verify VitePress 1.6.4 with a real site build that includes the Pantoken primary-brand CSS bridge. Monitor future VitePress releases for review.

## 0.2.3

### Patch Changes

- c22ba83: Remove the duplicate `ash` color namespace from custom theme color generation and the docs color picker. Refresh the docs/demo theme assets and VitePress integration. The avatar `-color-ash` modifier remains functional but is now deprecated in favor of `-color-grey`.

## 0.2.2

### Patch Changes

- 7d964ee: Update the `homepage` field to `https://pantoken.app` across all package manifests.

## 0.2.1

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.

## 0.2.0

### Minor Changes

- 7879f6b: support exporting individual icons

## 0.1.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

## 0.1.0

### Added

- Initial release of @pantoken/vitepress.
