# @pantoken/plugin-custom-components

## 1.0.0

### Major Changes

- 264f682: Migrate cssdoc integration to 1.0.0-rc.2. Published provider models now use the
  versioned cssdoc model envelope instead of an array. TinyMCE and the example
  audits consume structured examples and their labels.
- 264f682: Remove the plugin Banner contract and stylesheet; use the beta Banner from @pantoken/components, with its theme modifiers and heading/content parts.
- 264f682: Card belongs to `@pantoken/components`; the deprecated `cardRules` export and plugin `card.css`
  are removed. Use `cardCss` or `@pantoken/components/card.css` instead. Scaffold guidance no longer
  lists Card as a custom component.

### Minor Changes

- 264f682: Upgrade cssdoc to 0.18.1 with new visibility and stage tags for enhanced CSS documentation. This version introduces improved TypeDoc plugin integration with fixes for includeInternal option precedence and stale entry cleanup. Updated CssRecordKind type to match cssdoc's removal of the "rule" kind (now aliased to "component") and added support for the new "layout" kind.

### Patch Changes

- 264f682: Use system colors for forced-colors focus rings and scope the Tabs accessibility fixture to one tablist.
- 264f682: Distinguish pressed toggle buttons without relying on color and preserve AI-secondary labels.
- 264f682: Use cssdoc 0.17.1 example labels instead of Pantoken audience flags. The docs generator filters examples before preview rendering and localization, and Canvas and the accessibility audit select examples from the parsed labels.
- 264f682: Keep segmented control focus indicators visible inside the scrolling track.
- 264f682: Distinguish pressed toggle buttons with a double border in forced colors without shifting layout.
- 264f682: Show the selected segment when forced colors remove backgrounds and shadows.
- 264f682: Allow agent shells to fit containers narrower than 320 pixels.
- 264f682: Respect contrast preferences in disabled controls and selected segmented controls.
- 264f682: chore: bump design tokens to v2.6.0

  Updated component exports and styling to align with instructure-design-tokens v2.6.0.

- 264f682: Document a readable text pairing for AI gradient backgrounds.
- 264f682: Keep block ButtonSet children within the row by sharing available width.
- 264f682: Give half-width ButtonSet triggers a 24px minimum width; small and medium triggers are wider than before.
- 264f682: Add a non-color underline cue to pressed toggle buttons.
- 264f682: Use visible legends for segmented control examples.
- @pantoken/plugin-kit@0.3.11

## 0.7.7

### Patch Changes

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/components@2.2.3
  - @pantoken/plugin-kit@0.3.10

## 0.7.6

### Patch Changes

- @pantoken/components@2.2.2

## 0.7.5

### Patch Changes

- Updated dependencies [c4b73d0]
  - @pantoken/components@2.2.1
  - @pantoken/plugin-kit@0.3.9

## 0.7.4

### Patch Changes

- af2a649: Document accessibility guidance for `agent-shell`, so its generated API page shows an
  **Accessibility** section with audit results like the other custom components.
- af2a649: Expand accessibility audit examples to exercise distinct visual variants and native control states, with minimal component-owned markup.
- af2a649: Add a per-button `-width-half` modifier inside button sets for split-action triggers with half the standard square width and the full button height. Support group size defaults and per-button size overrides, and document text and icon-only main actions.
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/components@2.2.0
  - @pantoken/plugin-kit@0.3.8

## 0.7.3

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/plugin-kit@0.3.7
  - @pantoken/components@2.1.2

## 0.7.2

### Patch Changes

- 8ef5ec9: Add the canvas-rce-no-interactions example audience. The Canvas component picker selects interactive or static examples from the current Include interactions setting, with dismissible and static banner and alert variants.
- 8ef5ec9: Preserve logo variant colors in the shared painter and TinyMCE picker. Only explicit current-color variants inherit the text color.
- Updated dependencies [8ef5ec9]
  - @pantoken/components@2.1.1
  - @pantoken/plugin-kit@0.3.6

## 0.7.1

### Patch Changes

- c91395a: Add accessibility-suite examples for semantic components and layouts.
- c91395a: Upgrade InstUI to 11.7.10 and bless the unchanged token/icon content with updated ui-icons provenance. Promote Card to `@pantoken/components` with the official `base`/`nested` variants and container-width sizing, while retaining the custom-components CSS and `cardRules` APIs as deprecated aliases. Keep Card's existing localized API pages and translations, migrating their stylesheet imports without retranslation; mark locale-specific identical API prose as verbatim to avoid repeat translation attempts. Update scaffold guidance and the Next compatibility record.
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/components@2.1.0
  - @pantoken/plugin-kit@0.3.5

## 0.7.0

### Minor Changes

- 962c640: Add a token-backed segmented control with three sizes, native single-selection semantics, and optional bidirectional overflow navigation. The selected segment and scroll buttons use the existing resting elevation until their design shadow values are confirmed.
- 962c640: Add token-backed SkeletonLoader styles with a finite, reduced-motion-aware shimmer and reusable parent-region loading announcements. Document the state-event input boundary.
- 962c640: Support explicitly applying the skeleton loader's default text type and medium size modifiers.

### Patch Changes

- 962c640: Document SkeletonLoader's root-English API, demo, registry installation, and parent loading-state contract. Correct its repeatable-row CSS API annotation.
- @pantoken/plugin-kit@0.3.4

## 0.6.0

### Minor Changes

- 626ffc1: Show a 1px seam in the buttons' own border color between `button-set` buttons (tinted with the label color on solid fills like primary, whose border matches the fill), and add a `-without-seam` modifier that hides it so the set reads as one continuous control.

### Patch Changes

- 626ffc1: Keep `button-set` on a single row: it no longer wraps its buttons onto separate lines, and neither the set nor its buttons shrink inside a flex parent.
- 626ffc1: Limit banner and button-set icon-specific styles to canonical `-icon-*` glyph classes so unrelated Canvas icon classes do not trigger glyph styling or icon-only button sizing.
- 626ffc1: Add an extra-small breakpoint to the custom-components stylesheet, use it for the canvas-theme-editor phone preview, and show the active preview width in an in-place editor that accepts custom pixel values. Add an optional input-type hint to the in-place-edit interaction while leaving value validation to consumers.
- Updated dependencies [626ffc1]
  - @pantoken/model@0.5.0
  - @pantoken/plugin-kit@0.3.3

## 0.5.0

### Minor Changes

- f475012: Add a `button-set` component: a seamed (flush, zero-gap, outer-corners-only) row of buttons whose
  own chained modifiers (color, size, shape, toggle, condensed, without-background/border,
  display-block) default onto every child `.pfx-button` that doesn't carry its own modifier in the
  same category — a button's own modifier class always wins.

  Make Canvas Theme Editor's download actions a primary seamed icon-button set, synchronize its
  preview scheme with the app appearance, and improve TinyMCE icon picker glyph sizing and selected
  tile contrast.

- f475012: Replace logo PNG rasterization with an aspect-ratio-aware `-logo-<name>` mask glyph, mirroring the
  `icon` painter but without squashing non-square logos into a 1:1 box.

  - `@pantoken/plugin-custom-components` adds a new `logo` utility (`.instui-logo` + the shared
    `[class*="-logo-"]::before` painter) that reads a per-logo `--pantoken-logo-aspect` custom property
    instead of assuming a 1em square.
  - `@pantoken/plugin-logos` no longer rasterizes PNGs or ships a `./*.png` export (dropping the
    `@resvg/resvg-js` build dependency). Its generated `.-icon-<name>` glyph classes are renamed to
    `.-logo-<name>` and now carry `--pantoken-logo-aspect` derived from each logo's own SVG `viewBox`.
    `LogoMeta.width`/`height` now describe that natural `viewBox` size, not a rasterized display size.
  - `@pantoken/tinymce`'s logos picker inserts a mask-painted `<span class="instui-logo -logo-<name>"
    role="img" aria-label="…">` instead of a CDN-hosted `<img>`, using the same CSS asset-tracking
    (`trackAndInjectAsset`) the icons picker already relies on for Canvas RCE compatibility.
  - The Canvas theme editor scaffold template resolves the logo's `.css` export (not `.png`) for its
    local/offline preview mode, and re-syncs `-logo-*` classes found in loaded editor content the same
    way it already does for `-icon-*` classes.

### Patch Changes

- @pantoken/plugin-kit@0.3.2

## 0.4.1

### Patch Changes

- 091942b: Update Banner structure to specify `.button-group` max button count.

## 0.4.0

### Minor Changes

- 9ba476b: Align each plugin's runtime CSS contribution with its published aggregate stylesheet. Custom
  components now include agent shell rules, while layouts include all seven compositions and expose
  their rule/template APIs plus selective per-layout CSS imports. Update the package documentation to
  describe aggregate and selective usage.

### Patch Changes

- 9ba476b: Add the AI gradient helper utilities to the custom-components plugin as opt-in border/background treatments for AI-accent surfaces, including RTL/LTR-aware horizontal variants.

## 0.3.3

### Patch Changes

- c9dbc5c: Match banner button-group primary and secondary actions to Alert ordering.

## 0.3.2

### Patch Changes

- 23c9ffb: Use Alert's inline primary and secondary button treatments for pastel Banner actions.
- 23c9ffb: ignore fallow duplicate code warnings between banner and alert
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/plugin-kit@0.3.1

## 0.3.1

### Patch Changes

- 7d964ee: Simplify banner button defaults so only unmodified direct-child buttons receive the on-color primary treatment, while unmodified sibling buttons use a transparent default background.
- 7d964ee: Align button, banner, and Pendo button styling with the BaseButton component tokens, add the button-group wrapper gap, and temporarily rewrite secondary and tertiary button light-mode tokens to the current Figma values while preserving the existing dark-mode values.
- 7d964ee: Complete banner styles with built-in icons, size-aware typography, alert-style dismissal, and on-color primary buttons.
- 7d964ee: Make direct, unmodified close buttons small by default in alerts and banners.
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
  - @pantoken/model@0.3.2
  - @pantoken/plugin-kit@0.3.0

## 0.3.0

### Minor Changes

- 8aa88bb: Bump `@instructure/instructure-design-tokens` from `v1.5.0` to `v1.8.0`.

  - New dedicated `--instui-component-card-*` tokens (border-radius, padding, background, nested-border,
    and breakpoints) replace the legacy `--instui-component-shared-tokens-*card*` variables the custom
    `card` component previously used. `card`'s `lg` breakpoint moves from 684px (42.75rem) to 640px
    (40rem) to match the new dedicated `--instui-component-card-breakpoint-lg` value — a visible sizing
    change at that breakpoint.
  - New `banner` custom component (`@pantoken/plugin-custom-components`), backed by the new
    `--instui-component-banner-*` tokens: `-size-relaxed`/`-size-compact`, `-color-violet`/`-color-sea`,
    and a `-variant-ai` gradient fill, plus an icon swatch and close-button placement.
  - New `--instui-component-tag-lead-element-label` spacing token (not yet consumed by `tag`).
  - New `--instui-color-background-pastel-{violet,sea}` semantic colors (feed the new `banner` tokens).
  - `rebrandLight`'s `interactive.action.secondary.{base,hover,active}` colors were recolored upstream
    (flows through automatically; no code change).
  - Retired two deprecation-ledger shims whose `removeIn` milestone (`design-tokens@v1.6.0`) was reached:
    `--instui-component-truncate-text-line-height` (the `truncate` utility now references its replacement,
    `--instui-line-height-paragraph-base`, directly) and `--instui-component-badge-notification-z-index`
    (the real upstream token has returned with a proper `<integer>` `@property` syntax, so the frozen
    shim is no longer needed).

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

## 0.2.6

### Patch Changes

- 343c59d: Migrate the custom card component to nested scoped root selectors so `-variant-container` child styling follows the modern alert-style authoring pattern.

## 0.2.5

### Patch Changes

- @pantoken/plugin-kit@0.2.6

## 0.2.4

### Patch Changes

- @pantoken/plugin-kit@0.2.5

## 0.2.3

### Patch Changes

- @pantoken/plugin-kit@0.2.4

## 0.2.2

### Patch Changes

- @pantoken/plugin-kit@0.2.3

## 0.2.1

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-kit@0.2.2

## 0.2.0

### Minor Changes

- 853659c: Expose per-item CSS as individual package exports. `@pantoken/plugin-logos` now ships a `<product>.css` sheet per product (canvas, igniteai, instructure, learnplatform, mastery, parchment) and a `<name>.css` sheet per individual logo variant, alongside the existing combined `logos.css`. `@pantoken/plugin-custom-components` now exposes its existing per-component sheets (`card.css`, `agent-shell.css`) as real package exports via a `./*.css` wildcard, matching `@pantoken/components`' pattern.

## 0.1.1

### Patch Changes

- d4ba8fe: Add custom components and layouts plugin packages, wire them into docs CSS API generation and watch tasks, and align lint/tooling config for the new cssdoc-style sources.
- d4ba8fe: Add package README files for the custom-components and layouts plugins.
