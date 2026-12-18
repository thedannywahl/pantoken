# `@pantoken/web-components`

Shadow-DOM custom elements built over the `@pantoken/components` CSS. A `wrapper(tag, css, render,
display)` covers pure-presentational elements; behavioral elements are bespoke classes.

## Runtime graph must stay Node-free

This package ships to the browser (the docs client registers it). Anything in the runtime graph is
bundled into the client. A **value** import of a postcss-based `@cssdoc/*` package makes rolldown
inject a `createRequire`/`node:module` shim into `dist/index.mjs`, which throws `createRequire is not
a function` at app init and kills all client JS. Keep `@cssdoc/*` value imports out of `src/` —
type-only imports are fine (erased at build); value imports belong in build scripts and tests.

## Shadow CSS is co-located `.css` → `?inline`

- Shadow CSS lives in co-located `src/**/*.css` files — the lint, format, and docs source of truth.
- Elements import their co-located CSS with `?inline`; Vite+ bundles `@tsdown/css`, which returns the
  processed stylesheet as a tree-shakeable string for the shadow `<style>`.
- The CSS finalizer strips doc comments and minifies the inline string, so cssdoc records stay in the
  source `.css` files without shipping as runtime bytes.
- Use `?inline`, not `?raw`: `?inline` is the shared Vite/`@tsdown/css` contract and works in pack,
  dev, and test.

## `register()` and the tag prefix

`register(target?, { prefix })`. The `prefix` option is typed `string` — `null` is a type error, unlike
`@pantoken/components`, where `prefix: null` opts out. A prefix is **always** applied because a custom-element name must
contain a hyphen (`<icon>` is invalid). A non-empty string wins (`{prefix:"x"}` → `<x-icon>`); anything
falsy or whitespace falls back to `DEFAULT_PREFIX = "instui"` — it never drops elements. Implementation
is low-churn: internal code keeps its canonical `instui-<base>` literals, and `register` shadows the
registry with a scoped adapter that rewrites `instui-<base>` → `${prefix}-<base>`. Cross-element
nesting uses `ctx.tag("calendar")` so the prefix propagates.

`register()` also injects `foundationCss()` once into `document.head` as `<style
id="pantoken-foundation">` — a `:root` block built from `elevationDeclarations()` +
`focusOutlineDeclarations()`. Those tokens aren't in the plain token sheet, so without it a consumer
loading only the module + `@pantoken/css` gets no shadows or focus rings (custom props pierce the
shadow boundary). It's guarded on `typeof document` so the registry-only test path skips it, and
exported for SSR inlining.

## Structure

`src/index.ts` is a barrel. Most bespoke elements live in `src/elements/<name>.ts`, one
`ElementDefinition` each; the presentational wrappers for component records without bespoke behavior
are grouped in `src/elements/component-elements.ts`. Add definitions to `DEFINITIONS[]` and names to
`ELEMENTS[]` in **load-bearing order** (a test asserts `ELEMENTS` matches the `register()` define
order — append new tags at the end). `register()` builds one `RegisterContext`
(`{ registry, tag, I:{prefix:"instui"}, invokerSupported, onCommand, wrapper, variantClass, iconSvg }`)
and hands it to each `def.define(ctx)`.

The per-element CDN builder resolves a bespoke element file first, then the shared
`component-elements.ts` module. Both paths use the element's named export and avoid the
auto-registering package barrel.

## CSS-record coverage and A2UI

Each root record in `@pantoken/components` has a matching web-component export. Dotted member records
such as `table.row` aren't standalone custom-element exports. Their CSS is included with the parent
styles, but shadow CSS can't style arbitrary slotted light-DOM descendants; consumers must provide
their own member markup and styling where needed. A parity test checks root-record coverage.

The A2UI 1.0 contracts and catalog schemas are generated from `ELEMENTS`, so adding an exported
element adds it to the catalog. Each element gets a closed default schema; component-specific
contracts add only supported properties and rendering behavior. Raw HTML is not a property, and link
URLs are limited to `http:`, `https:`, `mailto:`, `tel:`, and same-origin relative references.
Protocol-relative URLs and raw backslashes are rejected. The A2UI table adapter uses bounded text
rows, and the select adapter accepts bounded text options rather than arbitrary HTML.

Native form wrappers update values and constraints without replacing their controls. They emit one
`value-change` event for matching native `input`/`change` pairs. Model updates that change a control's
value or checked state reset that deduplication, so the user can return to a previously emitted value.

React and Angular A2UI consumers run the same Universal adapters, not separate implementations.
The [browser conformance fixture](../../tools/a2ui-conformance/README.md) imports package exports,
generates valid cases from the published catalog, and mounts them with the official framework
surface renderers. Run `vp run test:a2ui` after installing its browser engines. CI requires this
suite in Chromium, Firefox, and WebKit. Its version pins define the verified scope; don't generalize
the result to other Angular majors, SSR/hydration, or a full accessibility assessment.

Content-free adapters don't place Lit child markers inside their native element. This matters for
`instui-icon`, which owns and replaces its light DOM while rendering its SVG.

## The JS-behavior tier

Behavior pure CSS can't cover: tooltip, drilldown, pages, drawer-layout, an interactive calendar, and
date/datetime pickers. The consistent declarative layer is the **Invoker Commands API** — light-DOM
`<button command="…" commandfor="element-id">`:

- `instui-modal`: `--show` / `--close` / `--toggle` (the shadow `<dialog>` can't be a `commandfor`
  target, hence host-level custom commands).
- `instui-drilldown`: `--goto` (reads `data-page`) / `--back`.
- `instui-pages`: `--push` / `--back`.
- `instui-drawer-layout`: `--toggle` / `--open` / `--close`.
- `instui-popover`/`instui-tray`/`instui-context-view`: already native `[popover]`, so the built-in
  `command="toggle-popover"` works with no code.

`instui-tray` also uses the shared focus behavior: opening moves focus into the tray, and leaving
focus on an obscured target dismisses it without trapping keyboard traversal or forcing focus back
to the trigger.

Drawer-layout keeps InstUI-style regions for its tray and content. Supply nonempty `tray-label`
and `content-label` attributes on the host; they name the corresponding shadow-DOM panes and
update when the attributes change. A label on a slotted heading or navigation element doesn't
name its containing shadow region. Name any additional slotted landmarks separately.

A shared `onCommand(target, handler)` helper adds the `command` listener and, when the API is absent
(`!("command" in HTMLButtonElement.prototype)`), falls back to a click delegate reading the same
attributes. It listens on `target.getRootNode()` so it covers a light-DOM host (document) and the
calendar grid (shadow root). Date helpers use **local** dates (avoid `toISOString` UTC shift).
Calendar day buttons expose a locale-formatted full date, `aria-pressed` for selection, and
`aria-current="date"` for today. Keyboard selection and month navigation keep focus in the calendar;
the date input returns focus to its trigger after selection unless a change handler moved it.
Calendar weekday headers and dates follow the locale's first day of the week when the browser
provides `Intl.Locale.getWeekInfo()` or the older `weekInfo` property; otherwise they start on Sunday.

## Universal spacing

Every element supports `margin`/`padding` (InstUI 1–4-value shorthand) and per-side
`margin-<side>`/`padding-<side>` (physical or logical edges), each value a keyword → token or a raw
CSS length. `lib/helpers.ts` exports `resolveSpace`, `spacingValue`, and `applySpacing(host)`; a
`withSpacing(Ctor)` mixin subclasses each ctor and the scoped registry wraps **every** ctor with it in
`define`, so it's universal with zero per-element code (a per-host MutationObserver re-applies on attr
change).

## Testing

Happy DOM tests cover registration, shadow DOM structure, and focused event behavior. They don't
replace real-browser checks for CSS rendering, native control behavior, or assistive technology.
`.focus()` fires no focus events when `document.hasFocus()` is false (headless) — dispatch a composed
`focusin` to exercise focus-show.
