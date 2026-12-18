# CHANGELOG

## 0.3.11

### Patch Changes

- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/utils@1.5.0

## 0.3.10

### Patch Changes

- e687579: Refactor Promise patterns to use Promise.withResolvers()

  Refactor 2 Promise patterns in packages/plugin-kit/src/sandbox.ts to use Promise.withResolvers():

  - runInThread() function (lines ~82-100): Separates promise creation from resolution
  - runInProcess() function (lines ~116-157): Improves clarity for event-driven setup

  Promise.withResolvers() (ES2024) is the modern standard API that returns {promise, resolve, reject}, making it clearer when promise resolution is deferred to event handlers or callbacks. This improves code readability and reduces nesting compared to new Promise((resolve, reject) => ...).

- e687579: TypeScript configuration modernization: update lib to ES2026 and enable future-forward compiler options

  - Updated `tsconfig.base.json` lib from ES2023 to ES2026 to enable TypeScript 7.1's support for the latest ECMAScript features
  - Added `useDefineForClassFields: true` for explicit class field semantics alignment with ES2022 standards
  - Added `noImplicitOverride: true` to enforce explicit override modifiers in class hierarchies for improved safety
  - Fixed override modifiers in `renderers/web-components` to comply with new noImplicitOverride setting

- e687579: refactor(tsconfig): align all packages to es2026 with dom support

  Remove redundant target/lib overrides that were constraining packages to older ES versions (es2023, es2022, es2020). All browser-facing packages now explicitly declare es2026 + dom + dom.iterable, ensuring consistent modern JavaScript support across the workspace and enabling future adoption of ES2026 features.

  Packages with package-level tsconfig.json files now cleanly inherit target from base while explicitly setting lib to include both es2026 and DOM types as needed.

## 0.3.9

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/utils@1.4.3

## 0.3.8

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2

## 0.3.7

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/utils@1.4.1

## 0.3.6

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0

## 0.3.5

### Patch Changes

- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0

## 0.3.4

### Patch Changes

- Updated dependencies [962c640]
  - @pantoken/utils@1.2.1

## 0.3.3

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/utils@1.2.0

## 0.3.2

### Patch Changes

- Updated dependencies [f475012]
  - @pantoken/utils@1.1.0

## 0.3.1

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/utils@1.0.3

## 0.3.0

### Minor Changes

- 7d964ee: Move the Node-only plugin-sandboxing API (`runPluginHook`, `isSandboxed`, `SandboxedPluginEntry`) to
  a new `@pantoken/plugin-kit/sandbox` subpath. The main entry (`definePlugin`, `extendPlugin`,
  `mergePlugin`, `checkPlugins`, ...) no longer pulls in `node:child_process`/`node:worker_threads`,
  fixing a Vite "Module has been externalized for browser compatibility" failure for browser-facing
  consumers like `@pantoken/plugin-simple-icons`. Update imports of the sandbox API to the new subpath.

### Patch Changes

- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2
  - @pantoken/utils@1.0.2

## 0.2.7

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/utils@1.0.1
  - @pantoken/model@0.3.1

## 0.2.6

### Patch Changes

- Updated dependencies [aaf4751]
- Updated dependencies [aaf4751]
  - @pantoken/utils@1.0.0

## 0.2.5

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/utils@0.5.0

## 0.2.4

### Patch Changes

- Updated dependencies [90ce910]
  - @pantoken/utils@0.4.0

## 0.2.3

### Patch Changes

- Updated dependencies [db834de]
  - @pantoken/utils@0.3.0

## 0.2.2

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/utils@0.2.6

## 0.2.1

### Patch Changes

- 2b814bd: Create process-sandbox worker temp directories under an allowed read root when possible, avoiding Node permission-denied noise from system temp paths.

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

- 8391068: Export `validatePlugin(plugin)`: asserts non-empty name, all hooks are
  functions, and no unrecognised keys are present. Called automatically by
  `definePlugin` and available for hand-authored plugins. Throws a descriptive
  error on any violation.
- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/utils@0.2.5

## 0.1.5

### Patch Changes

- Updated dependencies [0306bf4]
  - @pantoken/utils@0.2.4

## 0.1.4

### Patch Changes

- Updated dependencies [2e5bb88]
  - @pantoken/utils@0.2.3

## 0.1.3

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/model@0.2.0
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
  - @pantoken/utils@0.2.1

## 0.1.1

### Patch Changes

- Updated dependencies [c8b956d]
  - @pantoken/utils@0.2.0

## 0.1.0

### Added

- Initial release of @pantoken/plugin-kit.
