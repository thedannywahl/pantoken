# @pantoken/plugin-custom-icons

## 0.3.22

### Patch Changes

- @pantoken/plugin-kit@0.3.11

## 0.3.21

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/plugin-kit@0.3.10

## 0.3.20

### Patch Changes

- f7a77f1: Add A2UI icon.

## 0.3.19

### Patch Changes

- @pantoken/plugin-kit@0.3.9

## 0.3.18

### Patch Changes

- @pantoken/plugin-kit@0.3.8

## 0.3.17

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/plugin-kit@0.3.7

## 0.3.16

### Patch Changes

- @pantoken/plugin-kit@0.3.6

## 0.3.15

### Patch Changes

- @pantoken/plugin-kit@0.3.5

## 0.3.14

### Patch Changes

- @pantoken/plugin-kit@0.3.4

## 0.3.13

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/plugin-kit@0.3.3

## 0.3.12

### Patch Changes

- @pantoken/plugin-kit@0.3.2

## 0.3.11

### Patch Changes

- 9ba476b: Add vscode icon

## 0.3.10

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/plugin-kit@0.3.1

## 0.3.9

### Patch Changes

- a1c0d58: add exports to the un-prefixed pantoken package.

## 0.3.8

### Patch Changes

- db34dec: docs: fix `buildTokens` example imports to use `@pantoken/core/build`

  `buildTokens` moved off `@pantoken/core`'s main entry onto `@pantoken/core/build`; update the
  README/doc-comment usage examples that showed `import { buildTokens } from "@pantoken/core"` to match.

## 0.3.7

### Patch Changes

- 7d964ee: Add openai logo to custom icons pack.
- 7d964ee: The `openai` custom icon now fills its box. Its source SVG carried a `0 0 716 716` viewBox around a
  glyph that only spanned `180.5 → 535.18`, so the mask painter (`center / contain`) rendered it about
  half-size next to every other icon. The viewBox is now the glyph's own bounds, and the redundant
  `width`/`height` attributes are gone.
- 7d964ee: Add an amazon-q SVG icon to the custom icons set.
- 7d964ee: Add a vite-plus SVG icon to the custom icons set.
- 63e06cb: add pantoken icon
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

- 81f317e: Add the Conveyor, Responsive, and Vanilla Forums logo marks as the `conveyor`, `responsive`, and
  `vanilla-forums` current-color custom icons.

## 0.2.0

### Minor Changes

- 853659c: New `@pantoken/plugin-custom-icons` plugin: vendored custom icon glyphs (starting with `highspot`)
  as `--instui-icon-<name>` image tokens, reusing the InstUI icon set's `.-icon-<name>` painter class
  with no `custom-` prefix — the built-in InstUI icon wins on a name collision. The CDN picker's Icons
  tab gains a "Custom icons" section, listed below Simple Icons.
