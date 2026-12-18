# CHANGELOG

## 0.2.7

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

## 0.2.6

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/utils@1.4.3

## 0.2.5

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2
  - @pantoken/tokens@0.8.3

## 0.2.4

### Patch Changes

- @pantoken/tokens@0.8.3
  - @pantoken/utils@1.4.1

## 0.2.3

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0
  - @pantoken/tokens@0.8.2

## 0.2.2

### Patch Changes

- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0
  - @pantoken/tokens@0.8.2

## 0.2.1

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1

## 0.2.0

### Minor Changes

- 962c640: Verify Foundation for Sites 6.1.2 through 6.9.0 with real Sass primary-button compilation and a variable-backed CSS overlay. Publish the bounded compatibility record, release monitoring, and package documentation.

### Patch Changes

- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/utils@1.2.1

## 0.1.4

### Patch Changes

- 7d964ee: Update the `homepage` field to `https://pantoken.app` across all package manifests.

## 0.1.3

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.

## 0.1.2

### Patch Changes

- 658021f: Generated `theme.css` and `components.css` now pass through `applyMinify({ flatten: true })` during the generate step.

## 0.1.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

## 0.1.0

### Added

- Initial release of @pantoken/foundation.
