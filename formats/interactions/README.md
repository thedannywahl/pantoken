# `@pantoken/interactions`

Per-component interaction helpers for InstUI components from pantoken. Provides spacing attribute application, command event routing, and component-specific behaviors as standalone IIFE bundles for use in generic HTML or with web components.

## Usage

Load the full interactions bundle or individual component bundles via CDN:

```html
<!-- Full bundle: all interactions in one file -->
<script src="https://cdn.jsdelivr.net/npm/@pantoken/interactions/dist/interactions.iife.js"></script>

<!-- Individual components: just what you need -->
<script src="https://cdn.jsdelivr.net/npm/@pantoken/interactions/dist/button.iife.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@pantoken/interactions/dist/calendar.iife.js"></script>

<!-- Combine multiple bundles -->
<script src="https://cdn.jsdelivr.net/combine/npm/@pantoken/interactions/dist/button.iife.js,npm/@pantoken/interactions/dist/calendar.iife.js"></script>
```

Each bundle auto-initializes on load:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@pantoken/css/dist/style.lean.css" />
<script src="https://cdn.jsdelivr.net/npm/@pantoken/interactions/dist/button.iife.js"></script>

<button class="instui-button" margin="md">Click me</button>
```

## Custom class prefix

If you built `@pantoken/components` with a custom prefix (or none), tell the bundle with
`data-prefix` on its script tag, or set `window.PANTOKEN_PREFIX` before it loads. An empty value
means unprefixed classes. Manual APIs such as `initCloseButton` and `initRemove` take a `prefix`
option.

```html
<script
  src="https://cdn.jsdelivr.net/npm/@pantoken/interactions/dist/button.iife.js"
  data-prefix="acme"
></script>
```

## Interactions

- **Spacing**: Applies InstUI spacing keywords (e.g., `margin="md"`, `padding="sm"`) to elements
- **Command routing**: Sets up event routing for command-driven interactions
- **Invoker sync**: Mirrors invoker attributes onto inner buttons for popover/command targets
- **Alert removal**: Reads `--timeout` as milliseconds, fires a cancelable `dismiss` event, and
  removes the alert after its exit transition
- **ProgressCircle mount animation**: Reads `--animation-delay` as milliseconds and releases the
  `-should-animate` state so the shared CSS transition can draw the requested value
- **Spinner phase**: Synchronizes running spinner rotations, including dynamically inserted
  spinners, to the document timeline. Without JavaScript, each spinner still animates independently.
  `initSpinner(element)` offers the same behavior for a specific element and returns a cleanup handle.

## Per-component Bundles

- `alert.iife.js` — `.instui-alert` (spacing and timeout-based removal)
- `badge.iife.js` — `.instui-badge`
- `button.iife.js` — `.instui-button` (includes command routing)
- `calendar.iife.js` — `.instui-calendar` (includes command routing)
- `progress-circle.iife.js` — `.instui-progress-circle` (mount-animation timing)
- `spinner.iife.js` — `.instui-spinner` (optional rotation synchronization)
- ...and more (see all in `/dist/`)

Pick and combine only the components you need for minimal bundle size.
