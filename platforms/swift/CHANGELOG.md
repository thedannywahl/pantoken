# CHANGELOG

## 0.1.32

### Patch Changes

- 264f682: Include Lucide and Feather notices in generated native icon assets.
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/tokens@0.9.0
  - @pantoken/core@0.6.8

## 0.1.31

### Patch Changes

- @pantoken/core@0.6.7
  - @pantoken/tokens@0.8.4

## 0.1.30

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/core@0.6.6

## 0.1.29

### Patch Changes

- @pantoken/tokens@0.8.3
  - @pantoken/core@0.6.5

## 0.1.28

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/tokens@0.8.3
  - @pantoken/core@0.6.4
  - @pantoken/sd-config@0.1.9

## 0.1.27

### Patch Changes

- @pantoken/tokens@0.8.2
  - @pantoken/core@0.6.3

## 0.1.26

### Patch Changes

- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/tokens@0.8.2
  - @pantoken/core@0.6.2

## 0.1.25

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1

## 0.1.24

### Patch Changes

- 962c640: Preserve nested color channels in native token resolution, advertise only iOS for UIKit Swift output, and add mise-managed SwiftPM scaffolding and native checks.
- 962c640: Record Xcode 27/iOS 27 simulator runtime evidence for generated token values and the optional icon asset catalog. Do not infer an iOS 15 runtime floor.
- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/core@0.6.1

## 0.1.23

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/core@0.6.0
  - @pantoken/model@0.5.0
  - @pantoken/tokens@0.7.0
  - @pantoken/sd-config@0.1.8

## 0.1.22

### Patch Changes

- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/core@0.5.0
  - @pantoken/tokens@0.6.0

## 0.1.21

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/core@0.4.0
  - @pantoken/model@0.4.0
  - @pantoken/tokens@0.5.0
  - @pantoken/sd-config@0.1.7

## 0.1.20

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0
  - @pantoken/core@0.3.1

## 0.1.19

### Patch Changes

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/core@0.3.0
  - @pantoken/tokens@0.3.2

## 0.1.18

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/sd-config@0.1.6
  - @pantoken/core@0.2.9

## 0.1.17

### Patch Changes

- Updated dependencies [14c883b]
  - @pantoken/sd-config@0.1.5

## 0.1.16

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/core@0.2.8
  - @pantoken/model@0.3.1
  - @pantoken/tokens@0.3.0
  - @pantoken/sd-config@0.1.4

## 0.1.15

### Patch Changes

- @pantoken/tokens@0.2.4
- @pantoken/core@0.2.7

## 0.1.14

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/core@0.2.6

## 0.1.13

### Patch Changes

- @pantoken/core@0.2.5
- @pantoken/tokens@0.2.3

## 0.1.12

### Patch Changes

- @pantoken/core@0.2.4
- @pantoken/tokens@0.2.3

## 0.1.11

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/core@0.2.3
  - @pantoken/tokens@0.2.3

## 0.1.10

### Patch Changes

- Updated dependencies [f97aeb6]
  - @pantoken/core@0.2.2
  - @pantoken/tokens@0.2.2

## 0.1.9

### Patch Changes

- @pantoken/core@0.2.1
- @pantoken/tokens@0.2.2

## 0.1.8

### Patch Changes

- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/core@0.2.0
  - @pantoken/tokens@0.2.2
  - @pantoken/sd-config@0.1.3

## 0.1.7

### Patch Changes

- @pantoken/core@0.1.6
- @pantoken/tokens@0.2.1

## 0.1.6

### Patch Changes

- Updated dependencies [2e5bb88]
- Updated dependencies [2e5bb88]
  - @pantoken/core@0.1.5
  - @pantoken/tokens@0.2.1

## 0.1.5

### Patch Changes

- Updated dependencies [424f57a]
- Updated dependencies [424f57a]
  - @pantoken/core@0.1.4
  - @pantoken/tokens@0.2.1

## 0.1.4

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
  - @pantoken/model@0.2.0
  - @pantoken/core@0.1.3
  - @pantoken/sd-config@0.1.2

## 0.1.3

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/core@0.1.2
  - @pantoken/model@0.1.1
  - @pantoken/tokens@0.1.1
  - @pantoken/sd-config@0.1.1

## 0.1.2

### Patch Changes

- @pantoken/core@0.1.1
- @pantoken/tokens@0.1.0

## 0.1.1

### Changed

- Updated internal workspace dependency versions.

## 0.1.0

### Added

- Initial release of @pantoken/swift.
