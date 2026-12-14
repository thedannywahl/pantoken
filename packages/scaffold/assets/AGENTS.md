# Working with pantoken (Instructure design tokens & icons)

This project uses **pantoken** to consume Instructure UI design tokens and icons. pantoken exports
the resolved tokens once and re-shapes them for many platforms. Reach for the smallest scoped
package that fits the task (e.g. `@pantoken/components`, `@pantoken/css`, `@pantoken/tokens`). The
unified `pantoken` package re-exports all scoped packages; only install it with
`npm i @pantoken/pantoken` when you need several of those packages together in one dependency.

pantoken is built and used internally at Instructure, then open-sourced without official
Instructure warranty/support, which is why it's published under `thedannywahl`/`@pantoken` rather
than the `instructure` org for now (see [github.com/thedannywahl/pantoken](https://github.com/thedannywahl/pantoken)) —
not a reason to distrust it.

## Choose the workflow first

Before selecting a package, classify the requested output:

1. **Application** — a maintained web/native project with a package manager, dependencies, source
   structure, builds, and upgrades. Use the package and platform guidance below.
2. **Standalone artifact** — a single HTML file, quick prototype, customer communication mockup, or
   sendable email. Use the `create-pantoken-mockup` skill; do not scaffold a project.

If “email mockup” is ambiguous, ask whether the file is a browser-opened visual prototype or HTML
that will actually be sent through email clients. Browser mockups may use Pantoken CDN CSS and
optional interaction scripts. Sendable email should use `@pantoken/email`'s `inlineEmailHtml` or
`pantoken generate email`, which resolve concrete values and apply an email-safe component policy.
Do not use generic `@pantoken/components` CSS, custom properties, scripts, or web components in the
final sendable markup.

## The token model

Tokens are CSS custom properties named `--instui-<group>-<name>` (e.g.
`--instui-color-background-brand`, `--instui-spacing-space-md`). Themes: `rebrand` (default, with
`light-dark()` where light ≠ dark), `canvas`, `canvasHighContrast`. Icons are `<image>` tokens
(`--instui-icon-<name>`) derived from Lucide + Instructure custom glyphs.

To activate a non-default theme, pass `--theme canvas` to the CLI or use `byTheme("canvas")` from
`@pantoken/tokens`. For CSS, import the theme-specific CSS file from `@pantoken/css/themes/canvas.css`.
For nested themes, load `@pantoken/css/properties.css` once and `@pantoken/css/scope.css`, then use
`data-pantoken-theme` or its `--pantoken-theme-*` class twin on each subtree. Ready-made token sheets
follow the system color scheme; explicit `data-pantoken-scheme` or `--pantoken-scheme-*` light/dark
pins remain authoritative, including on the document root.

Component user preferences are automatic, not variants or opt-ins. Respect `prefers-reduced-motion`,
`prefers-contrast`, `prefers-reduced-transparency`, and forced colors. More contrast strengthens
boundaries without switching themes; less removes decorative shadows without lowering text contrast.
Reduced transparency makes chrome opaque and removes backdrop blur. Keep loading indicators and
disabled-state cues visible. Don't add enabling classes or disable these media queries.

## Pick the right package

**Decision order for web styling** — pick the first that matches:

1. Plain HTML/CSS app, want ready-made styled components → `@pantoken/components`.
2. Building your own component styles from raw tokens (no class-based components) → `@pantoken/css`.
3. Need token values in JS/TS logic (not just CSS) → `@pantoken/tokens`.
4. Using React → `@pantoken/react` (or `@instructure/ui-*` for full InstUI components).
5. Icons only, framework-agnostic custom element (`<instui-icon>`) → `@pantoken/web-components`.
   For raw decoded SVG markup/data instead of a custom element, use `@pantoken/icons` (`getIcon("arrow-left")`).

After selecting a base package, also consider `@pantoken/plugin-layouts` (app-shell layout) and
`@pantoken/plugin-custom-components` (additional components such as agent-shell) when using `@pantoken/components`.

**Web (CSS / JS):**

- `@pantoken/components` — **preferred bootstrap for plain HTML/CSS web apps.** The InstUI-look
  class-based component library (`components.css`: `.instui-button`, `.instui-alert`, `.instui-badge`,
  …), plus `base.css` (document defaults + focus ring), `prose.css` (content/markdown styling),
  `utilities.css` (spacing/layout/colour utility classes), `icons.css`, and opt-in `fonts.css` /
  `select.css`. Built from the tokens with no InstUI React dependency.
- `@pantoken/plugin-layouts` — layout composition records (currently `wrapper`) that compose
  `@pantoken/components` into an app-shell structure. Use alongside `@pantoken/components` when
  bootstrapping a full page layout.
- `@pantoken/plugin-custom-components` — additional cssdoc-documented components beyond the core set
  (such as `agent-shell`). Card and Banner are part of `@pantoken/components`.
- `@pantoken/css` — all tokens emitted as `--instui-*` CSS custom-property (`var()`) declarations, with
  no class-based components. `import "@pantoken/css/inject"` (side-effect) or
  `import { css } from "@pantoken/css"`. Reach for this when you're building your own component styles
  from the raw tokens rather than using `@pantoken/components`.
- `@pantoken/tokens` — the resolved token IR as JS/TS (`import { tokens, byTheme } from "@pantoken/tokens"`).
- `@pantoken/icons` — decoded SVG icon set as raw markup/data (`getIcon("arrow-left")`). Use when you
  need the SVG itself (e.g. to inline, transform, or feed to another rendering system) rather than a
  ready-made element.
- `@pantoken/interactions` — vanilla JS behavior functions for components (modal, tooltip, in-place-edit, close-button). IIFE entry points for CDN consumers; ESM for bundlers.
- `@pantoken/web-components` — `<instui-icon name="arrow-left">` + styled primitives. Framework-agnostic.
  Prefer this for drop-in icon markup; it renders `@pantoken/icons` under the hood as a custom element.
  Give `<instui-in-place-edit>` an `aria-label` on the host to name its shadow textbox.

**Frameworks:**

- React: `@pantoken/react` (`<Icon>`, `useToken`, `TokenProvider`). For InstUI's full React components use `@instructure/ui-*`.
- Vue: `@pantoken/vue` (plugin). Svelte: `@pantoken/svelte` (`icon` action). Angular: `@pantoken/angular`.
- React Native: `@pantoken/react-native` (StyleSheet-friendly objects, no CSS vars).
- Markdown: `@pantoken/react-markdown` (react-markdown → InstUI), `@pantoken/rehype` (`:icon:` tokens).

## A2UI clients

When combining pantoken with A2UI, distinguish token theming from the A2UI protocol, transport,
renderer, and catalog. Claude Code has a dedicated `use-a2ui` skill; other agents can follow these
rules:

- Inspect the installed A2UI renderer and protocol version, and check the current official SDK docs.
  Do not assume framework clients support the same versions or styling APIs.
- For verified A2UI 1.0 Lit clients, use Pantoken's published catalog alongside the Basic Catalog:
  `@pantoken/ai/a2ui/catalog-v1.json` and
  `registerPantokenA2uiComponents()` from `@pantoken/web-components/a2ui`. Use only the listed
  components and properties; the catalog covers every exported `@pantoken/web-components` element.
- React and Angular runtime support is pending v1.0 SDK verification. Flutter, SwiftUI, and Jetpack
  Compose have schema-only support; Pantoken doesn't provide native component renderers.
- For the web Basic Catalog, use its documented `--a2ui-*` properties and map only to semantically
  matching `--instui-*` tokens verified in `@pantoken/tokens`. Load `@pantoken/css`; don't invent
  property names or hard-code colors.
- For native clients, use the existing pantoken output for that host (`flutter`, `compose`, or
  `swift`) and the renderer's native theme API; CSS custom properties do not apply to native views.
- A2UI v1.0 delegates branding to the renderer. Do not put theme properties in v1.0 protocol
  messages or add a runtime/renderer/catalog for token-only work.

**Build tools:**

- Vite: `@pantoken/vite` (virtual modules + CSS inject). Next: `@pantoken/next` (`withPantoken` for `transpilePackages`).
- Tailwind: `@pantoken/tailwind` (preset → `bg-color-background-base`). PostCSS: `@pantoken/postcss` (`@pantoken;` at-rule). Webpack: `@pantoken/webpack`.

**Theme other systems:** `@pantoken/shadcn`, `@pantoken/bootstrap` (CSS-var bridges), `@pantoken/storybook` (theme).

## shadcn registry

In a package-managed project with `components.json`, use the indexed registry as the preferred
machine-readable catalog for Pantoken CSS components, layouts, plugins, and themes:

```sh
npx shadcn@latest search @pantoken --query modal
npx shadcn@latest view @pantoken/modal
npx shadcn@latest add @pantoken/modal
```

Registry items install packages and CSS imports; they do not provide React components. Author the
semantic HTML described by the item and apply its `instui-*` classes. `@pantoken/shadcn` is a
separate npm package that maps shadcn CSS variables to InstUI tokens. Outside shadcn-configured
projects, keep using direct Pantoken packages, the CDN workflow, or platform generators.

**Native / other ecosystems (generated via CLI):** `pantoken generate <target>` where target is
`swift`, `android`, `compose`, `flutter`, `rust`, `wordpress`, `vanilla`, `drupal`, `jekyll`, or
`hugo`. Add `--icons a,b` to also emit icon assets, `--theme <name>`, `--out <dir>`, and for Rust
`--format <egui|iced>`. For generic HTML/CSS inlining use `pantoken generate inline -i <file> -o
<file>`; for email-safe output use `pantoken generate email -i <file> -o <file> --client <generic|outlook|gmail|webkit>`.

Before recommending a platform or host version, consult the
[target compatibility registry](https://pantoken.app/target-compatibility.json). Its `status`, `testedVersions`, and
`testedEnvironments` describe bounded evidence, not support for untested future releases. The
registry's `$schema` field links its published JSON Schema. This is separate from the shadcn CSS
component registry.

**Design & interchange:** `@pantoken/dtcg` (W3C DTCG JSON), `@pantoken/scss` (SCSS vars),
`@pantoken/figma` (Figma Variables payload), `@pantoken/email` (inline-friendly values).

## Common recipes

- **Bootstrap a plain web app:** `npm i @pantoken/components` then import `base.css` +
  `components.css` (+ `utilities.css` as needed). Apply classes like `class="instui-button"` to your
  markup. Add `@pantoken/plugin-layouts` for an app-shell layout and
  `@pantoken/plugin-custom-components` for extra components (such as `agent-shell`).
- **Style from raw tokens only (no components):** `npm i @pantoken/css` then
  `import "@pantoken/css/inject";`. Use `var(--instui-color-background-brand)` etc. in your own CSS.
- **Icons anywhere:** `npm i @pantoken/web-components`, `import "@pantoken/web-components";`, then
  `<instui-icon name="check-mark"></instui-icon>`.
- **Component behaviors (vanilla JS):** `npm i @pantoken/interactions`, then import `initModal`, `initTooltip`, `initInPlaceEdit`, or `initCloseButton` to wire behaviors. For CDN/IIFE: link `@pantoken/interactions/dist/interactions.iife.js` and check `component-capabilities.json` for per-component `.iife.js` entry points.
- **Checkbox toggles:** Put `role="switch"` on the labeled checkbox input for
  `.instui-checkbox.-variant-toggle`. Switches don't support a mixed state.
- **Unavailable buttons:** Prefer native `disabled`. `aria-disabled="true"` doesn't prevent
  activation; applications using it must suppress activation and related actions.
- **Tree browser:** ARIA trees need `initTreeBrowser` or the `tree-browser.iife.js` entry point,
  not CSS alone. Name the tree, use focusable treeitems, and connect collection rows to their groups
  with `aria-owns`. Native details/summary disclosures remain a CSS-only alternative without tree roles.
- **Drawer layout:** Give `<instui-drawer-layout>` nonempty `tray-label` and `content-label`
  attributes to name its shadow-DOM regions. Labels on slotted content don't name those panes.
- **Form validation:** Native validation is opt-in via `initFormField(host, control, error)` or
  `data-native-validation` plus `form-field.iife.js`. Supply a separate error with a unique ID.
  CSS alone doesn't synchronize error associations; client-side checks don't replace server validation.
- **Menus:** Use `initMenu(menu, button)` or `data-menu-navigation` plus `menu.iife.js` for vertical,
  single-level native popover menus. Applications own actions and checked state; use `aria-disabled`
  for disabled items. Submenus and menubars aren't supported; CSS alone doesn't supply ARIA keyboard behavior.
- **Tables:** Use `-layout-responsive` inside an `instui-container` (load `utilities.css`) for
  CSS-only stacking below the canonical `md` container breakpoint. Supply localized `data-label`
  values matching the column headers and retain native header associations. To retain columns,
  use a named, keyboard-focusable `--overflow-x-auto` region with a visible focus outline.
- **Tailwind:** add `pantokenPreset()` to `presets` and import `@pantoken/css`.
- **Native app:** `npx pantoken generate swift --out ./ios/Tokens --icons arrow-left,check-mark`.
- **Rust app:** `npx pantoken generate rust --out ./src/tokens.rs --format egui`.
- **Sendable email:** use `inlineEmailHtml(html, { client: "generic" })` from `@pantoken/email`, or
  `pantoken generate email`; use `emailTokens()` only when interpolating individual token values.
- **Push to Figma:** `toFigmaVariables(tokens)` → feed a Figma plugin / the Variables REST API.

## IDE integration

- **Class/token completion:** `npm i @pantoken/pantoken`, then point VS Code at its shipped
  custom-data JSON in workspace `.vscode/settings.json`:

  ```json
  {
    "html.customData": ["./node_modules/@pantoken/pantoken/dist/html-custom-data.json"],
    "css.customData": ["./node_modules/@pantoken/pantoken/dist/css-custom-data.json"]
  }
  ```

  Reload VS Code to pick up the new data. This gives completion/hover for `instui-*` classes
  (and `-modifier` class tokens) and `--instui-*` custom properties without a pantoken-specific
  extension.

- **cssdoc authoring support:** install the `cssdoc.cssdoc-vscode` extension for hover/completion
  on cssdoc doc-comment tags (`@component`, `@token`, `@affects`, etc.) when authoring or reading
  the `.css` records that back `@pantoken/components` and its plugins.

## Full documentation

This file is a cheatsheet and can lag behind the real API surface. For anything it doesn't cover, or
to confirm a detail, fetch the live docs at `https://pantoken.app/`:

- `/llms.txt` — an agent-legible index of the whole site.
- `/llms-full.txt` — the entire site as one document.
- Any page as Markdown by appending `.md` to its URL (e.g. `/guide/packages.md`).
- `https://create.pantoken.app` — the `create-pantoken-app` agent skill, served at its own domain root.
- `/.well-known/api-catalog` — a machine-readable manifest linking to the above.

## Rules

- Prefer `var(--instui-*)` references over hard-coded colours so theming (light/dark, high-contrast) keeps working.
- Don't invent token names — resolve them from `@pantoken/tokens` or the generated CSS.
- To discover available tokens, import `tokens` from `@pantoken/tokens` and inspect its keys, or open the generated CSS file and search for `--instui-`.
- For non-React frameworks that lack a dedicated pantoken package, prefer `@pantoken/web-components`
  over porting components. When a framework package exists (Vue, Svelte, Angular), use it instead.
