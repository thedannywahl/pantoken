# CHANGELOG

## 0.2.9

### Patch Changes

- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/tokens@0.9.0
  - @pantoken/css@0.5.0

## 0.2.8

### Patch Changes

- @pantoken/css@0.4.9
  - @pantoken/tokens@0.8.4

## 0.2.7

### Patch Changes

- 9116489: Resolve supported Astro companion versions when weekly maintenance checks Starlight releases.
- Updated dependencies [2784dba]
  - @pantoken/css@0.4.8
  - @pantoken/tokens@0.8.4

## 0.2.6

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/css@0.4.7
  - @pantoken/tokens@0.8.3

## 0.2.5

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/css@0.4.6
  - @pantoken/tokens@0.8.3

## 0.2.4

### Patch Changes

- @pantoken/css@0.4.5
  - @pantoken/tokens@0.8.2

## 0.2.3

### Patch Changes

- c91395a: Verify Starlight 0.42.6 with Astro 7.3.5 and retain the tested companion pairing for repeatable site builds.
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/tokens@0.8.2
  - @pantoken/css@0.4.4

## 0.2.2

### Patch Changes

- 5f67abb: Verify compatibility with Starlight 0.42.5.

## 0.2.1

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1
  - @pantoken/css@0.4.3

## 0.2.0

### Minor Changes

- 962c640: Verify the Starlight token injection with real site builds on Starlight 0.35.0 / Astro 5.18.2 and Starlight 0.42.4 / Astro 7.3.5. Monitor Starlight releases for review.

### Patch Changes

- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/css@0.4.2

## 0.1.23

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/tokens@0.7.0
  - @pantoken/css@0.4.1

## 0.1.22

### Patch Changes

- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/tokens@0.6.0
  - @pantoken/css@0.4.0

## 0.1.21

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/css@0.3.11
  - @pantoken/tokens@0.5.0

## 0.1.20

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0
  - @pantoken/css@0.3.10

## 0.1.19

### Patch Changes

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2
  - @pantoken/css@0.3.9

## 0.1.18

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/css@0.3.8

## 0.1.17

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/css@0.3.7
  - @pantoken/model@0.3.1
  - @pantoken/tokens@0.3.0

## 0.1.16

### Patch Changes

- @pantoken/css@0.3.6
- @pantoken/tokens@0.2.4

## 0.1.15

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/css@0.3.5

## 0.1.14

### Patch Changes

- @pantoken/css@0.3.4
- @pantoken/tokens@0.2.3

## 0.1.13

### Patch Changes

- @pantoken/css@0.3.3
- @pantoken/tokens@0.2.3

## 0.1.12

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/css@0.3.2
  - @pantoken/tokens@0.2.3

## 0.1.11

### Patch Changes

- Updated dependencies [47f3275]
  - @pantoken/css@0.3.1

## 0.1.10

### Patch Changes

- Updated dependencies [231680f]
  - @pantoken/css@0.3.0

## 0.1.9

### Patch Changes

- Updated dependencies [658021f]
  - @pantoken/css@0.2.8

## 0.1.8

### Patch Changes

- Updated dependencies [2b814bd]
  - @pantoken/css@0.2.7
  - @pantoken/tokens@0.2.2

## 0.1.7

### Patch Changes

- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/css@0.2.6
  - @pantoken/tokens@0.2.2

## 0.1.6

### Patch Changes

- @pantoken/css@0.2.5
- @pantoken/tokens@0.2.1

## 0.1.5

### Patch Changes

- @pantoken/tokens@0.2.1
- @pantoken/css@0.2.4

## 0.1.4

### Patch Changes

- 424f57a: Internal code-quality baseline: dead-code removal, behavior-preserving refactors of oversized/complex functions, TSDoc coverage on exported symbols, and expanded test coverage to the new 85% floor. No API or behavior changes.
- Updated dependencies [424f57a]
  - @pantoken/tokens@0.2.1
  - @pantoken/css@0.2.3

## 0.1.3

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
  - @pantoken/model@0.2.0
  - @pantoken/css@0.2.2

## 0.1.2

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/css@0.2.1
  - @pantoken/model@0.1.1
  - @pantoken/tokens@0.1.1

## 0.1.1

### Patch Changes

- Updated dependencies [c8b956d]
  - @pantoken/css@0.2.0
  - @pantoken/tokens@0.1.0

## 0.1.0

### Added

- Initial release of @pantoken/astro.
