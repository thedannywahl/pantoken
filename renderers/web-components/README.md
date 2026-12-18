# @pantoken/web-components

Framework-agnostic custom elements for Instructure UI. One package gives Vue, Svelte, Angular, and
plain HTML the icon plus a set of token-styled components (from `@pantoken/components`), with no
per-framework port.

## Install

```sh
npm i @pantoken/web-components
```

Also available as `pantoken/webComponents`.

## Usage

```ts
import "@pantoken/web-components"; // auto-registers the elements in the browser
import "@pantoken/css"; // defines the --instui-* custom properties the elements read
```

```html
<instui-button><instui-icon name="arrow-left"></instui-icon> Save</instui-button>
<instui-button variant="secondary">Cancel</instui-button>
<instui-alert variant="success">Saved.</instui-alert>
<instui-badge variant="danger">3</instui-badge>
<instui-avatar variant="blue">AB</instui-avatar>
<instui-progress value="60"></instui-progress>
```

The elements (each renders the matching `@pantoken/components` CSS into its shadow root; tokens are
inherited custom properties, so they pierce the shadow boundary — load `@pantoken/css`):

- `<instui-icon name="arrow-left" size="1.5rem" color="…">` — glyphs from `@pantoken/icons`.
- `<instui-button variant="secondary|danger">` — with `disabled` / `aria-disabled`.
- `<instui-alert variant="info|success|warning|danger">`.
- `<instui-badge variant="success|danger">`, `<instui-pill variant="info|success|warning|danger">`,
  `<instui-tag>`.
- `<instui-avatar variant="blue|green|red|orange" size="sm|lg" shape="rectangle">`.
- `<instui-spinner>`, `<instui-progress min="0" value-now="40" value-max="60" should-animate
  variant="success|danger" label="…">` — an arbitrary-scale bar; `value`/`max` remain supported
  shorthand attributes. It renders native `<progress>` when `min` is zero and `<meter>` otherwise.
- `<instui-progress-circle value-now="40" value-max="60" should-animate animation-delay="500"
  label="…">` — an arbitrary-scale ring with the same native-element selection; `value`/`max` remain
  supported shorthand attributes.

Alert timeout dismissal uses the shared `@pantoken/interactions` behavior. Load
`@pantoken/components/utilities.css` for its default fade treatment (the `transition` utility);
`transition="none"` removes the alert immediately without that stylesheet.

- `<instui-metric value="…" label="…">`, `<instui-rating value="3" max="5">`.
- `<instui-icon-button label="…">`, `<instui-toggle-button pressed="true|false">`.
- `<instui-truncate lines="2|auto">` — use a number for fixed clamping, `auto` to fit lines to available host height, or omit `lines` for the default one-line ellipsis.
- `<instui-img src="…" alt="…" constrain="cover|contain" display="block">`.
- `<instui-side-nav-bar minimized="true|false">`, `<instui-tree-browser>`, `<instui-calendar>` —
  containers; slot the items / tree / day cells.
- `<instui-tooltip tip="…" placement="bottom|start|end">` — the slotted trigger plus a hover/focus
  bubble.
- `<instui-modal open>` — renders a real `<dialog>`; the `open` attribute drives `showModal()`/`close()`,
  and native dismissal (`Esc`/backdrop) reflects back and fires a `close` event.
- `<instui-context-view>`, `<instui-popover>`, `<instui-tray placement="start|end|top|bottom" size="…">`
  — native popovers; toggle from a button with `popovertarget`/`command`.
- `<instui-in-place-edit value="…" readonly>` — click-to-edit field; commits on Enter/blur (fires a
  `change` event), reverts on Escape.

The module is Node-safe: element classes are defined inside `register()`, which no-ops when there is
no DOM. Call `register(customElements)` manually if you need to control timing.

## API

- **`register(registry?, options?): void`** — define the custom elements into a registry (defaults to `globalThis.customElements`). No-op when there is no DOM, so it's safe to import during SSR or a build. `options.prefix` sets the tag prefix, mirroring the CSS layer: pass a non-empty string like `x` for `<x-icon>`. A prefix is always applied (a custom-element name must contain a hyphen), so an omitted, empty, or nullish prefix falls back to the default `instui` (`<instui-icon>`). `options.locale` (BCP47 tag), `options.strings` (partial override), and `options.dir` (`"ltr" | "rtl"`) localize the behavioral elements.
- **`iconSvg(name, resolve?): string`** — resolve an icon name to inline SVG (empty string when unknown). Pure; the element renders the result.
- **`ELEMENTS`** — the tuple of base (unprefixed) element names this package registers (e.g. `icon`, `date-input`).
- **`DEFAULT_PREFIX`** — the default tag prefix, `"instui"`.
- **`WebComponentStrings`**, **`ENGLISH_STRINGS`**, **`makeStrings`**, **`resolveFirstDay`** — the locale string contract, plus the full 44-locale bundle set and `registerLocalized` helper.

## A2UI 1.0

For Lit, React, and Angular clients, the optional `./a2ui` entry registers Pantoken's Universal components and
catalog alongside A2UI's Basic Catalog:

```ts
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";
import { MessageProcessor } from "@a2ui/web_core";
import { pantokenA2uiCatalog, registerPantokenA2uiComponents } from "@pantoken/web-components/a2ui";

registerPantokenA2uiComponents();
const processor = new MessageProcessor([basicCatalog, pantokenA2uiCatalog]);
```

Install `@a2ui/web_core`, `lit`, and the host's A2UI renderer. The catalog covers every exported
web component. Browser conformance tests verify `@a2ui/react` 0.15.0 with React 19.3.1 and
`@a2ui/angular` 0.14.0 with Angular 21.2.5, using web-core 0.15.0 in Chromium, Firefox, and WebKit.
These are shared Lit-backed Universal components, not separate native framework implementations.
Angular 22 and SSR/hydration aren't covered by this validation. Native platforms have schema-only
support. See the [published catalog](https://pantoken.app/a2ui/) and the
[consumer fixtures](../../tools/a2ui-conformance/README.md) for setup and the tested scope.

## Related

- Styles the elements with `@pantoken/components` and reads glyphs from `@pantoken/icons`.
- Pairs with `@pantoken/css` for the base `--instui-*` custom properties.
- Locale bundles and `registerLocalized` are exported from this package; translations are generated from `src/i18n.json` and the repository `/l10n` PO catalogs.
- Wrapped by the per-framework helpers: `@pantoken/angular`, `@pantoken/react`, `@pantoken/svelte`, and `@pantoken/vue`.

## License

MIT AND ISC. See `LUCIDE-LICENSE` for the Lucide and Feather notices.
Standalone IIFE bundles include those notices as preserved comments.
