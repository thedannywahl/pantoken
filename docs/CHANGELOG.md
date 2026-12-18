# CHANGELOG

## 0.7.0

### Minor Changes

- 264f682: Upgrade cssdoc to 0.18.1 with new visibility and stage tags for enhanced CSS documentation. This version introduces improved TypeDoc plugin integration with fixes for includeInternal option precedence and stale entry cleanup. Updated CssRecordKind type to match cssdoc's removal of the "rule" kind (now aliased to "component") and added support for the new "layout" kind.

### Patch Changes

- 264f682: Make drift repair prepare sources, translate with the selected provider, render locales, and verify completion with bounded retries. Default to Copilot and refresh stale localized content.
- 264f682: Use cssdoc 0.17.1 example labels instead of Pantoken audience flags. The docs generator filters examples before preview rendering and localization, and Canvas and the accessibility audit select examples from the parsed labels.
- 264f682: fix: adjust i18n drift policy for docs.api and exclude compatibility.md from guides check

  - Temporarily exclude compatibility.md from guides drift check until all locales have translations
  - Adjust docs.api drift policy to warn (not block) for primary/secondary locales, as new API documentation may not have immediate translations for all locales

## 0.6.6

### Patch Changes

- 63cc8e3: Upgrade vite-plus to 1.6.0 and reformat Vue components for Oxfmt compatibility

## 0.6.5

### Patch Changes

- 5580227: Remove Copilot CLI banners and ANSI color codes from saved guide and API translations, and regenerate all 43 localized compatibility pages.
- 5580227: Keep generated machine values out of translation keys and format compatibility Markdown before writing.

## 0.6.4

### Patch Changes

- af2a649: Fix missing consumed-token display types for color-mix() colors and border styles in the CSS API reference.
- af2a649: Vendor hash-verified Noto fonts and their upstream licenses so localized social-card builds no longer download or cache network data.

## 0.6.3

### Patch Changes

- 82a255a: Translate the theme-preserving deprecation snapshot and lifecycle API additions
  across the supported documentation locales.

## 0.6.2

### Patch Changes

- c91395a: Upgrade InstUI to 11.7.10 and bless the unchanged token/icon content with updated ui-icons provenance. Promote Card to `@pantoken/components` with the official `base`/`nested` variants and container-width sizing, while retaining the custom-components CSS and `cardRules` APIs as deprecated aliases. Keep Card's existing localized API pages and translations, migrating their stylesheet imports without retranslation; mark locale-specific identical API prose as verbatim to avoid repeat translation attempts. Update scaffold guidance and the Next compatibility record.
- c91395a: Synchronize the Northern Sámi compatibility page with its translated catalog and fill the missing frame-target API documentation entry.

## 0.6.1

### Patch Changes

- 5343d2b: Restore the social-card text gradients used to keep the headline and supporting copy legible over the background rings.

## 0.6.0

### Minor Changes

- 962c640: Show target compatibility on every adapter API page and extract the central compatibility matrix for future localization.
- 962c640: Inventory target compatibility for platform, bundler, and renderer packages without claiming unverified host versions.

### Patch Changes

- 962c640: Keep package compatibility sections idempotent and refresh the full API translation catalog after CSS API generation.
- 962c640: Record the instructure-design-tokens v2.1.0 ref and resolved commit in the compatibility manifest and reference.
- 962c640: Rebuild the interactions IIFE before docs development so live CSS API examples include current behavior.
- 962c640: Add an environment-level registration and shadow-output check using Happy DOM. Real-browser rendering and interaction behavior remain unverified.
- 962c640: Preserve nested color channels in native token resolution, advertise only iOS for UIKit Swift output, and add mise-managed SwiftPM scaffolding and native checks.
- 962c640: Rename the docs deploy tooling to provider-neutral names: `docs/cloudflare/` is now `docs/edge/`, `prepare-cloudflare-deploy.ts` is `prepare-deploy.ts`, and `sync-cloudflare-r2.ts` is `sync-assets.ts`. Deploy trees now write to `docs/.vitepress/deploy-site` and `docs/.vitepress/deploy-assets`, the `CLOUDFLARE_R2_*` script knobs become `DOCS_ASSETS_*`, and `DOCS_CF_*` become `DOCS_DEPLOY_*`. The `docs:deploy:sync-r2` script is now `docs:deploy:sync-assets`.
- 962c640: Compatibility checks now read their default release list from `target-compatibility.json` and accept candidate versions without editing verified support claims. A repository gate detects adapters that drift away from the registry.
- 962c640: Document the segmented-control registry item, root-English demo, native radio usage, overflow behavior, and provisional shadow variables.
- 962c640: Add token-backed SkeletonLoader styles with a finite, reduced-motion-aware shimmer and reusable parent-region loading announcements. Document the state-event input boundary.
- 962c640: Document SkeletonLoader's root-English API, demo, registry installation, and parent loading-state contract. Correct its repeatable-row CSS API annotation.
- 962c640: Record Xcode 27/iOS 27 simulator runtime evidence for generated token values and the optional icon asset catalog. Do not infer an iOS 15 runtime floor.
- 962c640: Publish the schema-linked target compatibility registry on the documentation site and in installed agent guidance.
- 962c640: Explain how maintainers review, retest, and remap platform adapters after releases, including targets without automated feeds.
- 962c640: Verify Angular custom-element template compilation on 16.2.12 / TypeScript 5.1.6 and 22.2.0 / TypeScript 6.0.3. Monitor Angular releases for review.
- 962c640: Verify the Starlight token injection with real site builds on Starlight 0.35.0 / Astro 5.18.2 and Starlight 0.42.4 / Astro 7.3.5. Monitor Starlight releases for review.
- 962c640: Theme Bootstrap 5.2.0–5.3.8 body and primary-button variables with Instructure tokens, backed by real stylesheet checks.
- 962c640: Verify Emotion 11.14.0 by server-rendering a styled component with the Pantoken theme. Monitor future Emotion releases for review; styled-components and Stitches remain unverified.
- 962c640: Verify the primary-color and background CSS-variable bridge against Infima CSS in Docusaurus theme-classic 3.0.0 through 3.10.2, and monitor new theme releases for review.
- 962c640: Verify generated theme discovery, metadata, and libraries with Drupal 10.6.18 and 11.3.2, and monitor stable Drupal core releases through Packagist.
- 962c640: Verify Foundation for Sites 6.1.2 through 6.9.0 with real Sass primary-button compilation and a variable-backed CSS overlay. Publish the bounded compatibility record, release monitoring, and package documentation.
- 962c640: Verify Hugo 0.165.0 with a real Hugo Pipes site build, and monitor stable Hugo GitHub releases for review.
- 962c640: Verify Jekyll 4.4.1 with a real site build that compiles the generated Pantoken Sass partial, and monitor stable Jekyll releases through GitHub.
- 962c640: Verify markdown-it releases from 14.0.0 through 15.0.2 with a real parser and reuse isolated npm-version checks across adapters.
- 962c640: Verify the generated Mintlify docs.json theme with Mintlify CLI 4.0.1555 and monitor future CLI releases for review.
- 962c640: Verify concrete light and dark palettes with MUI createTheme on published 5, 6, 7, and 9 releases. Monitor new MUI releases for review and document the tested API surface.
- 962c640: Verify Next 16.0.0 and 16.3.7 production builds that transpile and statically render Instructure UI 11.7.7 with React 19.3.0. Monitor Next releases for review.
- 962c640: Verify Panda CSS 1.12.1 and 2.0.0 with real builds that extract a utility using the Pantoken brand token. Monitor future Panda releases for review.
- 962c640: Verify the PostCSS plugin against exact releases from 8.0.0 through 8.5.28 and publish the tested support window.
- 962c640: Verify react-markdown 10.1.0 with React 19.3.0 by rendering an InstUI heading, icon, and color swatch through React SSR. Monitor future host releases for review.
- 962c640: Verify React 19.3.0 server rendering for the custom Icon element and SSR-safe token fallback. Document the exact tested surface and monitor new React releases.
- 962c640: Verify SVG icon rendering through real rehype 13.0.0–13.0.2 pipelines with rehype-raw 7.0.0.
- 962c640: Verify Tailwind 4.3.3 compiles a primary utility through the generated shadcn CSS theme aliases, and monitor future Tailwind releases for review.
- 962c640: Verify light and dark theme objects with the real @storybook/theming 8.6.14 create function, and monitor new theming releases for review.
- 962c640: Verify Svelte 4.2.20 and 5.57.1 compile and server-render a component using the Pantoken icon action, and monitor future Svelte releases for review.
- 962c640: Verify Tailwind 4.0.17 through 4.3.3 with real CLI builds and document the v4 config and generated utility names.
- 962c640: Verify TinyMCE 8.9.2 PluginManager registration and Pantoken callback initialization. Browser editor rendering and visual UI behavior remain unverified.
- 962c640: Verify Vite 8.0.0 through 8.3.1 with real builds of the virtual modules and HTML stylesheet injection.
- 962c640: Verify VitePress 1.6.4 with a real site build that includes the Pantoken primary-brand CSS bridge. Monitor future VitePress releases for review.
- 962c640: Verify Vue 3.0.0 and 3.5.43 with real SSR apps that install the Pantoken plugin, render an InstUI custom element, and exercise the SSR token fallback. Monitor Vue releases for review.
- 962c640: Verify webpack 5.61.0 through 5.111.1 with real builds that emit the token CSS asset. Use webpack-sources directly so the plugin works with webpack 5 compilers that lack the newer compiler.webpack property.
- 962c640: Verify the current WordPress theme.json v3 output against WordPress 6.6 through 7.1.2 and document the tested host-version floor.

## 0.5.14

### Patch Changes

- b1ba7e8: The Canvas RCE's "None" provider now loads logo stylesheets from vendored local copies instead of jsDelivr.
- b1ba7e8: CSS API token previews now render every logo: inlined SVGs get unique ids, so gradient logos no longer borrow another preview's gradient.

## 0.5.13

### Patch Changes

- 626ffc1: Use the docs language for the embedded Canvas theme editor while keeping the standalone editor's saved locale independent.
- 626ffc1: Bundle TinyMCE community language packs for the Canvas theme editor, use English for unavailable or incomplete core translations, localize custom editor controls, and preserve unsaved work across locale changes.

## 0.5.12

### Patch Changes

- f401dfb: Fix the localized API docs build: bare-HTML escaping now matches code spans by backtick-run length, like CommonMark, so a translated string with a stray double backtick can't leave a raw `<name>` tag that breaks the Vue compile.

  Retranslate the stale Slovenian `getLogoMeta` API entries that described the old PNG-size API.

## 0.5.11

### Patch Changes

- f475012: Fix the Agent Tools install-tab asset title/description to stack as a flex column instead of a row
  (missing `flex-direction: column` on `.agent-tools-page__asset-heading`).
- f475012: Fix the Canvas RCE iframe build so the rendered scaffold can resolve its local archive helper and
  interactions bundle during the docs asset build.
- f475012: More canvas theme editor fixes:

  - The standalone shell header's theme color swatches no longer get remapped to the currently
    active chrome color — they show the true navy/blue/etc. colors, matching the theme tray.
  - The "Download package" and "Download HTML" buttons name the file after the currently open/saved
    preset instead of always "canvas-theme.zip"/"index.html". `@pantoken/tinymce-save` now exports
    `slugifyExportName` so hosts can build a matching filename.
  - Removed the copy-to-clipboard confirmation message's now-dead DOM reference (the status span was
    removed from the markup) — copying still works, it just no longer tries to update a status
    message.
  - Fixed `/tools/canvas-rce/` (and `/tools/canvas-rce` with no trailing slash) 404ing in `vitepress
    dev` — only the exact `/tools/canvas-rce/index.html` URL used to resolve.

- f475012: Apply the docs toolbar color selection inside the embedded Canvas RCE iframe so its pantoken chrome and live preview follow the selected `data-pantoken-color` scheme.
- f475012: Add a "Canvas RCE" utility page (`/guide/canvas-rce`) alongside the CDN Picker and Agent Tools
  pages, embedding the `canvas-theme-editor` scaffold's live TinyMCE split-pane editor/preview via
  iframe. A new `docs/scripts/build-canvas-rce.ts` renders the scaffold template with
  `@pantoken/scaffold` and builds it into a static bundle served at `/tools/canvas-rce/`.
- f475012: Add a sidebar show/hide toggle to the nav bar, powered by the new `@pantoken/vitepress-sidebar-toggle`
  plugin. Hiding the sidebar gives page content the full width; the toggle's state persists across
  navigation and reload. The label is translated through the existing `docs.chrome` catalog like every
  other VitePress chrome string.
- f475012: Fix the docs appearance toggle so switching between light and dark updates the Pantoken theme scope as well as VitePress's `dark` class.
- f475012: Publish the `i18n.source.schema.json` and `i18n.config.schema.json` JSON schemas at
  `https://pantoken.app/schemas/`, the `$id`/`$schema` URLs already referenced from every package and
  template `i18n.json` file. A new `docs/scripts/stage-i18n-schemas.ts` step (wired into `docs:assets`)
  copies them from `tools/i18n-engine/` into `public/schemas/` at build time.
- f475012: Quote translated guide frontmatter titles that contain YAML mapping colons so VitePress can index
  localized pages for search.
- f475012: Synchronize the persistent sidebar state with VitePress's narrow-viewport menu, and only show the
  standalone toggle once that built-in menu is hidden. Add navbar `placement` and custom show/hide icon
  class options to `sidebarToggleHead()`, with automatic RTL icon mirroring.
- f475012: Fix inconsistent heading/paragraph spacing on the Agent Tools page: `instui-heading` and
  `instui-text` don't carry their own margin, so section intros, the hero, and doc-tab link cards were
  leaning on ambient (and inconsistent) browser/`vp-doc` margins. Every heading/paragraph pair now zeroes
  its own margin (`--m-0`) and gets spacing from an explicit `--gap-*` utility on its flex wrapper instead.
- f475012: Keep the Canvas RCE scaffold's TinyMCE editor and live preview in sync with the embedding docs site's light or dark theme.
- f475012: Rework `AgentToolsPage.vue` to use `@pantoken/components` classes (`instui-list`, `instui-view`
  modifiers, and the `--gap-*`/`--display-*`/`--m*` global utilities) in place of hand-rolled BEM
  flex/grid layout CSS, and remove leftover dead CSS rules from an earlier version of the page.

## 0.5.10

### Patch Changes

- 9ba476b: Reorganize the documentation sidebars and add an Agent Tools guide.

## 0.5.9

### Patch Changes

- c9dbc5c: Fix the home page's social card generator printing raw HTML markup (`<br/>`, `<span>`) from `hero.text`/`hero.tagline` instead of plain text, and fix the animated platform pill's icon and label rendering misaligned until the next window resize.

## 0.5.8

### Patch Changes

- 23c9ffb: Omit inline file contents from the public shadcn registry catalog to satisfy registry directory requirements, while preserving installation manifests and browser source previews.

## 0.5.7

### Patch Changes

- a1c0d58: add exports to the un-prefixed pantoken package.

## 0.5.6

### Patch Changes

- c22ba83: Remove the duplicate `ash` color namespace from custom theme color generation and the docs color picker. Refresh the docs/demo theme assets and VitePress integration. The avatar `-color-ash` modifier remains functional but is now deprecated in favor of `-color-grey`.

## 0.5.5

### Patch Changes

- 0bde734: Move the package map to the API landing page and remove the separate package guide route.
- 0bde734: Translate visible prose in HTML examples on localized CSS API pages.
- 0bde734: Localize the agent shell prompt in the getting-started tabs.
- 0bde734: Guide translations can now be scoped to specific Markdown files with `DOCS_TRANSLATION_FILE`, so a
  forced retry can repair one localized guide without reprocessing every guide for that locale.
- 0bde734: Localize top-level API sidebar labels and keep AI capitalized in the docs sidenav.
- 0bde734: Add targeted translation fixes driven by machine-readable i18n drift findings, with provider and locale/file scoping.

## 0.5.4

### Patch Changes

- 6888f57: Fix the "Deploy to Netlify" step failing with `Error: Projects detected: ...` and refusing to deploy. Netlify CLI 16+ scans for a pnpm workspace and, run from the repo root, won't guess which of this monorepo's ~100 packages to deploy without a `--filter`, even with `NETLIFY_SITE_ID` set. The deploy command now passes `--filter "@pantoken/docs"`.

## 0.5.3

### Patch Changes

- 5ef22a4: Fix the deploy workflow still failing with `ERR_MODULE_NOT_FOUND` after the previous fix, this time on `@pantoken/web-components`. `changed-pages.ts` and `docs/.vitepress/i18n.ts` import several workspace packages' built output directly, not just `@pantoken/i18n-engine`. The workflow now builds `@pantoken/docs`'s full dependency graph before resolving changed docs, instead of one package at a time.

## 0.5.2

### Patch Changes

- a8c9bef: Fix the deploy workflow's "Resolve changed docs" step failing with `ERR_MODULE_NOT_FOUND` on a clean checkout. `changed-pages.ts` imports `@pantoken/i18n-engine`'s built output directly, but nothing built that package before the step ran. The workflow now builds it first.
- ee4ce97: Deploy docs from docs-affecting main pushes and add a diff-scoped partial build path that falls back to the full site build when a change cannot be safely mapped to pages.
- ee4ce97: Fix a hydration crash that broke every English page on direct load. `vitepress-plugin-llms` was restricted to the client build pass, but its `transform` injects a hidden "Are you an LLM?" hint into each page, so the server HTML rendered one child fewer than the client expected and Vue threw before mounting. The plugin now runs on both passes.
- ee4ce97: Build the docs site one locale at a time into `assets/<locale>/` and merge the results, so no single directory approaches Netlify's 54,000-file deploy limit (the flat `assets/` directory reached ~78,000). Cross-locale navigation falls back to a full page load, since each build's client router only knows its own pages. Partial deploys now rebuild only the locales that changed and carry the previous `hashmap.json` and `sitemap.xml` forward instead of overwriting them.
- ee4ce97: Fix a hydration mismatch on pages with a mermaid diagram. Importing mermaid arms a `load` listener that renders every `.mermaid` element, and VitePress hydrates after `load`, so the diagram's source text was replaced with an SVG before Vue hydrated it. The container is now `.mermaid-diagram`, outside mermaid's default selector, and the first render happens in `onMounted` rather than during setup.

## 0.5.1

### Patch Changes

- 116a780: Validate downloaded social-card font payloads before writing them to the local cache, preventing arbitrary network data from being stored on disk as a font file.

## 0.5.0

### Minor Changes

- da1ee24: Move the docs site from GitHub Pages to Netlify, and cut the deploy build's peak memory.

  The full-locale site is ~42k pages / ~92k files / ~1.7 GB. GitHub caps a published Pages site at 1 GB
  with a 10-minute deploy timeout, so the site had outgrown the host — the deploy could not have
  succeeded regardless of runner tuning. `docs.yml` now builds and deploys in one job via the Netlify
  CLI (`NETLIFY_AUTH_TOKEN` + `NETLIFY_SITE_ID` secrets), and a `Check site shape` step guards
  Netlify's one structural limit, 54,000 files per directory. `docs/public/_headers` sets the immutable
  cache policy for content-hashed `/assets/*`.

  The build itself was OOM-killing the runner VM during the SSR bundle, which surfaces only as "the
  runner has received a shutdown signal". Three changes bring it back inside 16 GB: the local-search
  index now skips `<locale>/api/**` (it was running a second full markdown pass over ~38k
  machine-translated pages and retaining ~77 MB of MiniSearch indexes, to build per-locale indexes too
  large to be worth downloading), `buildConcurrency` drops from 64 to 12, and the workflow enlarges the
  runner's swapfile to 24 GB so an overshoot degrades instead of dying.

## 0.4.4

### Patch Changes

- 1d93845: fix(docs): scope `vitepress-plugin-llms` to the English locale and one build pass, and raise the docs deploy heap ceiling

  The plugin previously excluded non-root locales only from the `llms.txt`/`llms-full.txt` aggregates,
  but still ran its per-file transform on every translated page during both VitePress build passes
  (client + SSR, the latter discarding its own output). With ~44 locales at full translated content,
  that was the dominant cost behind an out-of-memory docs deploy failure.

  - Move the non-root-locale exclusion to the global `ignoreFiles` option so the plugin skips
    translated pages entirely instead of just omitting them from the generated indexes.
  - Restrict the plugin to the client build via `apply`, since it already skips its own SSR-build
    output — this avoids paying for the walk twice.
  - Raise the docs deploy workflow's `NODE_OPTIONS --max-old-space-size` from 8192 to 14336 as
    additional headroom for the first full-locale seed.

## 0.4.3

### Patch Changes

- 28e42c9: fix(docs): declare `@pantoken/pendo` as a devDependency

  `docs/scripts/stage-pendo-asset.ts` imports `renderers/pendo/src/index.ts` directly, which needs
  `renderers/pendo/generated/embedded.ts` (produced by pendo's own `embed`/`generate` build steps).
  Because `@pantoken/pendo` wasn't declared as a dependency of `@pantoken/docs`, the release-gated
  deploy workflow's filtered build (`vp run -F "@pantoken/docs..." build`) never ran pendo's build
  task, so a clean checkout was missing the generated file and `docs:assets` failed with
  `ERR_MODULE_NOT_FOUND`.

## 0.4.2

### Patch Changes

- db34dec: Add `docs:build:deploy`, the full-locale site build the deploy workflow runs. It generates every
  locale's API tree with the deterministic `glossary` adapter (committed PO catalogs, no AI and no
  network) and skips the `docs:check:locales` parity gate, which is a source-quality check rather than a
  deploy gate. `docs:build` stays the fast English-only CI breakage check and `docs:build:all` stays the
  local full build with parity checking.
- db34dec: fix(docs): keep the Getting Started terminal/agent mode icons white in every state

  The `-on-color` button modifier filled a solid white background (per its documented behavior), and
  the scoped override meant to force white text targeted a mistyped `.on-color` class that never
  matched, so the icons fell back to a theme-dependent ghost color that read poorly on hover/active.
  Removed `-on-color` and replaced the dead rule with a `.instui-button.gs-started__mode-btn` color
  override specific enough to win over `-without-background` in every state.

- db34dec: fix: read catalogs directly instead of checking existence first

  `writeCatalog` and the PO loaders asked `existsSync` before reading, a check-then-use pattern
  (CWE-367) that leaves a window in which the file can be created or removed between the two calls.
  They now read through a shared `readCatalog`, which returns `undefined` on `ENOENT` and rethrows
  anything else, so the missing-file case is handled by the read itself rather than by a prior probe.

- db34dec: fix: the `:force` translation tasks now actually force, and docs chrome/demo catalogs merge

  `ui:translate:force` and `cli:translate:force` (and their `:agy` / `:copilot` variants) ran commands
  byte-identical to their non-force twins. `docs:locales:translate:force` exported
  `DOCS_TRANSLATION_FORCE=1`, which no script read. Both paths now retranslate for real — the CLI
  tasks through `i18n translate --force`, and the docs scripts through a translation-memory lookup that
  misses on purpose while the environment variable is set.

  `docs:chrome:locales` and `docs:demos:locales` parsed each locale's PO file directly and never merged
  it against a template, so a new key in `docs/.vitepress/i18n.json` or a `demos/*/i18n.json` could not
  reach them. They now extract and `msgmerge` first.

  New `ui:extract`, `cli:extract`, `docs:extract`, and `i18n:extract` tasks refresh a catalog template
  from its source without spending translation credits.

- db34dec: fix: don't restamp a catalog's revision date when nothing changed

  Every `serializePot`/`serializePo` call stamps a fresh `PO-Revision-Date`, and every writer wrote
  its result unconditionally. Because `translate` now re-extracts a template on each run, an
  otherwise no-op run still rewrote every `l10n/*.pot` with a new timestamp — showing up as a dirty
  working tree, a spurious diff in review, and a busted build cache for any task keyed on those files.

  Catalog writes now go through `writeCatalog`, which leaves the file completely untouched (mtime
  included) when the new content differs from what is on disk only by that timestamp. A real unit
  change still writes, and still restamps the date.

- db34dec: fix: `i18n translate` re-extracts the POT, so new source strings actually get translated

  `runTranslateMessages` and `runTranslateContent` only ran `msgmerge` against the committed
  `l10n/<space>.pot`. Nothing in the repository ever ran `i18n extract`, so a key added to a space's
  source (`src/i18n.json`, a guide, a demo) never reached the POT — and therefore never reached the PO
  catalogs the AI fill step reads. `i18n check` re-extracted from source, so it reported those keys as
  permanently "untranslated" and blocked CI no matter how many times `translate` was run. Every
  messages-space POT in the repository had silently drifted.

  Both translate paths now re-extract before merging, and `i18n check` reports a stale POT as its own
  drift finding instead of leaving it to surface as phantom untranslated units. The drift fix hint no
  longer recommends `i18n render`, which is a no-op for messages spaces — their locale bundles are
  rebuilt by the owning package's `generate` script.

  A single-file messages source now leaves each unit's `reference` empty so the POT records the
  space's source path, rather than emitting a bare message key as the file reference.

## 0.4.1

### Patch Changes

- cc319ee: Harden documentation and localization tooling against unsafe filesystem paths, diagnostic leakage, and expensive input parsing.

## 0.4.0

### Minor Changes

- 7d964ee: Translated the self-hosted demo snippet prose (`docs/demos/*.html`, the live examples the `/play`
  runner loads by iframe) into every Canvas locale — previously the last untranslated surface, invisible
  to the markdown-based translation pipeline. `demoMarkdownIt` gains a `localePrefix` option so a
  `demo:self:<name>` fence on a locale page resolves to its translated clone instead of the English
  source.
- 7d964ee: Expanded the docs site's i18n infrastructure from 2 locales (`root`/`hu`) to all 44 Canvas locales
  (`@pantoken/i18n`'s `CANVAS_LOCALES`). `.vitepress/i18n.ts` now derives `DocsLocale` and route
  structure from `CANVAS_LOCALES` instead of a hardcoded union, and splits translatable UI chrome into
  a content-addressed `<locale>.chrome.json` cache (see the new `docs:chrome:locales*` scripts and
  `translate-chrome.ts`), falling back to English until a locale is translated. `build-api-locales.ts`
  and `check-locale-parity.ts` now loop over every non-root locale instead of only `hu`, and the
  `glossary`/`ai` translation adapters take a target locale instead of hardcoding Hungarian (the
  glossary's structural-term dictionary is still `hu`-only; other locales pass through untranslated
  terms until someone adds their glossary). The nav's language flyout is now a searchable `<select>`
  instead of a flat link list, which scales to 44+ options with built-in browser type-to-search.
  `@pantoken/scaffold` and `@pantoken/ai`'s `translate`/`check-drift` scripts now target every Canvas
  locale (matching `@pantoken/web-components`'s existing pattern) instead of only `hu`.

  Actual AI translation of the 43 new locales' guides/API docs is a follow-up: run
  `vp run docs:locales:translate` (or `:agy`) to fill in real translations; until then, untranslated
  locales render the English source as a passthrough.

- 63e06cb: Moves structural glossary translations into the `docs.api` translation-memory namespace and removes the standalone glossary surface and translation driver. Existing term translations are preserved in the API cache.
- 7d964ee: Added a force/no-cache option to both translation pipelines, so already-cached content can be
  retranslated (and overwritten) instead of only ever filling cache misses. Set
  `DOCS_TRANSLATION_FORCE=1` for the docs pipeline (`translateUnits`) or `I18N_TRANSLATION_FORCE=1` for
  the shared CLI string pipeline (`runI18nTranslationCli`, used by `@pantoken/scaffold`, `@pantoken/ai`,
  and `@pantoken/web-components`), or use the new convenience scripts: `docs:locales:translate:force`,
  each package's `translate:force`, and the root `i18n:translate:force` umbrella task.

### Patch Changes

- 7d964ee: The "Get started" widget's agent-shell prompt (`"Fetch create.pantoken.app/SKILL.md and follow
  it…"`) is now a translatable UI string (`GetStartedTabsStrings.agentPrompt` in `get-started.ts` /
  `i18n.ts`) instead of a hardcoded English constant in `GetStartedTabs.vue`, so it goes through the
  same `translate-chrome.ts` pipeline as the rest of the widget's chrome.
- 7d964ee: Fix the agent view's line wrapping: it used `display: flex; flex-wrap: wrap`, which wraps whole
  flex items (icon/launcher/suffix/cursor) rather than the text itself — visible once the prompt grew
  past a single line, breaking right after the tool name and stranding the cursor on its own
  near-empty line. Switched to plain inline flow (`display: inline-block`), so it wraps at word
  boundaries within the text and keeps the cursor glued to wherever the text currently ends.
- 7d964ee: "Get started" widget: fix the agent view's tool-selector popover being clipped by the terminal
  chrome (ancestors no longer `overflow: hidden`; the chrome's own rounded corners are preserved by
  clipping only the decorative gradient layer). Add a small pause/play toggle to the terminal chrome
  that stops or restarts the typing animation on both tabs. Opening the page with a `#ai` URL hash now
  starts the widget on the agent tab. The Amazon Q Developer CLI option now uses its own `amazon-q`
  icon instead of a bare "q" glyph.
- 7d964ee: The "Get started" widget's agent view now offers a fetch-based one-liner
  (`<launcher> "Fetch https://pantoken.app/create-pantoken-app.md and follow it…"`) for six
  agent CLIs — Claude Code, Gemini CLI, Cursor CLI, OpenAI Codex CLI, GitHub Copilot CLI, and Amazon Q
  Developer CLI — instead of the old `claude`-only `/scaffold-pantoken` slash command (a skill name
  that no longer exists, and unquoted text that only worked because it happened to have no spaces).
  `docs/guide/getting-started.md` gets the same one-liner. Also drops `GetStartedTabsStrings.aiCommand`
  (`get-started.ts` / `i18n.ts`, both locales) — dead since the widget's rewrite stopped reading it.
- 63e06cb: Align API drift detection with the PO-backed prose catalog and ignore deterministic glossary units.
- 63e06cb: Persist API PO translations incrementally as provider batches complete.
- 7d964ee: Preserve source-identical CSS and technical glossary terms in localized docs, and support required
  verbatim values that bypass translation entirely.
- 63e06cb: Upgraded the `@cssdoc/*` toolchain to 0.15.2 and adopted `@cssdoc/cli` as the repository's single
  cssdoc lint instance. Stylelint remains for its 24 core CSS correctness rules, which the CLI does not
  cover. The CLI is invoked with `--max-warnings 0` so cssdoc violations remain CI failures.
- 63e06cb: Replaced the literal NUL byte embedded in `translation-memory.ts`'s `keyFor` cache-key separator with
  an escaped `\0` sequence. The raw byte made the file appear binary to `grep`/`rg`/GitHub code search,
  so this load-bearing separator was invisible to normal text search. The escaped form produces an
  identical runtime string (and identical cache-key hashes), so no cache entries change.
- 7d964ee: Import `CDN_PICKER_DEFAULTS` into the `en` locale's `cdnPicker` block instead of re-typing it (they
  were required to stay identical anyway), and split `useCommandCycle`'s `scheduleNext` into one small
  handler per phase, each covered by a new test suite.
- 63e06cb: Normalizes demo `i18n.json` sources to the shared `{message, translate}` schema with `$schema` links, and removes the obsolete legacy source parser.
- 63e06cb: Complete the Hungarian translations for the `docs.api` catalog.
- 63e06cb: Migrate generated API and glossary localization from JSON translation memory to unified PO catalogs.
- 63e06cb: Migrate documentation chrome localization from JSON translation memory to the unified PO catalogs.
- 63e06cb: Complete the translated documentation chrome catalogs for all supported locales.
- 63e06cb: Complete translations for the `docs.demos` catalogs across all supported locales.
- 63e06cb: Complete the Hungarian translations for the `docs.demos` catalog.
- 63e06cb: Migrate self-hosted demo localization from JSON translation memory to unified PO catalogs.
- 7d964ee: Fixed `AiTranslationAdapter` prompting "translate from English to English" for the `en-AU`/`en-CA`/
  `en-GB` locales (the locale-label lookup stripped every locale's parenthetical display name, collapsing
  all three English regional variants to the bare word "English"). They now translate for real, using
  British/Australian/Canadian spelling and phrasing.
- 7d964ee: Fixed corrupted TypeDoc generic-type signatures (e.g. `` `Readonly`\<`Record`\<`string`, `string`\>\> ``) across the `ar`/`ca`/`da`/`hy`/`nl` locale API reference — repeated `vp check --fix` passes had
  duplicated bare `>` characters in front of the escaped closing brackets. oxfmt no longer formats
  `docs/*/api` (generated, never hand-edited), so this shouldn't recur.
- 7d964ee: Extracted the hardcoded, Hungarian-only structural-term glossary (headings, badges, table labels in
  generated API docs) out of `GlossaryTranslationAdapter` into `docs/scripts/glossary.ts` as plain data,
  matched against a per-locale `<locale>.glossary.json` translation-memory cache instead of a static
  regex table. A new `translate-glossary.ts` script (`docs:glossary:locales`/`:claude`/`:agy`) fills that
  cache for every Canvas locale, the same way `translate-chrome.ts` already does for UI chrome strings.
- 63e06cb: Migrate hand-written guide localization from JSON translation memory to unified PO catalogs.

- 63e06cb: Complete English and regional-English homepage catalogs and verify homepage coverage for every supported locale.
- 63e06cb: Untangled two colliding names in `docs/.vitepress/i18n.ts`: its own `LOCALES` (the per-locale
  VitePress theme-config proxy) is renamed `LOCALE_THEMES`, and its own `LocaleMeta` type (route
  structure plus translated UI chrome) is renamed `LocaleTheme` — both previously shadowed
  `@pantoken/i18n`'s exports of the same names. Updated the `@pantoken/i18n` import (`CANVAS_LOCALES` →
  `LOCALES`) and all `config.ts` usages accordingly.
- 7d964ee: Fixed a real translation-corruption bug: TypeDoc renders a generic type as several separately
  backtick-wrapped tokens joined by bare escaped angle brackets (e.g. `` `Readonly`\<`Record`\<`string`,
  `string`\>\> ``). That glue sat outside any masked code span and reached the AI adapter unprotected,
  which sometimes duplicated/mangled the brackets. `AiTranslationAdapter` now masks every `\<`/`\>`
  sequence globally before any prompt is sent, in `translateMarkdown`, `translateText`, and the batch
  path.
- 63e06cb: Localized the docs site's page metadata and social card: the `og:description`/`twitter:description`
  meta tags and the `WebSite` JSON-LD (`description`, `url`, `inLanguage`) now use each locale's
  translated copy instead of always showing the English site description — previously visiting `/hu/`
  still reported the English description in its structured data. The OG/Twitter card image
  (`og.png`) is now generated per Latin-script locale from that locale's own home page `hero.text`/
  `hero.tagline` (e.g. `og-hu.png`), so a shared `/hu/` link unfurls with a Hungarian-language card;
  locales whose script the bundled card font doesn't cover fall back to the English card, matching the
  existing non-Latin wordmark-logo fallback.
- 7d964ee: `translateUnits` (the shared prose translation driver used by the docs API/guide/demo/glossary
  pipelines) now detects the same passthrough-failure pattern as the CLI i18n pipeline: a markdown,
  text, or batched translation whose result is a trimmed, case-insensitive match of its English source
  is treated as a failed translation — not cached, logged with a warning, and retried on the next run —
  instead of silently freezing the untranslated source into the committed translation memory. A
  previously-cached hit that matches its source is likewise re-translated instead of served as-is.
- 7d964ee: Fix visual tearing on the homepage get-started flip card in Firefox: the tilted flip faces
  (`rotateY(-15deg)`/`rotateY(165deg)`) re-rasterized on every interior repaint — typewriter
  keystrokes, the copy button's hover transition, and the command dropdown popover — producing 1px
  seams at the card edges that let the page background bleed through. Added
  `will-change: transform` to the flipper, its faces, and the terminal card itself so Firefox keeps
  the tilted bitmap on a stable compositor layer instead of re-rasterizing it on every interior
  repaint.
- 7d964ee: Add openai logo to custom icons pack.
- 7d964ee: Marked "Canvas"/"Canvas high contrast" (InstUI's declared theme names, in the CDN picker and theme
  selector chrome strings) `verbatim` in `translate-chrome.ts` so they stay untranslated in every
  locale, alongside the earlier 404 code and `<link>`/`@import` tokens.
- 7d964ee: Fix TSDoc and translation issues:

  - **TSDoc**: Fix inline tag syntax by wrapping @part, @slot, @selector in braces per TSDoc specification, and escape template variable syntax in JSDoc with backticks.
  - **tsdoc.json**: Add custom tag definitions for @part, @slot, @selector to enable layouts package documentation validation.
  - **i18n**: Update Hungarian translation cache for CSS API docs to resolve translation drift after TSDoc modifications.

- 7d964ee: Swept the CLI and docs source strings for the new passthrough guard and marked the non-prose ones
  `verbatim: "allow"` so the next translation pass doesn't strip or warn on them: `@pantoken/ai` and
  `@pantoken/scaffold`'s `wroteFile` (a checkmark + path template, no English words) and
  `@pantoken/scaffold`'s `nextStepsNav` (a literal `cd {{dir}}` shell command); the docs UI chrome's
  404 status code and the CDN picker's `<link>`/`@import` output-format tokens (via
  `translate-chrome.ts`'s `verbatimSources`). Left `getStartedTabs.agentPrompt` alone — despite
  carrying a literal URL, it's documented as real prose that goes through translation normally.
- 7d964ee: Fix the home page's tilted terminal rendering without antialiasing and tearing in Firefox. The
  typewriter row now reserves the width of the longest command so typing can't reflow the card, and
  `will-change` / `transform-style: preserve-3d` are applied only while the flip transition runs —
  at rest Firefox rasterizes the card in screen space, which restores its antialiased edges and
  unresampled text. The drop shadow is a pre-blurred gradient instead of an animated `filter: blur()`.
- 63e06cb: Phase 0 spike (localization-engine plan): proved the offset-splice extraction technique — identify
  translatable ranges via the mdast AST, substitute by absolute byte offset, never re-stringify — is
  lossless on the real generated docs corpus. `docs/scripts/offset-splice-spike.ts` collects leaf text
  ranges (`text`/`inlineCode`/`code`), recurses into ` ```md ` fences (contributing only children's
  offsets, never the fence's own), and asserts the resulting ranges are disjoint before splicing.

  Verified: round-trip identity holds for all 812 generated API pages and all guide pages (including
  files containing an `html`-lang fence, the `embedded:shell` agent-bootstrap prompt, and a `mermaid`
  diagram); a fixture with an `html` fence nested inside an `md` fence round-trips correctly; and
  `assertDisjoint`/`splice` reject a deliberately broken extractor that includes both a parent fence's
  own range and one of its recursed children's ranges.

  Adds `unified` and `remark-parse` as new catalog entries (joining the already-cataloged `remark-gfm`
  and `unist-util-visit`).

- 63e06cb: Every docs locale now gets its own social card. `gen-og.ts` renders a card for all 44 locales instead
  of only the Latin-script ones: the wordmark comes from `@pantoken/plugin-logos`' vendored asset set
  (so non-Latin scripts get their purpose-drawn mark), RTL locales (`ar`, `fa`, `he`) mirror the whole
  card with the ring field in the bottom-left corner and the text anchored right, and non-Latin text
  renders in a Noto script face fetched from a pinned `google/fonts` commit, SHA-256 verified, and
  cached under the git-ignored `docs/assets/fonts/noto/`. `og:image` consequently points at
  `og-<locale>.png` for every non-root locale.

  The localized nav wordmarks (`docs/public/logo-{light,dark}-<script>.svg`) are now staged from the
  same plugin assets by `docs:assets` rather than being hand-placed in a git-ignored directory, so a
  fresh clone and CI render them too.

- 63e06cb: Documented the lint-stack migration: ESLint is gone. TSDoc enforcement (`tsdoc/syntax` +
  `tsdoc-require-2/require`) now runs inside `vp check` through oxlint's ESLint-compatible JS-plugin
  bridge instead of a separate `lint:tsdoc` ESLint pass, and the duplicate cssdoc CSS pass (`lint:js`,
  via `@cssdoc/eslint-plugin` + `@eslint/css`) was removed after it was shown to report diagnostics
  identical to the `@cssdoc/stylelint-plugin` instance that already covered the same globs. Stylelint
  stays as the single cssdoc lint instance, because oxlint has no CSS language and its JS plugins can't
  host custom parsers.
- 63e06cb: Register the `prompt` Markdown fence as a `txt` syntax-highlighting alias in VitePress.
- 7d964ee: Publish the `create-pantoken-app` skill at `/create-pantoken-app.md` (staged from
  `packages/scaffold/skills/create-pantoken-app/SKILL.md` into `public/`, served verbatim like
  `robots.txt`), so any agent CLI's own fetch tool can read it directly — no `npx @pantoken/ai init`
  required for a one-shot try.
- 63e06cb: Refresh the generated API localization catalog from the segmented API documentation source.
- 63e06cb: Removed 34,440 accidentally-committed generated API-doc translations (`docs/{locale}/api/**` for all
  42 non-English, non-`hu` locales — `docs/hu/api/` was already gitignored). `docs/*/api/` is now
  gitignored like `docs/api/` and `docs/hu/api/` already were. These files were never used by the
  deployed site: CI's actual deploy build (`docs:build`) sets `DOCS_ROOT_LOCALE_ONLY=1`, which excludes
  every non-root locale's `api/**` from the VitePress build via `srcExclude`, and CI never runs
  `docs:check:locales` (the parity check that requires them). They remain regenerable locally via
  `docs:api:locales` for anyone using the full `docs:build:all`/`docs:build:claude` pipeline. Verified
  the deploy path on a clean, cache-disabled build (`vp run --no-cache docs:build`) with these files
  physically removed before this change: build succeeds, `dist/<locale>/` correctly has no `api/`
  subfolder, and `docs` package tests (212) pass unchanged.
- 63e06cb: Fixed a translation-drift bug in the generated-API markdown segmenter: a standalone `-flag` paragraph
  (e.g. the `-nocard` marker `build-css-api.ts` emits before an `@example` fence) was classified as
  `prose` and sent to the translator, because stripping its leading `-` still left Latin letters for
  `hasProseWords` to match. `classifyBlock` now recognizes flag-only blocks and preserves them verbatim,
  so a mistranslated marker can no longer break card rendering on translated pages.
- 7d964ee: `create-pantoken-app` SKILL.md now explains pantoken's actual relationship to Instructure (built and
  used internally there, then open-sourced without official Instructure warranty/support, published
  under `thedannywahl`/`@pantoken` rather than the `instructure` org for now) with links an agent can
  verify independently, and rewords the new-project CLI-invocation step away from "resolve every input
  yourself... one non-interactive shot" phrasing that reads like an instruction to skip user
  confirmation. The same provenance note was added to the root README, the scaffolded `AGENTS.md` /
  `llms.txt` assets, and the docs site's "Get started" agent-shell demo prompt.
- 7d964ee: Carry text direction into isolated demo iframes. `buildExampleSrcdoc()` gains a `dir` option (defaults
  to `ltr`) so the docs' isolated `.css-example` srcdoc previews render `rtl` on Arabic/Persian/Hebrew
  locale pages instead of always defaulting to `ltr` — a `srcdoc` document never inherits `dir` from its
  embedder. The `/play` runner (same-origin with its embedding page) now also mirrors the embedding
  page's `dir` onto its own chrome and its nested result iframe, the same way it already mirrors
  light/dark mode.
- 7d964ee: Ran a real AI translation pass over the locale demo pages (`docs/<locale>/demos/*.html`), which had
  been silently left as English passthrough by an earlier run of the default (keyless) glossary
  adapter. `ar`, `ca`, `da`, `en-AU`, `en-CA`, `hy`, and `nl` are now genuinely translated; the
  translation-memory cache for every other locale was cleared of the stale English passthrough
  entries so the next `docs:demos:locales:claude`/`:agy` run retranslates them for real instead of
  serving fake cache hits (a third-party AI provider quota limit stopped this run partway through).
  `hu`'s pre-existing curated translations were left untouched.
- 63e06cb: Bound every AI translation CLI call with a timeout (`DOCS_TRANSLATION_TIMEOUT_MS`, default 120s) so a
  wedged CLI no longer stalls a locale build forever. The child is spawned in its own process group and
  the timeout signals the group, so the CLI a wrapper script started dies with it instead of orphaning
  and holding the pipe open. The `copilot`/`agy` wrappers now run with stdin from `/dev/null` so they
  can't block waiting on interactive input. `DOCS_TRANSLATION_LOCALE` now also
  accepts a comma/space-separated mix of locale tags and `i18n.config.json` tier names (`primary`,
  `secondary`), supports `-` prefixed exclusions (`"-ga"`, `"primary,-hu"`), and rejects a selection
  that matches no docs locale.
- 63e06cb: Stop re-translating cognates. A translation that is byte-identical to its English source is now
  cached (and flagged `pantoken-verbatim` in the PO catalog) when other units in the same batch were
  translated, so genuine cognates like "Interfaces" in French no longer warn and retranslate on every
  run. The passthrough guard still rejects a wholly-echoed batch and every glossary-adapter
  passthrough.
- 7d964ee: List `/create-pantoken-app.md` in the `/.well-known/api-catalog` linkset, so agents that discover
  the site via the well-known manifest also find the scaffold skill.

## 0.3.2

### Patch Changes

- f053604: Publish a stable, aggregated `icon-manifest.json` to `docs/public/` (mirroring
  `component-capabilities.json`), tagging every InstUI/Simple Icons/custom-icon/logo
  entry with its source and exact per-item CDN CSS URL — so external tools have a
  single fetchable index instead of scraping picker JSON. Also refresh the
  `component-capabilities.json` public copy from its authoritative source
  (`@pantoken/interactions`), which nothing was previously keeping in sync.

## 0.3.1

### Patch Changes

- 8aa88bb: Update the homepage's Get Started tabs to use the `npx create-pantoken-app <platform>` flat-name
  alias instead of `npx @pantoken/scaffold <platform>`, matching the docs guide's quickstart.

## 0.3.0

### Minor Changes

- 853659c: New `@pantoken/plugin-custom-icons` plugin: vendored custom icon glyphs (starting with `highspot`)
  as `--instui-icon-<name>` image tokens, reusing the InstUI icon set's `.-icon-<name>` painter class
  with no `custom-` prefix — the built-in InstUI icon wins on a name collision. The CDN picker's Icons
  tab gains a "Custom icons" section, listed below Simple Icons.

### Patch Changes

- 853659c: Align CDN-picker runtime Shiki output with VitePress dual-theme markup so code blocks follow the active light/dark theme for both background and token colors.
- 853659c: CSS API docs now render the `@stable` release-stage marker as an `instui-pill -color-success` badge, matching how `@deprecated` already renders.

## 0.2.3

### Patch Changes

- d4ba8fe: Add custom components and layouts plugin packages, wire them into docs CSS API generation and watch tasks, and align lint/tooling config for the new cssdoc-style sources.

## 0.2.2

### Patch Changes

- 4674d3d: Partition API sidebars by package route to reduce duplicated prerendered HTML and Pages artifact size.

## 0.2.1

### Patch Changes

- 55a22e3: Fix reactive CDN picker code output across components, icons, and web components.

## 0.2.0

### Minor Changes

- 47f3275: Unify CSS and JS component pickers into a single ComponentsPicker with:

  - Component metadata scan determining CSS-only, JS-only, or both capabilities
  - Dual output tabs: CSS link/import followed by JS ESM/`<script>`/IIFE formats
  - Dependency enforcement for JS components (date-input requires calendar, etc.)
  - Component type indicators (CSS/JS badges) on every component
  - Smart CSS building with automatic component-icons inclusion for icon-using components

- 47f3275: Add IIFE bootstrap format to the Interactions picker for single-tag CDN usage, similar to web-components. The IIFE loads the token stylesheet and exposes PantokenInteractions globally for use in the page.

### Patch Changes

- 47f3275: abstract component interactions into shared package

## 0.1.6

### Patch Changes

- ebe77e5: Align the CDN picker docs page with InstUI patterns: real tabs, an elevated primary card, and a merged icon list with a labeled divider instead of fake tab buttons. Also fixes the Simple Icons dark-mode invert (was keyed off the OS `prefers-color-scheme` instead of the site's own theme toggle) and broken InstUI icon glyphs (most icons rendered as a bare circle/rect/triangle because the manifest generator kept only the first `<path>` in a multi-shape icon).

  Also simplifies the components tab: drops the now-redundant token-sheet toggle (icons live on their own tab), folds base/utilities into the component list as checked-by-default entries, turns "All components" into a tri-state checkbox that selects/clears the list (collapsing the output to `components.css` only when everything is checked), and replaces the output format radios with secondary tabs.

  And simplifies the icons tab to match: merges the InstUI and Simple Icons grids into one continuous list with the section headers as in-list rows, turns "All icons" into a tri-state checkbox over both sources, and replaces the output format radios with secondary tabs (`<link>`/`@import`/ESM snippet). Also fixes the Simple Icons image sizing/spacing to match the InstUI glyphs.

  Adds a few more refinements on top:

  - Base/Utilities are now labeled just "Base"/"Utilities", each with an info button that opens a short popover explaining what it includes, and both moved to the front of their list alongside "All components". "All components" is now a true master over {every component, Base, Utilities} — checked/unchecked together in both directions, indeterminate whenever the three disagree.
  - The tri-state "all" checkbox logic and the format-tabs-plus-output-panel UI are pulled into a shared composable and component (`useIndeterminateCheckbox`, `PickerOutput.vue`) instead of being duplicated across pickers.
  - Adds a third "Web components" tab listing every `<instui-*>` custom element, with the same search/select-all/output pattern. The ES module format supports selecting individual elements (`register(customElements, { only: [...] })`, or a plain `import` when everything is selected); the classic-script-tag format is a self-contained bootstrapper that points at the specific selected elements' own small `dist/<name>.iife.js` files (combined via jsDelivr, falling back to the "everything" bundle only when nothing or everything is selected) — see the `@pantoken/web-components` changeset for the per-element build that enables this. Both formats now use the lean token sheet, combined with `component-icons.css` only when the selection actually needs an icon glyph, instead of always loading the full 1.4 MB sheet.
  - The active tab and every picker's selections, format, and search text now sync to the URL hash, so a specific configuration can be bookmarked or shared and reloads back into the same state.
  - The output snippet now reuses VitePress's own code-fence markup and global copy-button handler instead of a bespoke `<pre>`/copy-button pair, so it gets the same styling and click behavior as any other code block in the docs (no syntax highlighting, since that's a Shiki build-time step that doesn't apply to this runtime-generated content).

  Also, sitewide: the rebrand theme's `--instui-color-institutional-brand-primary` (tab underlines, badges, menu active states, the calendar's "today") shipped as navy by default, a different blue than `--vp-c-brand-1` resolves to through the `@pantoken/vitepress` bridge. Points it at the same navigation-primary blue so InstUI's own brand-colored component chrome and VitePress's brand-driven UI read as one color; canvas and canvas-high-contrast keep their own values.

  Two more picker bugs:

  - The Components tab's combine URL loaded `utilities.css` before the component sheets. Utility classes are override utilities (same specificity as a component class), so they only actually win the cascade when they load _after_ what they're overriding — moved to the end of the URL, and updated the CDN guide's stated load order to match.
  - The Icons tab's "All icons" checkbox correctly collapsed the InstUI side to the bundled `icons.css`, but always enumerated every selected Simple Icon individually, even when every Simple Icon was selected too. Mirrors the InstUI collapse: uses `@pantoken/plugin-simple-icons/simple-icons.css` when the whole Simple Icons set is checked.

## 0.1.5

### Patch Changes

- 7879f6b: support exporting individual icons

## 0.1.4

### Patch Changes

- 40987c4: Refactor translation tooling internals; no user-visible change.

  - Rename `ClaudeCodeTranslationAdapter` → `AiTranslationAdapter`; `DOCS_TRANSLATION_ADAPTER=claude-code` → `DOCS_TRANSLATION_ADAPTER=ai` across scripts and package.json. The `glossary` adapter is unchanged.
  - `TranslationMemory` in `docs/scripts/translation-memory.ts` is now a thin facade over the shared `@pantoken/translation-adapters` core; public API (`load`, `get`, `set`, `save`, `hits`, `misses`) is unchanged.
  - `spawnPrompt` and `extractJsonObject` moved to `@pantoken/translation-adapters`; local duplicates removed.
  - `agy-wrapper.sh` consolidated into `@pantoken/translation-adapters`; local copies in `docs/scripts/` and `packages/i18n/scripts/` removed. `:agy` script variants added to both pipeline `package.json` files referencing the canonical location.

## 0.1.3

### Patch Changes

- f97aeb6: Ensure this branch has explicit changeset coverage for every touched package.

  No API changes are introduced for these packages in this commit; this records branch-level package touch coverage per release policy.

## 0.1.2

### Patch Changes

- 2b814bd: Restore elevation and focus-outline foundation variables in the docs site's custom multi-theme token sheet.

## 0.1.1

### Patch Changes

- 2e5bb88: Final refactor of syntaxFromChain to eliminate high-complexity threshold by extracting token processing logic into processTokenInChain helper function.
- 2e5bb88: Further refactor build-css-api by extracting micro-functions for syntax inference and token chain traversal to reduce cyclomatic complexity of remaining functions.
- 2e5bb88: Refactor build-css-api functions (inferSyntax, syntaxFromChain, resolveSyntax, resolveToken, makeImportSnippet) to reduce cyclomatic complexity by extracting helper functions and simplifying conditional logic.

## 0.1.0

### Added

- Initial release of @pantoken/docs.
