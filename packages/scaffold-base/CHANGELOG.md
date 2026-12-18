# @pantoken/scaffold-base

## 0.3.14

### Patch Changes

- 264f682: Migrate cssdoc integration to 1.0.0-rc.2. Published provider models now use the
  versioned cssdoc model envelope instead of an array. TinyMCE and the example
  audits consume structured examples and their labels.
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/plugin-layouts@1.0.0

## 0.3.13

### Patch Changes

- @pantoken/plugin-layouts@0.5.9

## 0.3.12

### Patch Changes

- 3c21aba: Support Bingo Stratum 0.11 by using its exported BlockWithoutProps type for the shared cssdoc block.

## 0.3.11

### Patch Changes

- @pantoken/plugin-layouts@0.5.8

## 0.3.10

### Patch Changes

- @pantoken/plugin-layouts@0.5.7

## 0.3.9

### Patch Changes

- @pantoken/plugin-layouts@0.5.6

## 0.3.8

### Patch Changes

- @pantoken/plugin-layouts@0.5.5

## 0.3.7

### Patch Changes

- Updated dependencies [c91395a]
  - @pantoken/plugin-layouts@0.5.4

## 0.3.6

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/plugin-layouts@0.5.3

## 0.3.5

### Patch Changes

- @pantoken/plugin-layouts@0.5.2

## 0.3.4

### Patch Changes

- @pantoken/plugin-layouts@0.5.1

## 0.3.3

### Patch Changes

- f475012: Update the scaffold base to bingo-stratum 0.6.2 and its Zod 4-compatible dependency set.
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/plugin-layouts@0.5.0

## 0.3.2

### Patch Changes

- Updated dependencies [9ba476b]
  - @pantoken/plugin-layouts@0.4.0

## 0.3.1

### Patch Changes

- @pantoken/plugin-layouts@0.3.1

## 0.3.0

### Minor Changes

- 28e42c9: feat: render wrapper insertion points as `data-slot` divs instead of `<slot>`

  `renderWrapperContainer`/`getWrapperContext` previously emitted a literal `<slot
  name="...">` element for each optional insertion point (header, filters,
  content, trailing, panel). `<slot>` only has real behavior inside a shadow-DOM
  custom element — none of pantoken's scaffold templates render into one, so the
  tag did nothing there. Insertion points now render as `<div data-slot="...">`
  for both the `"html"` and `"jsx"` formats.

  Also fixes a bug where a compound selector like `slot[name="content"].main`
  silently dropped its trailing `.main`/`.trailing`/`.panel` class — that class is
  now recovered and applied to the rendered `<div>`.

## 0.2.1

### Patch Changes

- 7d964ee: scaffold canvas-theme-editor as a format
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
  - @pantoken/plugin-layouts@0.3.0

## 0.2.0

### Minor Changes

- 8aa88bb: Introduce `@pantoken/scaffold-base` — the shared `bingo-stratum` Base every pantoken scaffold
  platform Preset is built from: a common `name` option, the shared `cssdoc.json` Block, and
  `getWrapperContext()` (markup derived from `@pantoken/plugin-layouts`'s `wrapper` layout for
  platform presets to feed into their own Handlebars context). Part of the migration of
  `@pantoken/scaffold` onto [Bingo](https://github.com/bingo-js/bingo); not meant to be used
  standalone.

  Template sources use `.jsonc` for internal authoring (supports comments), while generated output
  remains strict `.json` for scaffolded projects.

### Patch Changes

- 8aa88bb: Add preset ledger infrastructure and platform presets for scaffold migration to Bingo.

  **Scaffold-Base Package (`@pantoken/scaffold-base`):**

  - Switch template source to `.jsonc` for comment support
  - Generate static `cssdoc.ts` at build time, template remains as source

  **Scaffold Presets:**

  - Create platform presets in `@pantoken/components`, `@pantoken/react`, `@pantoken/vue`, `@pantoken/web-components`
  - Each platform exports `./scaffold-preset` entry point with Bingo-compatible preset definition
  - Presets extend shared scaffold-base with common options (name, cssdoc block, wrapper context)

  **Scaffold Package (`@pantoken/scaffold`):**

  - Introduce `scan-presets.ts` script that discovers all packages exporting `./scaffold-preset`
  - Generate static `preset-ledger.ts` registry at pre-build time, used by CLI to validate platforms
  - Wire preset scanning into scaffold build/test/check pipeline
  - Update `scaffoldProject` function to async, validates platform is in PRESET_LEDGER
  - Update CLI to handle async scaffolding with proper error handling
  - Update scaffold/generate.ts to read cssdoc template from scaffold-base with JSONC parsing (strips comments for output)

  **Key Features:**

  - Decentralized preset ownership: each platform package maintains its own preset definition
  - Static ledger generation enables type-safe platform discovery at runtime
  - JSONC source templates with comments for documentation
  - Foundation for future Bingo template rendering integration (presets are now validated and available)

- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/plugin-layouts@0.2.0
