# @pantoken/pendo

An Instructure-styled global stylesheet for Pendo guides, built on pantoken tokens.

Pendo injects guide HTML into a host page. This renders that guide DOM (`._pendo-*`) to match Instructure UI: buttons, cards, popovers, alerts, banners, selects, text areas, radios, NPS and number-scale polls, dividers, images, and video. The component CSS is ported from `@instructure/pendo-global-css`; pantoken supplies the `--instui-*` token layer and assembles the result.

## Install

```sh
npm i @pantoken/pendo
```

Also available as `pantoken/pendo`.

## Use

Import the ready-made stylesheet, or the static file:

```ts
import { pendoCss } from "@pantoken/pendo";
```

```css
@import "@pantoken/pendo/global.css";
```

Or build a variant:

```ts
import { buildPendoCss } from "@pantoken/pendo";

const css = buildPendoCss({
  theme: "canvas", // token theme (default "rebrand")
  scope: true, // wrap in @scope for containment (default true)
  important: true, // add !important so guide styles beat Pendo's (default true)
  prune: true, // tree-shake unused --instui-* tokens (default true)
});
```

### CLI

```sh
pantoken generate pendo --out ./pendo
pantoken generate pendo --out ./pendo --theme canvas --no-scope --no-important
```

Writes `global.css`.

The stylesheet styles disabled buttons and links, including those marked with `aria-disabled="true"`,
and natively disabled selects, text areas, and survey radios. ARIA alone doesn't prevent activation;
Pendo or the host application must block the action. Select indicators and radio selections remain
visible in forced-colour mode. Selected rating buttons are also underlined so their state doesn't
rely on colour alone.

The first preserved comment starts with a package coordinate such as
`/*! @pantoken/pendo@0.3.13` and contains the Lucide and Feather notices for the bundled glyphs.

## Banner guides

Pendo themes accept one additional class. Any class containing `instui` activates this stylesheet
without styling the surrounding application. For a `lightboxBlank` guide, plain `instui` selects a
violet banner with a lightbulb glyph. Add compact suffixes to the same class to change its treatment:

| Suffix           | Treatment                      |
| ---------------- | ------------------------------ |
| `-sea`           | Sea background and icon swatch |
| `-megaphone`     | Megaphone glyph                |
| `-poll`          | Question-message glyph         |
| `-canvas`        | Reversed Canvas icon           |
| `-parchment`     | Reversed Parchment icon        |
| `-mastery`       | Reversed Mastery icon          |
| `-learnplatform` | Reversed LearnPlatform icon    |

Suffixes compose inside that one class. For example, `instui-sea-poll` is a sea banner with the poll
glyph. Use `instui-alert-info` (or `-danger`, `-success`, `-warning`) for an alert, and
`instui-popover` for a popover. Banner spacing and heading typography respond to the guide
container's inline size: widths at or below the InstUI `sm` breakpoint (`30em`) use compact values,
while wider content placements use relaxed values. No authored size class is required.

Inside a banner, Pendo primary and custom buttons use the filled primary-on-colour treatment.
Secondary and tertiary buttons use the transparent resting treatment and filled interaction states;
the guide close button keeps its standard appearance and receives banner-specific positioning.

### Banner popovers and surveys

Prefix the class with `instui-banner` to give a popover or survey the banner surface, icon swatch,
and spacing while keeping its overlay drop shadow. Suffixes still compose, so `instui-banner-poll` is
a violet survey with the question-message glyph and `instui-banner-sea-megaphone` is a sea one with a
megaphone.

This is keyed on the class rather than on Pendo's layout, because Pendo ships survey layouts we do
not enumerate — a PMF survey arrives with no `data-layout` at all, an NPS survey with
`data-layout="bannerNpsSurvey"`. Both pick up the treatment from the same class. Alerts ignore
`instui-banner` and keep their sidebar strip.

Sizing still follows the guide container, so a narrow anchored survey renders compact while a
full-width one renders relaxed.

## How it fits together

- **Token layer** — pantoken's `@pantoken/css` emits the `--instui-*` custom properties, scoped to the guide container `[class*="instui"]`. This is the drop-in replacement for pendo-styles' generated `vendor/tokens.css`.
- **Component layers** — the ported `._pendo-*` rules, assembled in a fixed `@layer` cascade order. Layered `!important` is what keeps guide styles above Pendo's own unlayered `!important`.
- **Package-local transforms** (`src/plugins/`, PostCSS, scoped to this package — Pendo deployment behavior, not general pantoken plugins):
  - `add-important` — adds `!important` to component declarations.
  - `add-scope` — wraps everything in `@scope ([class*="instui"]._pendo-step-container)` for DOM containment.
- **Token pruning** — [`@pantoken/plugin-prune-custom-props`](../../plugins/postcss/prune-custom-props), a shared plugin (any renderer built on the full token layer wants it). It tree-shakes the token set to only what the guide references, dropping ≈1,800 unused icon data-URIs — the full build is ~95 KB instead of ~1.7 MB.
- **Focus ring** — `focusOutlineDeclarations()` + `focusOutlineRules()` from [`@pantoken/components`](../../formats/components) build the animated ring for the plain focusables (`._pendo-button`, `._pendo-close-guide`, `._pendo-text-link`) in a last-declared `instui.focusOutline` layer. (The ring used to be a standalone plugin; it now ships in `@pantoken/components`, which also bakes it into `base.css`.) Components with custom focus behavior (select/textarea background resets, the radio and number-scale sibling outlines, the card's `:focus-visible` reset) keep their own rules, referencing the `--instui-focus-outline-*` tokens.

Every `var(--instui-*)` the ported CSS references resolves against pantoken's token layer — a test asserts full coverage.

For local checks, `tests/fixtures/accessibility.html` loads `generated/global.css` from a server
rooted at the workspace. Run `vp run @pantoken/pendo#embed` and `vp run @pantoken/pendo#generate`
first. The fixture exercises representative markup, not Pendo's runtime.

## Not included yet

These are deployment concerns handled downstream in pendo-styles and are left to the consumer:

- Per-app guide-prefix rewriting (`guide-<theme>` → `guide-<app>-<theme>`).
- Dark-mode format conversion (this ships `light-dark()` as-is).
- Per-app `overrides.css`.

## Credits

Component CSS ported from [`@instructure/pendo-global-css`](https://github.com/instructure) (MIT).

## License

MIT AND ISC. See `LUCIDE-LICENSE` for the Lucide and Feather notices.
