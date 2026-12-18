# CHANGELOG

## 0.6.0

### Minor Changes

- 264f682: Upgrade cssdoc to 0.18.1 with new visibility and stage tags for enhanced CSS documentation. This version introduces improved TypeDoc plugin integration with fixes for includeInternal option precedence and stale entry cleanup. Updated CssRecordKind type to match cssdoc's removal of the "rule" kind (now aliased to "component") and added support for the new "layout" kind.

### Patch Changes

- 264f682: Allow isolated example previews to declare their content language and apply the documentation page locale.
- 264f682: Use cssdoc 0.17.1 example labels instead of Pantoken audience flags. The docs generator filters examples before preview rendering and localization, and Canvas and the accessibility audit select examples from the parsed labels.
- 264f682: Preserve the host language in the self-hosted demo runner and its result frame, including live language changes.

## 0.5.6

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/utils@1.4.3

## 0.5.5

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2

## 0.5.4

### Patch Changes

- @pantoken/utils@1.4.1

## 0.5.3

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0

## 0.5.2

### Patch Changes

- c91395a: Route CSS examples to docs and Canvas RCE according to audience flags.
- c91395a: Upgrade InstUI to 11.7.10 and bless the unchanged token/icon content with updated ui-icons provenance. Promote Card to `@pantoken/components` with the official `base`/`nested` variants and container-width sizing, while retaining the custom-components CSS and `cardRules` APIs as deprecated aliases. Keep Card's existing localized API pages and translations, migrating their stylesheet imports without retranslation; mark locale-specific identical API prose as verbatim to avoid repeat translation attempts. Update scaffold guidance and the Next compatibility record.
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0

## 0.5.1

### Patch Changes

- 962c640: Apply custom palette scales and color-scheme updates inside live-demo iframes.

## 0.5.0

### Minor Changes

- f475012: Add a `custom` color scale derived from any brand hex. `deriveCustomColorScale()` puts the input on
  the step with the nearest perceptual lightness, using the mean OKLCH curve of the 13 shipped families
  from white (0) to black (210). It snaps the input to that step's lightness, then fills in every
  other step with the input's hue. `customColorCss()` and the new `custom` option emit a
  `[data-pantoken-color="custom"]` rule. The Canvas theme editor adds a Custom swatch with a hex field
  and includes the rule in the preview, presets, and the
  downloaded `theme.css`.

  The editor's header color menu also offers Custom. A new dependency-free
  `@pantoken/plugin-custom-theme-colors/scale` entry, plus `customColorReferenceCurve()` and
  `customColorRemapCss()`, lets a browser derive the scale without the token set. Demo frames from
  `@pantoken/demo` apply a posted `customScale` (20 `#rrggbb` values) to the `custom` color.

### Patch Changes

- f475012: fix fflate import in guide/canvas-rce

## 0.4.1

### Patch Changes

- c22ba83: Remove the duplicate `ash` color namespace from custom theme color generation and the docs color picker. Refresh the docs/demo theme assets and VitePress integration. The avatar `-color-ash` modifier remains functional but is now deprecated in favor of `-color-grey`.

## 0.4.0

### Minor Changes

- 0bde734: Keep code left-to-right in RTL contexts, and let a host localize the demo runner's view tabs.

  - `prose.css` isolates `code` and `pre` as LTR runs, so class names made of bidi-neutral characters
    (`.--bg-<name>`) no longer render reordered inside Arabic, Hebrew, or Persian prose.
  - The runner's code panes stay left-to-right even when the embedding page is RTL.
  - `resolveDemo`/`demoMarkdownIt` accept `labels` (and the per-page `localeLabels`) to translate the
    runner's `Result`/`HTML`/`CSS`/`JS` tabs; without them the runner keeps its English defaults.

## 0.3.0

### Minor Changes

- 7d964ee: Translated the self-hosted demo snippet prose (`docs/demos/*.html`, the live examples the `/play`
  runner loads by iframe) into every Canvas locale — previously the last untranslated surface, invisible
  to the markdown-based translation pipeline. `demoMarkdownIt` gains a `localePrefix` option so a
  `demo:self:<name>` fence on a locale page resolves to its translated clone instead of the English
  source.

### Patch Changes

- 7d964ee: Carry text direction into isolated demo iframes. `buildExampleSrcdoc()` gains a `dir` option (defaults
  to `ltr`) so the docs' isolated `.css-example` srcdoc previews render `rtl` on Arabic/Persian/Hebrew
  locale pages instead of always defaulting to `ltr` — a `srcdoc` document never inherits `dir` from its
  embedder. The `/play` runner (same-origin with its embedding page) now also mirrors the embedding
  page's `dir` onto its own chrome and its nested result iframe, the same way it already mirrors
  light/dark mode.

## 0.2.1

### Patch Changes

- 8aa88bb: Decouple `demoMarkdownIt` from the `markdown-it` package's `MarkdownIt` type export, using a minimal structural shape instead — vitepress bundles its own copy of `markdown-it` that can differ from the repo's catalog version.

## 0.2.0

### Minor Changes

- 90ce910: Add `buildExampleSrcdoc()` and `escapeSrcdoc()`, exported for building an isolated `<iframe srcdoc>` document for a live example preview — its own document, so no host page styles can leak into it.

## 0.1.5

### Patch Changes

- d4ba8fe: Support heading `-flag` tokens on HTML examples in demo rendering and refactor markdown flag migration to satisfy complexity gates.

## 0.1.4

### Patch Changes

- f97aeb6: Ensure this branch has explicit changeset coverage for every touched package.

  No API changes are introduced for these packages in this commit; this records branch-level package touch coverage per release policy.

## 0.1.3

### Patch Changes

- 2f21a66: Refactor internal functions to reduce cognitive complexity. `svgToGlyphPath` extracts the ClipperLib stroke-offset loop into `strokeSubpathsToFilled`; `OnceExit` extracts the transitive-dependency fixpoint into `expandTransitiveDeps`; the demo runner extracts `handleObservedBodyResize`, `shouldLatchUserResize`, `settleResizeState`, and `handlerForMessage` from their inline call sites.

## 0.1.2

### Patch Changes

- 424f57a: Resolve Snyk Code (SAST) findings and two latent web-component bugs.

  - File server: contain resolved paths inside `serveDir` (path-traversal fix).
  - Demo runner and docs theme: target the host origin instead of `"*"`, drop cross-origin messages, and sanitize highlighted code before `innerHTML` (DOM-XSS fix).
  - Web components: scope the `withSpacing` observer to the spacing attributes so it no longer self-triggers, and route Invoker `command`/`commandfor` through a per-target handler map so drilldown and shared-document cases resolve correctly.

## 0.1.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

## 0.1.0

### Added

- Initial release of @pantoken/demo.
