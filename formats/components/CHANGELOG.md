# CHANGELOG

## 3.0.0

### Major Changes

- 264f682: Migrate cssdoc integration to 1.0.0-rc.2. Published provider models now use the
  versioned cssdoc model envelope instead of an array. TinyMCE and the example
  audits consume structured examples and their labels.

### Minor Changes

- 264f682: Upgrade cssdoc to 0.18.1 with new visibility and stage tags for enhanced CSS documentation. This version introduces improved TypeDoc plugin integration with fixes for includeInternal option precedence and stale entry cleanup. Updated CssRecordKind type to match cssdoc's removal of the "rule" kind (now aliased to "component") and added support for the new "layout" kind.

### Patch Changes

- 264f682: Use semantic headings for modal example titles.
- 264f682: Use system colors for forced-colors focus rings and scope the Tabs accessibility fixture to one tablist.
- 264f682: Use canonical Button disabled styles in the View example, and switch disabled Buttons to system colors when users request more contrast.
- 264f682: Clarify the contrast impact of translucent loading masks and keep the accessibility example from presenting dimmed text.
- 264f682: Mark Banner as beta because it is not exported by InstUI 11.7.
- 264f682: Preserve Lucide and Feather license notices in standalone icon-bearing stylesheets and browser bundles.
- 264f682: Use switch semantics for checkbox toggle examples and generated projects.
- 264f682: Distinguish pressed toggle buttons without relying on color and preserve AI-secondary labels.
- 264f682: chore: bump design tokens to v2.6.0

  Updated component token mappings to align with instructure-design-tokens v2.6.0.

- 264f682: Document base and prose as boilerplates using a custom cssdoc tag and a separate API group, preserving their CSS and exports.
- 264f682: Use cssdoc 0.17.1 example labels instead of Pantoken audience flags. The docs generator filters examples before preview rendering and localization, and Canvas and the accessibility audit select examples from the parsed labels.
- 264f682: Generate compatible modifier aliases from cssdoc 1.0 metadata without adding a Node-only parser to browser bundles.
- 264f682: Correct the clickable Billboard accessibility example so its accessible name includes the visible message.
- 264f682: Clarify that the Alert base-text override requires a contrast check against its surface.
- 264f682: Add focus management for nonmodal Tray popovers
- 264f682: Correct breadcrumb arrow direction in right-to-left layouts.
- 264f682: Wire the NumberInput accessibility example arrows and retain focus on the native number input.
- 264f682: Clarify that aria-disabled buttons require application-managed activation suppression.
- 264f682: Prevent selection of ARIA-disabled tabs and skip them during keyboard navigation; clarify that the disabled CSS modifier only changes styling.
- 264f682: Distinguish disabled options in customizable selects.
- 264f682: Improve floating warning Alert contrast by using on-color text, icons, and action treatments.
- 264f682: Distinguish pressed toggle buttons with a double border in forced colors without shifting layout.
- 264f682: Document inverse Link background contrast and use a dark surface in its accessibility example.
- 264f682: Document keyboard-focusable readonly in-place-edit textboxes and retain their focus indicator without editing chrome.
- 264f682: Fix customizable select option indicators, keyboard focus, and long-label overflow, and document the icon dependency.
- 264f682: Make the View audit example exercise a keyboard-scrollable region.
- 264f682: Restore the keyboard focus outline on editable in-place-edit fields.
- 264f682: Respect contrast preferences in disabled controls and selected segmented controls.
- 264f682: Hide viewport-fit dialogs when they are closed.
- 264f682: Include the Lucide and Feather license notices with packages that distribute icon artwork.
- 264f682: Document a readable text pairing for AI gradient backgrounds.
- 264f682: Add a non-color underline cue to pressed toggle buttons.
- 264f682: Correct Calendar day accessibility guidance for static tables and interactive grids.
- 264f682: Wrap the table accessibility audit examples in a named, keyboard-focusable overflow region.
- 264f682: Correct the Calendar example table semantics and date alignment.
- 264f682: Restore Banner icon and dismiss-control layout.
- Updated dependencies [264f682]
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
  - @pantoken/scaffold-base@0.3.14

## 2.2.3

### Patch Changes

- e687579: Refactor error checks to use Error.isError() instead of instanceof

  Replace 10 instanceof Error patterns with the standard Error.isError() helper
  (ES2022 feature) across:

  - packages/scaffold/src/cli.ts (3 occurrences)
  - packages/scaffold/scripts/sync-readme-locales.ts (1 occurrence)
  - packages/scaffold/tests/index.test.ts (1 occurrence)
  - formats/inline-styles/src/cli.ts (1 occurrence)
  - formats/components/scripts/audit-accessibility.ts (1 occurrence)
  - tools/translation-adapters/src/shim.ts (1 occurrence)
  - tools/i18n-engine/src/lint.ts (2 occurrences)

  Error.isError() is the standard, more explicit way to check if an unknown value
  is an Error instance, improving code clarity and consistency.

- e687579: TypeScript configuration modernization: update lib to ES2026 and enable future-forward compiler options

  - Updated `tsconfig.base.json` lib from ES2023 to ES2026 to enable TypeScript 7.1's support for the latest ECMAScript features
  - Added `useDefineForClassFields: true` for explicit class field semantics alignment with ES2022 standards
  - Added `noImplicitOverride: true` to enforce explicit override modifiers in class hierarchies for improved safety
  - Fixed override modifiers in `renderers/web-components` to comply with new noImplicitOverride setting

- e687579: refactor(tsconfig): align all packages to es2026 with dom support

  Remove redundant target/lib overrides that were constraining packages to older ES versions (es2023, es2022, es2020). All browser-facing packages now explicitly declare es2026 + dom + dom.iterable, ensuring consistent modern JavaScript support across the workspace and enabling future adoption of ES2026 features.

  Packages with package-level tsconfig.json files now cleanly inherit target from base while explicitly setting lib to include both es2026 and DOM types as needed.

- @pantoken/tokens@0.8.4
  - @pantoken/scaffold-base@0.3.13

## 2.2.2

### Patch Changes

- Updated dependencies [3c21aba]
  - @pantoken/scaffold-base@0.3.12

## 2.2.1

### Patch Changes

- c4b73d0: Run generated accessibility page-theme audits sequentially to reduce concurrent Chromium resource use.
- Updated dependencies [2784dba]
  - @pantoken/tokens@0.8.4
  - @pantoken/utils@1.4.3
  - @pantoken/scaffold-base@0.3.11

## 2.2.0

### Minor Changes

- af2a649: Add opt-in, JavaScript-free responsive table stacking driven by the canonical md breakpoint
  and the nearest size container. Reuse the explicit stacked styles and preserve native column
  layouts by default. Document and demonstrate named, keyboard-focusable horizontal scroll
  regions as an alternative, with localized cell labels for stacked layouts.

### Patch Changes

- af2a649: Document accessibility guidance on every component, member, rule, and utility record that lacked
  an `@a11y` block, so generated API pages show it in the **Accessibility** section.
- af2a649: Add accessibility guidance and automated-audit examples to the utilities (spacing, gap, layout, responsive, position, overflow, cursor, stacking, mask, truncate, transition, visual-debug, ai-gradient) and the base and prose rules.
- af2a649: Clarify that avatar name parts intentionally abbreviate full names visually, while keeping
  the complete text in the markup. Recommend adjacent visible names when identification needs
  visible text. Preserve existing initials and clipping behavior.
- af2a649: Correct accessibility audit summaries to retain original coverage notices and report requested
  tiers per state. Supplemental-state gaps and not-testable notes are no longer hidden by successful
  target completion. Original engine reports and advisory finding behavior are unchanged.
- af2a649: Expand accessibility audit examples to exercise distinct visual variants and native control states, with minimal component-owned markup.
- af2a649: Keep masked glyphs, gradient text, selected states, and progress visible in forced colors. Use authored native progress paint so reduced motion stops indeterminate animation without losing native range semantics.
- af2a649: Keep keyboard focus distinct in forced colors. Remove the resting outline's line style,
  which Chromium otherwise paints despite its transparent color, and restore the outline
  for visible keyboard focus and opt-in focus-within rings. Preserve normal color modes,
  theme tokens, custom selectors, and system color adjustment.
- af2a649: Audit only supported color schemes: rebrand light and dark, Canvas light, and Canvas High Contrast light. Preserve historical unsupported cases in original reports.
- af2a649: Respect reduced motion automatically throughout component transitions, decorative animations, focus rings, and shared interactions. Keep static loading feedback visible, skip smooth scrolling and fade removal waits, and release progress-circle mount states when the preference changes.
- af2a649: Replace backtracking-prone example metadata stripping with a shared forward-only scanner in editor insertion and accessibility audits.
- af2a649: Make initialized tooltip visibility follow the shared interaction behavior so Escape dismissal and
  delays work for CSS and web components. Preserve the CSS-only hover/focus fallback, keep bubbles
  reachable across their visual gap, and retain visibility while either pointer or focus remains.
  Dismissed tooltips reopen only after both leave and a new interaction begins. Update the tooltip
  guide and localized demo triggers.
- af2a649: Reset native menu-button paint and use menu tokens consistently in light and dark schemes.
  Apply the same item states within semantic groups, separate group headings from their containers,
  highlight keyboard focus, and keep secondary text readable on active and checked backgrounds
  without changing the public class API.
- af2a649: Keep multiline example-fence compatibility while scanning incomplete fence headers in bounded time.
- af2a649: Correct drawer-layout and member examples to use valid, explicitly named regions. Align the web
  component's pane elements with InstUI's inline regions and add reactive `tray-label` and
  `content-label` attributes. Supply nonempty labels when using the custom element; labels on slotted
  content don't name the shadow regions. Synchronize consumer guidance.
- af2a649: Clarify native checkbox naming through wrapping labels and add regression coverage for every
  authored example. Preserve the existing visible labels while investigating the simulated reader's
  bare-role heuristic; no accessibility rule or simulator flag is suppressed.
- af2a649: Add opt-in native form-field validation through `initFormField` and a production IIFE. Associate
  authored errors after interaction, preserve hints, synchronize invalid state and reset behavior,
  and restore state on cleanup. Keep application-owned validation unchanged unless opted in.
  Update examples and consumer guidance, respect hidden errors, and correct the documented
  tree-browser IIFE import path.
- af2a649: Add opt-in ARIA menu keyboard navigation through `initMenu` and the production menu IIFE.
  Wire native popover focus, wrapping arrows, Home/End, initial-character search, Escape, activation,
  disabled items, and cleanup without taking ownership of application actions or checked state.
  Update authored menu examples, capability discovery, and consumer guidance.
- af2a649: Activate CSS modals through native dialog methods so command-driven opening enters the top layer,
  moves focus, and supports Escape dismissal and native focus return. Synchronize initial and
  external open attributes, close dialogs whose open attribute was removed, and keep queued close
  events from clearing a newer open state. Preserve the web-component host protocol.
- af2a649: Surface historical per-component accessibility audit evidence in the CSS API reference. Keep engine findings and coverage gaps separate, exclude unsupported Canvas dark cases, and label components without evidence as not audited.
- af2a649: Remove redundant, assistive-technology-hidden number-input arrow buttons from the tab order in
  documentation and audit examples. Clarify that the named native number input supplies keyboard
  increment/decrement and that consumers must preserve input focus when wiring pointer activation.
- af2a649: Apply system color schemes, contrast preferences, and reduced transparency automatically. Preserve explicit scheme pins and theme palettes, keep nested theme aliases local, strengthen boundaries for more contrast, reduce decorative shadows for less contrast, and retain slider focus in forced colors.
- af2a649: Respect reduced motion for loading rings, AI spinner glyphs, and native disclosure chevrons.
  Keep static loading indicators and status semantics visible, including inside masks, while
  switching disclosure direction immediately. Preserve default animation and native keyboard
  operation when the preference isn't enabled.
- af2a649: Align the localized tree-browser, drawer-layout, and form-field demo templates with their
  remediated production contracts. Use named treeitems and owned groups, valid named drawer regions,
  and associated native-validation errors without adding or replacing translated strings.
- af2a649: Keep the drawer's automatic narrow-content width reset in the same CSS scope as its desktop
  minimum. This lets container-query overlay mode reflow without JavaScript or a manual override,
  including layouts with a closed or absent tray.
- af2a649: Give the plain and toggle radio-group examples distinct legends and native radio names so their
  selections remain independent. Document the grouping contract and cover both documentation and
  audit examples with selection-isolation tests.
- af2a649: Add explicit accessibility audit examples for every component and member while preserving documentation and Canvas examples.
- af2a649: Align tree-browser with InstUI's ARIA-tree keyboard contract through a shared Node-free behavior,
  production IIFE, and web-component lifecycle. Correct examples to use named, focusable treeitems
  and owned groups, preserve native disclosure styling, and synchronize consumer agent guidance.
- af2a649: Treat enhanced tooltip placements as preferences: flip to a side that fits when needed, clamp
  the bubble into view, and wrap text to the viewport width. Keep pointer bridges aligned with the
  effective side, including diagonal pointer travel after clamping. Reposition on resize, scrolling,
  content, and direction changes, and restore authored positioning when the behavior is cleaned up.
- af2a649: Let documented and audited pill groups wrap on narrow screens, matching the source demo.
  Preserve individual pill sizing and status text instead of hiding overflow.
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2
  - @pantoken/tokens@0.8.3
  - @pantoken/scaffold-base@0.3.10

## 2.1.2

### Patch Changes

- @pantoken/tokens@0.8.3
  - @pantoken/utils@1.4.1
  - @pantoken/scaffold-base@0.3.9

## 2.1.1

### Patch Changes

- 8ef5ec9: Add the canvas-rce-no-interactions example audience. The Canvas component picker selects interactive or static examples from the current Include interactions setting, with dismissible and static banner and alert variants.
- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0
  - @pantoken/tokens@0.8.2
  - @pantoken/scaffold-base@0.3.8

## 2.1.0

### Minor Changes

- c91395a: Upgrade InstUI to 11.7.10 and bless the unchanged token/icon content with updated ui-icons provenance. Promote Card to `@pantoken/components` with the official `base`/`nested` variants and container-width sizing, while retaining the custom-components CSS and `cardRules` APIs as deprecated aliases. Keep Card's existing localized API pages and translations, migrating their stylesheet imports without retranslation; mark locale-specific identical API prose as verbatim to avoid repeat translation attempts. Update scaffold guidance and the Next compatibility record.

### Patch Changes

- c91395a: Add focused accessibility examples for component testing.
- c91395a: Add accessibility-suite examples for semantic components and layouts.
- c91395a: Label component examples for docs, Canvas RCE, and Automatica11y consumers.
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0
  - @pantoken/tokens@0.8.2
  - @pantoken/scaffold-base@0.3.7

## 2.0.2

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1
  - @pantoken/scaffold-base@0.3.6

## 2.0.1

### Patch Changes

- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/tokens@0.8.0
  - @pantoken/utils@1.2.1
  - @pantoken/scaffold-base@0.3.5

## 2.0.0

### Major Changes

- 626ffc1: Remove the deprecated `-render-icon-*` and `-render-custom-icon-*` glyph classes and the `deprecatedAliases` option from `iconGlyphsCss`. Replace those classes with `-icon-*`; the shipped `icons.css` now emits only canonical glyph classes.

### Patch Changes

- 626ffc1: Give a bare `.instui-button` the same border as `-color-primary` (including hover and active), so a default button is fully primary instead of primary with a transparent border.
- 626ffc1: Match glyph class tokens instead of arbitrary `-icon-` substrings in the shared painter and icon-aware component styles, preserving deprecated icon aliases without disturbing Canvas icons.
- 626ffc1: Align responsive utilities with the canonical breakpoint scale, and let the canvas-theme-editor shell progressively hide labels and reduce page padding on narrow viewports.
- Updated dependencies [626ffc1]
  - @pantoken/utils@1.2.0
  - @pantoken/tokens@0.7.0
  - @pantoken/scaffold-base@0.3.4

## 1.3.0

### Minor Changes

- f475012: `dist/icons.css` is now self-contained: it declares the `--instui-icon-*` values alongside the
  `.-icon-<name>` glyph classes. It previously shipped only the mapping, so loading it without the full
  token sheet left every glyph unpainted — a filled square where the mask should be. This matches what
  `dist/icons/<name>.css` and the icon plugin bundles already did. `iconGlyphsCss` takes a new `values`
  option to opt into the same behavior.
- f475012: Upgrade the vendored Instructure UI sources to 11.7.7. Add the canonical `ai-spinner` icon and AI Spinner variants, including `variant="ai"` and `variant="ai-on-color"` on the web component. Mark Spinner as requiring icon CSS in the CDN capability manifest.

### Patch Changes

- f475012: Fix icon-only `instui-button` geometry when a tooltip bubble is composed directly on the button. The tooltip `.tip` child no longer contributes to the trigger's intrinsic inline size, and icon-only button selectors now treat a screen-reader label plus tooltip bubble as label-less for square sizing and glyph centering.
- f475012: Set text decoration on base button, allowing anchors to use button styles.
- f475012: Fix tooltip placement in RTL: the top/bottom bubble flips its centering translate under `:dir(rtl)` so it stays under its trigger instead of drifting to the side, and the start/end gap now follows the inline direction.
- f475012: Keep icon-only buttons square when their inline size includes padding.
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/scaffold-base@0.3.3
  - @pantoken/tokens@0.6.0
  - @pantoken/utils@1.1.0

## 1.2.3

### Patch Changes

- 091942b: Update Alert structure to specify `.button-group` max button count.

## 1.2.2

### Patch Changes

- 9ba476b: Fix glyph placement when a `-icon-*` modifier is applied to button and link action controls, keeping
  button-like links aligned and spaced correctly while preserving the underlying component styling.
  Buttons with only an icon and optional screen-reader label now use a square aspect ratio at every
  size.
- @pantoken/scaffold-base@0.3.2

## 1.2.1

### Patch Changes

- 23c9ffb: Update Alert floating and inline treatments, including automatic action button styling. Preserve
  semantic status colors when applying custom theme colors.
- 23c9ffb: fix incorrect component wrapper on pill example
- 23c9ffb: Use resolved modifier-bearing colors directly in component, CSS, and Pendo output.
- Updated dependencies [23c9ffb]
  - @pantoken/tokens@0.5.0
  - @pantoken/utils@1.0.3
  - @pantoken/scaffold-base@0.3.1

## 1.2.0

### Minor Changes

- 1bbe6c6: Upgrade the vendored Instructure sources to design tokens v1.9.0 and InstUI 11.7.6. The token IR now includes the new pastel and pill contracts, with alert and pill implementations aligned to the upstream spacing, sizing, color, and typography changes. Banner continues to use its hand-authored behavior while consuming the upstream pastel-backed banner tokens. The core icon reader supports the updated InstUI Lucide export format, and removed upstream tokens and icons are recorded through the compatibility ledger.

### Patch Changes

- 1bbe6c6: Keep Alert backgrounds and borders fixed when custom theme colors are active.
- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0

## 1.1.4

### Patch Changes

- c22ba83: Mark 'ash' as a deprecated color in avatar

## 1.1.3

### Patch Changes

- 0bde734: Keep code left-to-right in RTL contexts, and let a host localize the demo runner's view tabs.

  - `prose.css` isolates `code` and `pre` as LTR runs, so class names made of bidi-neutral characters
    (`.--bg-<name>`) no longer render reordered inside Arabic, Hebrew, or Persian prose.
  - The runner's code panes stay left-to-right even when the embedding page is RTL.
  - `resolveDemo`/`demoMarkdownIt` accept `labels` (and the per-page `localeLabels`) to translate the
    runner's `Result`/`HTML`/`CSS`/`JS` tabs; without them the runner keeps its English defaults.

## 1.1.2

### Patch Changes

- Updated dependencies [28e42c9]
  - @pantoken/scaffold-base@0.3.0

## 1.1.1

### Patch Changes

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2

## 1.1.0

### Minor Changes

- 7d964ee: Add an `-on-color` modifier to `button`, for placing a button on a coloured (non-neutral) surface.
  Composed with `-color-primary` (default), it fills white with dark text; composed with
  `-color-secondary`, it stays transparent with a white border and text. All states (rest, hover,
  active, disabled) read from the on-color colour tokens.

### Patch Changes

- 7d964ee: Align button, banner, and Pendo button styling with the BaseButton component tokens, add the button-group wrapper gap, and temporarily rewrite secondary and tertiary button light-mode tokens to the current Figma values while preserving the existing dark-mode values.
- 7d964ee: Rewrite close-button component: use icon color tokens for base color and disabled states, add explicit -size-md modifier, add -on-color variant with full state support (hover, active, disabled) using ghost-on-color backgrounds, and deprecate -color-inverse as a functional alias of -on-color.
- 7d964ee: Move the `button` component's static rules to a `.css` source file (`button.css`), and switch its
  emitted selectors from flat `.instui-button.-modifier` chains to a `@scope (.instui-button) { & }`
  block. Classes, modifiers, and behavior are unchanged; only the emitted selector shape differs.
- 7d964ee: Move the `text-area`, `simple-select`, `number-input`, `input-group`, and `heading` components'
  rules to static `.css` source files, inlining the previously-shared `fieldControlBase`/
  `inputFacadeBase`/`headingLevelRules` chrome as literal declarations. Emitted selectors switch to
  `@scope (.instui-<component>) { & }` blocks. Classes and modifiers are unchanged; `input-group` also
  gains documented `@part` entries for its `.before`/`.after` content slots.
- 7d964ee: Remove dead code left behind by the form-controls CSS migration: the unused `field-controls.ts` helper module and the unused `SELECT_CHEVRON`/`CHEVRON_UP_ICON`/`CHEVRON_DOWN_ICON` constants in `helpers.ts` (superseded by the `.css` records' inlined `var(--instui-icon-*)` masks).
- 7d964ee: Move the `text-input` component's rules to a fully static `.css` source file (`text-input.css`),
  inlining the shared field-control chrome as literal `var(--instui-component-text-input-*)`
  declarations instead of interpolating them at build time. Emitted selectors switch to
  `@scope (.instui-text-input) { & }`. Also adds an explicit `-size-md` modifier as a first-class
  twin of the (default) medium base rule. Classes and modifiers are otherwise unchanged.
- 7d964ee: Move the `view` component's static base rule and cssdoc block to a `.css` source file (`view.css`),
  switching its emitted selector to `@scope (.instui-view) { & }`. The programmatically-generated
  background/border/shadow/display/position/overflow/cursor modifier rules are merged in via
  `appendGenerated()` so they land inside the same `@scope` block. Classes and modifiers are unchanged.
- 7d964ee: This is a no-op changeset to satisfy changeset coverage for packages with transitively modified lock files but no code changes.
- 7d964ee: Make direct, unmodified close buttons small by default in alerts and banners.
- 7d964ee: New package `@pantoken/tinymce` provides TinyMCE + CodeMirror integration for pantoken design
  system. Exports five capabilities:

  - **Phase 1:** Content-CSS wiring (pantokenContentCssUrls, injectContentStylesheet)
  - **Phase 2:** TinyMCE plugins (templates, source-toggle)
  - **Phase 3:** Three browse+insert pickers (components/icons/logos) with dynamic CSS injection
  - **Phase 4:** CodeMirror HTML linter validating .instui-* tokens
  - **Phase 5:** CodeMirror autocomplete for component/modifier IntelliSense

  Merged model combines @pantoken/components, @pantoken/plugin-custom-components, and
  @pantoken/plugin-simple-icons metadata for unified token validation and discovery.

  Also exports model.json and manifest.json from @pantoken/components and
  @pantoken/plugin-simple-icons respectively for programmatic access to component and icon
  definitions.

- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/tokens@0.3.1
  - @pantoken/plugin-colors@0.1.3
  - @pantoken/utils@1.0.2
  - @pantoken/scaffold-base@0.2.1

## 1.0.3

### Patch Changes

- f053604: Add `@remarks` to 18 top-level components that previously only had a
  `@summary` (billboard, close-button, context-view, file-drop, heading,
  img, in-place-edit, input-group, number-input, pill, popover,
  range-input, simple-select, spinner, text, text-area, text-input,
  tooltip). Each remark adds composition rules, non-obvious states, or
  distinctions from similar-sounding components — richer text for
  downstream semantic search over component docs, and clearer guidance
  for anyone reading the generated CSS API reference.

## 1.0.2

### Patch Changes

- 8aa88bb: Document the previously-undocumented `tabs` `-overflow-scroll` and `checkbox` `-required` modifiers.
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

- 8aa88bb: format and lint component modifiers
- 8aa88bb: Fix cssdoc consumer-side lint incorrectly flagging `@global` utility modifiers (e.g. `--p-lg`,
  `--mt-2xl`, `--mx-none` from the spacing/gap/layout/etc. utilities) as `unknown-modifier` when chained
  onto a component outside `@pantoken/components`' own scope. The utilities are authored in `.ts`, so
  their doc comments only ever existed in the unminified `generated/utilities.css` — which no
  `cssdoc.jsonc` referenced as a `providers` entry. Wired it into the root config and the `layouts`/
  `custom-components` configs alongside the existing `_records.css` entry. Also removed
  `modifierConvention`/`inlineComments` re-declarations in `layouts`/`custom-components` that were
  already inherited from the root config.
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/utils@1.0.1
  - @pantoken/plugin-colors@0.1.2
  - @pantoken/tokens@0.3.0
  - @pantoken/scaffold-base@0.2.0

## 1.0.1

### Patch Changes

- 343c59d: Codify the alert component as the modern authoring reference by adopting scoped root nesting, local typed utility properties, and updated conventions documentation.
- 343c59d: Tag `drawer-layout`'s `-should-overlay-tray` modifier with `@interaction`, matching `alert`'s `-timeout` and `progress-circle`'s `-should-animate` — it's toggled by the `@pantoken/interactions` responsive-overlay behavior, not authored directly.

## 1.0.0

### Major Changes

- aaf4751: Global utility modifiers (background/text/border color, border-radius, border-width, box-shadow, font-weight, font-family, line-height, opacity, display, text-align, position, overflow, cursor, stacking, mask, truncate, margin/padding/gap spacing) are now spelled with a **double dash** (`--bg-secondary`, `--mt-xl`, `--display-flex`, ...) instead of a single dash (`-bg-secondary`). This is a breaking rename: the old single-dash global-modifier classes no longer exist.

  Why: a single-dash global modifier could collide in name with — and lose the cascade to — a component's own single-dash modifier, entirely dependent on unpredictable CSS import order (`cssdoc.jsonc`'s `globalPrecedence` only ever affected generated documentation, never real browser cascade). The `--` namespace never collides, and now wins deterministically via the modifier class repeated 3x, giving it (0,3,0) specificity — a guaranteed edge over any 2-class component-modifier compound, regardless of source order.

  This also means every global modifier now works on **any** registered component automatically — core (`@pantoken/components`) or plugin-authored (e.g. `@pantoken/plugin-custom-components`'s `card`/`agent-shell`) — with no per-package enumeration and no author effort, and `spacing` gained the same chainable behavior other utilities already had (previously bare-only, to avoid a real ~3s/940KB generation-time regression from enumerating every core component per rule — the new mechanism has a fixed selector size per rule regardless of component count).

  `@pantoken/utils`'s `colorUtilitiesCss`/`tokenUtilitiesCss` dropped the `chainTargets` option (superseded by the new `globalModifierSelector` mechanism, exported from `@pantoken/utils`). `@pantoken/plugin-primitives`'s font-family/font-weight utility classes (built on `tokenUtilitiesCss`) are renamed the same way; its color (`bg`/`fg`/`border`) classes are unaffected (authored separately, not through the shared helper).

### Minor Changes

- aaf4751: `colorUtilitiesCss` now emits `.--color-<name>` as an alias of `.--text-<name>` (same declaration, either class name works). `@pantoken/components`'s semantic text-color utilities (`--text-danger`, `--text-secondary`, ...) gain the matching `--color-*` class for free.

### Patch Changes

- Updated dependencies [aaf4751]
- Updated dependencies [aaf4751]
  - @pantoken/utils@1.0.0
  - @pantoken/tokens@0.2.4

## 0.7.1

### Patch Changes

- e6c0d3b: Embed each `@memberOf` member's ancestor path in its own `@structure` via `@component <parent> { … }`
  (replacing the older `@scope (.pfx-<parent>) { … }` doc wrapper), and complete parent-side `@structure`
  blocks (`breadcrumb`, `calendar`, `list`, `menu`, `modal`, `pagination`, `side-nav-bar`, `table`, `tabs`)
  so every documented member appears in its parent's structure tree.
- e6c0d3b: Add a new `drawer-layout` CSS component with `tray`, `handle`, and `content` members in `@pantoken/components`.

  Extract DrawerLayout command and responsive-overlay wiring into a shared `initResponsiveOverlay()` behavior in `@pantoken/interactions` (named for the interaction it provides, not the component), and wire both the interactions entry point and the web component to import it.

  Update interactions capability metadata so `drawer-layout` is marked as `both` (CSS + JS).

- e6c0d3b: `known-syntax-issues.json` entries can now declare `supplemental` tokens to add to the IR alongside a patched value, for upstream bugs that squash two properties into one bad string (e.g. `--instui-component-text-content-quote-font-weight: "Medium Italic"` now also emits `--instui-component-text-content-quote-font-style: italic`). `@pantoken/utils`' token syntax validator also gains a real `font-style` property mapping. The component CSS/utilities and `base.css` that hand-authored a `500`/`italic` literal fallback for the broken token now reference it directly.
- e6c0d3b: Fix `tray`'s slide-in transform to mirror automatically under an ancestor `[dir="rtl"]`, so the default (start) and `-placement-end` edges open from the correct physical side in right-to-left layouts without extra markup.
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/utils@0.5.0

## 0.7.0

### Minor Changes

- 90ce910: Add auto-collapse to the breadcrumb based on window size using media queries.
- 90ce910: `responsiveUtilitiesCss`/`responsive`: the breakpoint scale now comes from
  `--instui-component-tray-width-*` instead of a hand-typed `sm`/`md`/`lg`/`xl` @ 30/48/64/80rem
  scale — **breaking**: values shift to `xs`/`sm`/`md`/`lg`/`xl` @ 16/20/30/48/62em (a new `xs` tier,
  and every existing tier's threshold moves down one step). Each scale tier now also emits a
  long-form-spelling alias (`x-small`…`x-large`) and a device-name alias
  (`mobile`/`phablet`/`tablet`/`laptop`/`desktop`) alongside the short name — e.g.
  `.instui-hidden-max-lg`, `.instui-hidden-max-large`, and `.instui-hidden-max-laptop` are equivalent.

  Also adds two new, unscaled breakpoint tiers for the main content area's max-width — `content` and
  `content-full-width` — themed (1100px/1580px in `rebrand`, 59.25em in `canvas`/`canvasHighContrast`).

  Adds `-show-max-<bp>`/`-show-min-<bp>` (and their `-cq-show-*` container-query twins) as the inverse
  of `-hidden-max-*`/`-hidden-min-*`: hidden by default (`display: none`), then `revert`ed back to
  their natural display only inside the matching breakpoint range. Same short/long-form/device-name
  alias scheme as the hide classes.

  Long-form and device-name classes (`-hidden-max-small`, `-hidden-max-phablet`, etc.) are now
  documented as `@deprecated` aliases of the short name (`-hidden-max-sm`), matching the codebase's
  existing `-size-small`/`-size-sm` convention. Every `-hidden-max-*`/`-hidden-min-*` class (and its
  `-cq-` container-query twin) is individually documented, the `@media`/`@container` breakpoint
  thresholds describe the boundary itself (not the hide behavior), and the breakpoint scale is now
  also exposed as inspectable `--pantoken-bp-*` `@property` custom properties (informational only —
  they don't affect the compiled thresholds) whose scale-tier values consume the real
  `--instui-component-tray-width-*` tokens.

  `breadcrumb.link`'s trail-collapse breakpoint now uses the `@pantoken/plugin-theme-custom-media`
  `--breakpoint-large-down` alias instead of a hardcoded `max-width: 48rem` (still 48em/`lg`/`large`
  under the new scale, so this specific component's behavior is unchanged).

- 90ce910: Make `view`'s and `text`'s key-value modifiers (background, border, shadow, display, position,
  overflow, cursor, colour, weight, size) available globally, without requiring the `.instui-view`/
  `.instui-text` base class:

  - Every one of these modifiers now also works as a bare, standalone class (`instui-bg-secondary`) and
    as a component-attached alias on any other component (`.instui-button.-bg-danger`) — the same dual
    pattern `spacing`/`gap` already used, generalized via a new shared `GLOBAL_ALIAS_TARGETS`/
    `globalSelectors()` helper.
  - Reuses existing global class words (`bg`, `text`, `border`, `border-radius`, `border-width`,
    `box-shadow`, `display`, `text-align`, `font-weight`) rather than inventing parallel vocabulary; only
    genuinely new concepts get a new utility (`position`, `overflow`, `cursor`, a new `font-size`
    utility, and a global `mask`/`mask-fullscreen`/`mask-blur` copy of the `mask` component's modifiers).
  - `view` and `mask` moved from `utilities/` to `components/` (still exported as `viewCss`/`maskCss`
    from the package root — their own chained modifiers are unchanged) so they can participate in the
    same component-list the dual selectors chain onto.
  - `@pantoken/utils`'s `colorUtilitiesCss`/`tokenUtilitiesCss` gained an optional `chainTargets` option
    for the dual-selector behavior, and `colorUtilitiesCss` now accepts explicit `[name, value]` pairs
    (not just prefix-relative names) so a component's own token family can feed the same class word.
    Also fixes a doc/code mismatch: the text-colour utility's class is now `.instui-text-<name>` (as its
    own doc comment always claimed), not `.instui-fg-<name>`.
  - `cssdoc.jsonc` pins `globalPrecedence: "base"` explicitly, so a component's own modifier always wins
    over a same-named global-utility copy.
  - `responsive`'s viewport/container show-hide classes stay bare-only (not dual-chained) — their
    breakpoint × infix × alias-name surface is already large enough that adding ~70 more chained
    selectors per rule makes the shared alias post-processors unusably slow.

- 90ce910: `breadcrumb` now renders as a semantic `<nav><ol><li class="link">…</li></ol></nav>` trail instead
  of a flat `<nav><span class="link">…</span></nav>` list, matching the WAI-ARIA breadcrumb pattern.
  **Breaking for existing markup**: the flex layout, gap, and font-size that used to live on
  `.pfx-breadcrumb` now live on `.pfx-breadcrumb > ol`, and each crumb must be an `<li>` instead of a
  `<span>`. `breadcrumb.link` and the `link` component now document how to pair `.pfx-breadcrumb` with
  the `responsive` utility's `-hidden-max-md`/`-hidden-min-md` classes and a `.pfx-link` to reproduce
  InstUI's "Breadcrumb becomes a Link under ~768px" behavior in pure CSS.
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

- 90ce910: Update truncate to apply line clamping on the base class and remove the `-lines` modifier contract.

  The `truncate` component now reads `--lines` directly on `.instui-truncate` / `.pfx-truncate` and no longer exposes a separate `-lines` modifier path.

### Patch Changes

- 90ce910: Adopt cssdoc's `@alias` tag for modifiers that are pure renames (no behavior change), reserving
  `@deprecated` for true deprecations from the color/spacing normalization work. `-toggle`,
  `-show-border`, `-has-shadow-false`, `-size-small`, `-type-new-error`, `-should-animate-on-mount`, the
  `--value-now`/`--value-max` custom properties, and the responsive long-form/device-name breakpoint
  classes are now documented as `@alias` instead of `@deprecated`. Avatar's `-color-accent*`, alert's
  `-variant-*`, and progress(-circle)'s `-meter-color-*` remain `@deprecated`. All aliased modifiers keep
  their functional CSS twin; only the generated docs badge changes (blue "Alias" vs. red "Deprecated").
- Updated dependencies [90ce910]
  - @pantoken/utils@0.4.0
  - @pantoken/tokens@0.2.3

## 0.6.0

### Minor Changes

- db834de: `@pantoken/components`: added a `gap` utility (`.instui-gap-<step>`, component-attached like margin/padding) and a fully long, word-spelled spelling for every margin/padding/gap class (`-margin-bottom-small` alongside `-mb-sm`), both component-attached (including `view`). Every component and the `view` utility now document wildcard `@modifier -m*`/`-p*`/`-gap*` families so consumer-side cssdoc lint (`@cssdoc/eslint-plugin`'s `valid-class-usage`) doesn't flag a chained spacing/gap modifier as unknown.

  `@pantoken/utils`: exported the shared spacing scale (`SPACING_STEPS`, `SPACING_AUTO_STEP`) so `@pantoken/components` and `@pantoken/interactions` share one source instead of two hand-maintained copies.

  `@pantoken/interactions`: `resolveSpace`'s keyword table is now built from the shared scale (no behavior change).

### Patch Changes

- Updated dependencies [db834de]
  - @pantoken/utils@0.3.0
  - @pantoken/plugin-transition@0.3.2

## 0.5.1

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/plugin-transition@0.3.1
  - @pantoken/utils@0.2.6

## 0.5.0

### Minor Changes

- 853659c: Add arbitrary maximum values and InstUI-compatible animation support to ProgressBar and
  ProgressCircle.

  Both components now expose `--min`, `--value`, and `--max`, keep deprecated `--value-now` and
  `--value-max` aliases, and share their InstUI transition rules through the transition plugin.
  ProgressCircle also exposes `--animation-delay`, keeps the deprecated `-should-animate-on-mount` and
  `-shold-animate-on-mount` aliases, and uses the same timeout behavior in plain HTML and web
  components. The ProgressBar web component retains its meter between attribute updates so
  `should-animate` transitions remain functional.

  Their cssdoc records restrict usage to native `progress` and `meter` elements. Both web components
  render `progress` for zero-based ranges and switch to `meter` when `min` is non-zero.

- 853659c: Add InstUI-compatible timeout dismissal to Alert. Class-based alerts accept a millisecond
  `--timeout`, emit a cancelable `dismiss` event, and remove themselves through the Alert interaction
  bundle, with fades driven by `@pantoken/plugin-transition`. Per-component IIFEs now retain their
  initialization side effects, and the web component shares the same removal behavior directly.
- 853659c: `progress-bar` and `progress-circle` now style a `:indeterminate` state (a native `<progress>` missing its `value` attribute, or fed a bad `--value`) so it reads as loading instead of rendering a broken or empty meter. This isn't part of InstUI — it's a pantoken best guess: `progress-bar` animates `.bar` as a sliding segment, `progress-circle` spins its ring at a fixed arc, and both hide `.value`. `<meter>` has no indeterminate state and is unaffected.
- 853659c: `progress-bar` and `progress-circle` now expose an explicit `-size-md` modifier (with the auto-generated `-size-medium` long-form alias), matching the medium default instead of only being reachable by omitting a size modifier.
- 853659c: Avatar: default border now matches InstUI's `showBorder` behavior — only avatars without an image
  get the ring by default. Add `-show-border-always` and `-show-border-never` modifiers to force the
  border on or off; `-show-border` is now a deprecated alias of `-show-border-always`.
- 853659c: `progress-bar` now nests `.value` as a sibling of `.bar` inside the root, replacing the flat `.pfx-progress-value` class — matching how `progress-circle` nests its own `.value` part. Add the new `-render-value-inside` modifier to center `.value` over the track instead of beside it, mirroring InstUI's `ProgressBar` `renderValueInside` prop.

### Patch Changes

- Updated dependencies [853659c]
  - @pantoken/plugin-transition@0.3.0

## 0.4.1

### Patch Changes

- d4ba8fe: Increase timeout headroom for heavy integration tests to reduce timeout flakes in parallel and slower CI runs.

## 0.4.0

### Minor Changes

- 47f3275: abstract component interactions into shared package
- 47f3275: Add component-attached spacing helper aliases so utilities like `.instui-mb-sm` can also be used as `-mb-sm` modifiers on any InstUI component class.

  Also add the `none` spacing step alias that maps to the shared `space-none` token (same value as `0`).

### Patch Changes

- 47f3275: Document the wildcard `-icon-*` modifier on the icon utility so cssdoc and IDE checkers can reference it properly.
- 47f3275: add toggle example to checkbox documentation

## 0.3.0

### Minor Changes

- 7879f6b: support exporting individual icons

## 0.2.9

### Patch Changes

- 658021f: Generated stylesheets (`base.css`, `components.css`, `prose.css`, `select.css`) now pass through `applyMinify({ flatten: true })` during the generate step, consistent with the cross-pipeline flattening approach. No behavioral change — component CSS does not contain `@property` blocks.

## 0.2.8

### Patch Changes

- f97aeb6: **`@pantoken/plugin-logos`** — adds a `current-color` color mode. Six new source SVGs (one per brand: canvas, igniteai, instructure ×2, learnplatform, mastery, parchment) use `currentColor` so the logo adapts to the surrounding text color via CSS. The generate script now recognises `current-color` as a valid mode; new tokens follow the `--instui-logo-<product>-<layout>-current-color` naming convention.

  **`@pantoken/pendo`** — CSS architecture cleanup and token aliases:

  - File structure renamed: `manual.css` → `vars.css`, `view.css` → `chrome.css`; `video.css`, `img.css`, and `mask.css` merged into `chrome.css`. The `"icons"` cascade layer is removed; `"vars"` and `"chrome"` replace `"manual"`, `"view"`, `"mask"`, and `"img"` in `LAYER_ORDER`.
  - New `--pendo-*` aliases in `vars.css`: `--pendo-space-0`, `--pendo-alert-indent`, `--pendo-embedded-width`, `--pendo-overlay-width`, `--pendo-input-border-style` (workaround for missing upstream border-style token). All 38 `--instui-component-shared-tokens-spacing-general-space-none` references replaced with `--pendo-space-0`.
  - Focus-outline delegation extended: `select._pendo-multi-choice-poll-select`, `._pendo-open-text-poll-input`, and `input.pendo-radio` added to `FOCUSABLES`; verbose 5-declaration `:focus` outline blocks removed from `select.css`, `textarea.css`, and `radio-group.css`; only component-specific `background`/`border-color` resets and radio sibling suppression remain.
  - Radio-group token overrides resolved: `width`/`height` corrected from `--instui-component-shared-tokens-spacing-general-space-lg` to `--instui-component-radio-input-control-size-sm`; checked-inset `/ 2` compensation removed; `@TODO` comments cleared.
  - `@layer` order declaration moved inside `@scope` (was previously hoisted outside by `addScope`, making it dead code); `addScope` now only hoists `@property` at-rules.

  **`@pantoken/components`** — adds `/* fallow-ignore-next-line css-duplicate-block */` comments to structurally required duplicate declaration blocks: the visually-hidden clip pattern in `alert.css`, `form-field-messages.css`, and `screen-reader-content.css`; vendor pseudo-element pairs in `range-input.css`.

## 0.2.7

### Patch Changes

- 2b814bd: Restore elevation and focus-outline foundation variables in the docs site's custom multi-theme token sheet.

## 0.2.6

### Patch Changes

- Updated dependencies [8391068]
  - @pantoken/utils@0.2.5

## 0.2.5

### Patch Changes

- 0306bf4: Add explicit type annotations required by `isolatedDeclarations`; no API changes.
- Updated dependencies [0306bf4]
  - @pantoken/utils@0.2.4

## 0.2.4

### Patch Changes

- Updated dependencies [2e5bb88]
  - @pantoken/utils@0.2.3

## 0.2.3

### Patch Changes

- 424f57a: Internal code-quality baseline: dead-code removal, behavior-preserving refactors of oversized/complex functions, TSDoc coverage on exported symbols, and expanded test coverage to the new 85% floor. No API or behavior changes.

## 0.2.2

### Patch Changes

- @pantoken/utils@0.2.2

## 0.2.1

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/plugin-colors@0.1.1
  - @pantoken/utils@0.2.1

## 0.2.0

### Minor Changes

- c8b956d: # CDN distribution: lean token sheet, component-icons, and web-component drop-ins

  Publish the files the CDN combine URLs (and the docs picker) point at:

  - **`@pantoken/css`** — new `style.lean.css` export: the full sheet minus the
    `--instui-icon-*` glyph set (~22.5 KB gzip vs ~140 KB), the recommended CDN
    foundation. Both sheets now carry the elevation + focus-outline custom
    properties. Adds a runtime dependency on `@pantoken/utils`.
  - **`@pantoken/components`** — new `component-icons.css` export (the ~11 icons the
    component sheets reference), so a per-component CDN load resolves its icons
    against the lean sheet. The elevation + focus-outline custom properties are no
    longer defined in `components.css`/`base.css` — they now ship in the token
    sheet, so load a token sheet alongside the component CSS (already required for
    all other tokens). Adds a runtime dependency on `@pantoken/utils`.
  - **`@pantoken/web-components`** — `register(target, { only })` registers a subset
    of elements (nested dependencies pulled in automatically); new
    `dist/web-components.iife.js` `<script>` drop-in. The `foundationCss` export and
    its auto-injected `<style>` are removed — the required token sheet now carries
    those custom properties.
  - **`@pantoken/utils`** — now owns the elevation + focus-outline declaration
    builders (`elevationDeclarations`, `focusOutlineDeclarations`, `focusOutlineRules`,
    `ELEVATION_NAMES`, `FOCUSABLE_SELECTOR`) so the token sheet can emit them.

### Patch Changes

- Updated dependencies [c8b956d]
  - @pantoken/utils@0.2.0

## 0.1.1

### Changed

- Updated internal workspace dependency versions.

## 0.1.0

### Added

- Initial release of @pantoken/components.
