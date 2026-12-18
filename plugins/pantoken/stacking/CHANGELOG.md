# CHANGELOG

## 1.0.18

### Patch Changes

- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/tokens@0.9.0
  - @pantoken/plugin-kit@0.3.11

## 1.0.17

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/plugin-kit@0.3.10
  - @pantoken/tokens@0.8.4

## 1.0.16

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/plugin-kit@0.3.9

## 1.0.15

### Patch Changes

- @pantoken/tokens@0.8.3
  - @pantoken/plugin-kit@0.3.8

## 1.0.14

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/tokens@0.8.3
  - @pantoken/plugin-kit@0.3.7

## 1.0.13

### Patch Changes

- @pantoken/tokens@0.8.2
  - @pantoken/plugin-kit@0.3.6

## 1.0.12

### Patch Changes

- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/tokens@0.8.2
  - @pantoken/plugin-kit@0.3.5

## 1.0.11

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1

## 1.0.10

### Patch Changes

- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/plugin-kit@0.3.4

## 1.0.9

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/tokens@0.7.0
  - @pantoken/plugin-kit@0.3.3

## 1.0.8

### Patch Changes

- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/tokens@0.6.0
  - @pantoken/plugin-kit@0.3.2

## 1.0.7

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/tokens@0.5.0
  - @pantoken/plugin-kit@0.3.1

## 1.0.6

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0

## 1.0.5

### Patch Changes

- db34dec: docs: fix `buildTokens` example imports to use `@pantoken/core/build`

  `buildTokens` moved off `@pantoken/core`'s main entry onto `@pantoken/core/build`; update the
  README/doc-comment usage examples that showed `import { buildTokens } from "@pantoken/core"` to match.

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2

## 1.0.4

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/plugin-kit@0.3.0

## 1.0.3

### Patch Changes

- 8aa88bb: Migrate published `dependencies`/`peerDependencies` to `pnpm-workspace.yaml` `catalog:` references. No
  behavior change — the resolved versions are unchanged, but the `package.json` a consumer installs now
  points at the shared catalog entry instead of an inline semver range, so the range is no longer visible
  at a glance without cross-referencing `pnpm-workspace.yaml`.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/model@0.3.1
  - @pantoken/plugin-kit@0.2.7
  - @pantoken/tokens@0.3.0

## 1.0.2

### Patch Changes

- @pantoken/tokens@0.2.4
- @pantoken/plugin-kit@0.2.6

## 1.0.1

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/plugin-kit@0.2.5

## 1.0.0

### Major Changes

- 90ce910: Move all CSS generation for `transition` and `stacking` fully into `@pantoken/components`' own
  utilities, and port `@pantoken/plugin-visual-debug`'s `-with-visual-debug` outline as a new
  `@pantoken/components` utility.

  - `@pantoken/components`: the `transition` utility now registers local `--duration` (`300ms`) and
    `--timing` (`ease-in-out`) `@property`-backed custom properties (override either to retime every
    transition), matching the unnamespaced-local-property convention other components/utilities already
    use (e.g. `progress`'s `--value`/`--min`/`--max`) and fixing a prior token-drift bug where the
    utility referenced `--instui-transition-*` custom properties without ever defining them. Added a new
    `visual-debug` utility (`-with-visual-debug`), ported from `@pantoken/plugin-visual-debug`. The
    `prose` rule's default `scope` changed from `.pantoken-prose` to `:where(body)`, so importing
    `prose.css` applies automatically — no wrapper class required — the same way `base.css` does;
    pass `options.scope` (unchanged) to target a different content root instead. Also moved the
    `progress`/`progress-circle` mount and value transition CSS out of a shared, hand-duplicated helper
    and into each component's own `.css` source (matching `popover`/`tray`); the generated
    `progressCss`/`progressCircleCss` output is unchanged. Also fixed several bugs surfaced while
    wiring up the new utilities: `transitionCss` was never exported, so its CSS never shipped; the
    `stacking` and `mask` utilities emitted an invalid selector missing its leading `.` (e.g.
    `-stack-topmost` instead of `.-stack-topmost`), now fixed via the same `globalSelectors` helper
    `cursor`/`position`/`truncate` already use; and the 12 utility subpath exports declared in
    `package.json` (`./utilities/*.css`) now actually resolve to built `dist/utilities/*.css` files
    (previously missing).
  - `@pantoken/plugin-transition` (**breaking**): narrowed to a tokens-only plugin. It no longer emits
    the `.instui-transition` base rule or `fade`/`scale`/`slide-*` state classes, and no longer ships a
    standalone `transition.css` (the `./transition.css` export, and the `prefix`/`position` options, are
    removed) — that CSS now lives exclusively in `@pantoken/components`' own `transition` utility. The
    plugin still bakes `--instui-transition-duration`/`--instui-transition-timing` tokens for consumers
    using the lower-level `@pantoken/css`/`@pantoken/tokens` pipeline directly.
  - `@pantoken/plugin-stacking` (**breaking**): narrowed to a tokens-only plugin. It no longer emits
    `.instui-stack-<level>` classes and no longer ships a standalone `stacking.css` (the `./stacking.css`
    export is removed) — those classes now live exclusively in `@pantoken/components`' own `stacking`
    utility. The plugin still bakes the resolved `--instui-stacking-<level>` tokens.

### Patch Changes

- @pantoken/plugin-kit@0.2.4
- @pantoken/tokens@0.2.3

## 0.2.3

### Patch Changes

- @pantoken/plugin-kit@0.2.3
- @pantoken/tokens@0.2.3

## 0.2.2

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2
  - @pantoken/tokens@0.2.3

## 0.2.1

### Patch Changes

- Updated dependencies [2b814bd]
  - @pantoken/plugin-kit@0.2.1
  - @pantoken/tokens@0.2.2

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

- Updated dependencies [8391068]
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/plugin-kit@0.2.0
  - @pantoken/tokens@0.2.2

## 0.1.7

### Patch Changes

- @pantoken/plugin-kit@0.1.5
- @pantoken/tokens@0.2.1

## 0.1.6

### Patch Changes

- @pantoken/tokens@0.2.1
- @pantoken/plugin-kit@0.1.4

## 0.1.5

### Patch Changes

- Updated dependencies [424f57a]
  - @pantoken/tokens@0.2.1

## 0.1.4

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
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
  - @pantoken/tokens@0.1.1

## 0.1.2

### Patch Changes

- @pantoken/plugin-kit@0.1.1
- @pantoken/tokens@0.1.0

## 0.1.1

### Changed

- Updated internal workspace dependency versions.

## 0.1.0

### Added

- Initial release of @pantoken/plugin-stacking.
