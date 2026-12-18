# @pantoken/plugin-layouts

## 1.0.0

### Major Changes

- 264f682: Migrate cssdoc integration to 1.0.0-rc.2. Published provider models now use the
  versioned cssdoc model envelope instead of an array. TinyMCE and the example
  audits consume structured examples and their labels.

### Minor Changes

- 264f682: Upgrade cssdoc to 0.18.1 with new visibility and stage tags for enhanced CSS documentation. This version introduces improved TypeDoc plugin integration with fixes for includeInternal option precedence and stale entry cleanup. Updated CssRecordKind type to match cssdoc's removal of the "rule" kind (now aliased to "component") and added support for the new "layout" kind.

### Patch Changes

- 264f682: Use cssdoc 0.17.1 example labels instead of Pantoken audience flags. The docs generator filters examples before preview rendering and localization, and Canvas and the accessibility audit select examples from the parsed labels.
- 264f682: Preserve layout rules when stripping cssdoc comments from generated runtime CSS.
- 264f682: Read cssdoc 1.0 component headers when generating layout metadata.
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

- @pantoken/plugin-kit@0.3.6

## 0.5.4

### Patch Changes

- c91395a: Add accessibility-suite examples for semantic components and layouts.
- @pantoken/plugin-kit@0.3.5

## 0.5.3

### Patch Changes

- ba4f28b: Resolve layout message-bundle locales from the shared i18n configuration instead of the web-components renderer, avoiding a renderer/scaffold dependency cycle during generation.

## 0.5.2

### Patch Changes

- @pantoken/plugin-kit@0.3.4

## 0.5.1

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/plugin-kit@0.3.3

## 0.5.0

### Minor Changes

- f475012: Route starter page layout titles, prose, and image alt text through the i18n pipeline (new `layouts.strings` catalog). `@pantoken/plugin-layouts` gains `renderPageLayout(layout, locale)` and `pageLayoutTemplates` (unresolved `{{key}}` templates); `pageLayouts` stays English-rendered by default for backward compatibility. `@pantoken/tinymce`'s `createLayoutsPlugin` gains a `locale` option that renders the "Insert layout" picker and inserted HTML in the requested locale, falling back to English for untranslated strings.
- f475012: Reorganize bundled page layouts into per-layout HTML snippet folders with local translation sources while preserving the existing `pageLayouts`, `pageLayoutTemplates`, and `renderPageLayout` APIs.

### Patch Changes

- f475012: Add Canvas starter layouts for course headers, footers, instructor profiles, syllabi, and course home pages.

  Add provider-neutral image placeholders that TinyMCE consumers can resolve before inserting content.

- f475012: Load pantoken's prose stylesheet in the Canvas theme and simplify starter layouts to use semantic
  headings, paragraphs, and lists where the prose styles provide their presentation.
- f475012: Publish browser-valid layout CSS by keeping cssdoc-rich generated sheets for docs/model parsing while packing runtime-clean CSS exports.
- f475012: Generate layout translations from the canonical supported-locale registry instead of a copied table, keeping locale bundles in sync when supported languages change.
- @pantoken/plugin-kit@0.3.2

## 0.4.0

### Minor Changes

- 9ba476b: Align each plugin's runtime CSS contribution with its published aggregate stylesheet. Custom
  components now include agent shell rules, while layouts include all seven compositions and expose
  their rule/template APIs plus selective per-layout CSS imports. Update the package documentation to
  describe aggregate and selective usage.

## 0.3.1

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/plugin-kit@0.3.1

## 0.3.0

### Minor Changes

- 7d964ee: `@pantoken/plugin-layouts` now ships `pageLayouts`: starter page layouts (hero, callout,
  testimonial, two-column, rubric note) that were previously scaffold-only static HTML files under
  `packages/scaffold/templates/canvas-theme-editor/templates/pages/`.

  `@pantoken/tinymce` adds a `createLayoutsPlugin` — a "Layouts" toolbar/menu picker alongside the
  existing Components/Icons/Logos pickers, defaulting to `@pantoken/plugin-layouts`'s bundled
  `pageLayouts`.

  The `canvas-theme-editor` scaffold now imports `createLayoutsPlugin` from `@pantoken/tinymce`
  instead of glob-importing its own local template HTML files with the generic
  `createTemplatesPlugin`.

- 7d964ee: Restructure layouts into individual directories with cssdoc metadata and template utilities.

  ## Features
  - **Layout Restructuring**: Migrate all 7 layouts (callout, hero, page-layout, rubric-note, testimonial, two-column, wrapper) from flat structure to `src/layouts/{name}/{name}.css` pattern
  - **cssdoc Metadata**: Add comprehensive `@layout`, `@part`, and `@slot` annotations to all layout CSS files
  - **Template Generation**: New `htmlTemplate()` utility transforms layout CSS to semantic HTML with smart element resolution
  - **i18n Support**:
    - `extractSlotPlaceholders()` parses `:slot()::before` pseudo-element content for i18n extraction
    - `slotLabels()` runtime function accesses translated slot labels by locale
    - Layout-specific i18n keys: `"layout::name::slot"` schema
  - **Element Resolution**: Smart 4-tier resolution system (CSS selector → `@element` tag → `@scope` → span default)
  - **Build Pipeline**: Updated `scripts/generate.ts` to aggregate all 7 layouts into single `generated/layouts.css`
  - **Exports**: All layouts now export both `*Rules()` (CSS) and `*Template()` (HTML) functions
  - **Backward Compatibility**: Legacy `pageLayouts` export maintained

  ## Types Exported
  - `LayoutMetadata`, `LayoutPart`, `LayoutSlot`: Layout structure metadata
  - `SlotPlaceholder`, `SlotLabelsMap`: i18n support types

### Patch Changes

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2
  - @pantoken/plugin-kit@0.3.0

## 0.2.0

### Minor Changes

- 8aa88bb: Publish `./model.json` — a cssdoc `CssDocEntry[]` provider model for the documented `card`/`agent-shell`
  (custom-components) and `wrapper` (layouts) records, built from the unminified generated CSS (the
  published `.css` exports are minified and strip doc comments, so they can't be used as raw-CSS
  providers). Downstream consumers can now wire these packages into their own `cssdoc.json` `providers`
  array, the same way `@pantoken/pantoken/model.json` already works for `@pantoken/components`.

### Patch Changes

- 8aa88bb: Fix cssdoc consumer-side lint incorrectly flagging `@global` utility modifiers (e.g. `--p-lg`,
  `--mt-2xl`, `--mx-none` from the spacing/gap/layout/etc. utilities) as `unknown-modifier` when chained
  onto a component outside `@pantoken/components`' own scope. The utilities are authored in `.ts`, so
  their doc comments only ever existed in the unminified `generated/utilities.css` — which no
  `cssdoc.jsonc` referenced as a `providers` entry. Wired it into the root config and the `layouts`/
  `custom-components` configs alongside the existing `_records.css` entry. Also removed
  `modifierConvention`/`inlineComments` re-declarations in `layouts`/`custom-components` that were
  already inherited from the root config.
- Updated dependencies [8aa88bb]
  - @pantoken/model@0.3.1
  - @pantoken/plugin-kit@0.2.7

## 0.1.6

### Patch Changes

- @pantoken/plugin-kit@0.2.6

## 0.1.5

### Patch Changes

- @pantoken/plugin-kit@0.2.5

## 0.1.4

### Patch Changes

- @pantoken/plugin-kit@0.2.4

## 0.1.3

### Patch Changes

- @pantoken/plugin-kit@0.2.3

## 0.1.2

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2

## 0.1.1

### Patch Changes

- d4ba8fe: Add custom components and layouts plugin packages, wire them into docs CSS API generation and watch tasks, and align lint/tooling config for the new cssdoc-style sources.
- d4ba8fe: Add package README files for the custom-components and layouts plugins.
