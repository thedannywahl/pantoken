# @pantoken/plugin-custom-components

Custom, cssdoc-documented component rules for downstream consumers.

New components represented in Instructure design tokens belong in `@pantoken/components`, not this
plugin. Existing token-backed plugin components are being migrated to the canonical package; see
the [migration review](../../../docs/conventions/build-and-docs.md#upstream-component-follow-up).

This package currently ships:

- An extra-small `--instui-breakpoints-xs: 20em` declaration in the aggregate stylesheet
- `agent-shell` rules (the plugin output)
- `button-set` rules (the plugin output)

## Install

```sh
npm i @pantoken/plugin-custom-components
```

Also available as `pantoken/custom-components`.

## Usage

Use the plugin to append the custom component sheet to token CSS output:

```ts
import { toCss } from "@pantoken/css";
import { byTheme } from "@pantoken/tokens";
import { customComponents } from "@pantoken/plugin-custom-components";

const css = toCss(byTheme("rebrand"), { plugins: [customComponents()] });
```

Import the built stylesheet directly when you only need the static CSS:

```ts
import "@pantoken/plugin-custom-components/custom-components.css";
```

Or import one component:

```ts
import "@pantoken/plugin-custom-components/button-set.css";
```

### Split-action button set

Use `-width-half` on an individual icon-only dropdown trigger inside a button
set. The main action can have a text label or be a square icon-only button:

```html
<div class="instui-button-set -color-primary" role="group" aria-label="Save actions">
  <button class="instui-button" type="button">Save changes</button>
  <button
    class="instui-button -width-half -icon-chevron-down"
    type="button"
    aria-label="More save actions"
  ></button>
</div>
```

Load the token, base, button, shared icon painter (`@pantoken/components/icon.css`),
and icon glyph styles alongside `button-set.css`. The main
action stays content-sized; the trigger keeps the full height and has half the
standard square width, with a 24px minimum. In Rebrand this is 24x32px (small),
24x40px (medium), or 24x48px (large); Canvas heights differ. A medium Rebrand
square icon action is 40x40px beside a 24x40px trigger.
Set `-size-sm`, `-size-md`, or `-size-lg` on the group to size both buttons. A
button's own size modifier overrides the group default.

For toggle sets, put `-toggle` on the group and keep each button's `aria-pressed` state current.
Pressed buttons underline their labels as a non-color cue. In forced colors, unpressed buttons use a
solid border and pressed buttons use a double border, including when the set normally hides borders
or seams.

Apply `-width-half` to the child button, not the set. It also narrows a child
that has `-shape-square`; other buttons remain unchanged. If you override button
dimensions, check that the resulting pointer target remains large enough.

This example shows layout only. To open a dropdown, connect the icon-only button
to your menu implementation and provide its popup semantics, expanded state,
keyboard interaction, and focus management.

## API

- `customComponents(options?)` — returns a CSS plugin with `position: "append" | "prepend"`.
- `breakpointDeclarations()` — returns the extra-small viewport token declaration.
- `agentShellRules(prefix?)` — returns the agent-shell rules as CSS text.
- `buttonSetRules(prefix?)` — returns the button-set rules as CSS text.
- `./custom-components.css` — aggregate stylesheet export.
- `./agent-shell.css`, `./button-set.css` — per-component stylesheet exports.

The former `cardRules` export and `card.css` stylesheet were removed. Use `cardCss` or
`@pantoken/components/card.css` instead.

The former `bannerRules` export and plugin `banner.css` stylesheet were removed. Use `bannerCss` or
`@pantoken/components/banner.css` instead. The canonical Banner uses `-theme-*`, `.heading`, and
`.content`; plugin-only `-color-*` modifiers and action-group styling aren't supported.

## cssdoc

`./model.json` publishes the documented component records in a cssdoc 1.0 versioned model. Add it
to your `cssdoc.json` `providers` so a consumer project resolves these classes/modifiers:

```jsonc
{
  "providers": [
    {
      "id": "custom-components",
      "path": "./node_modules/@pantoken/plugin-custom-components/dist/model.json",
    },
  ],
  // Built with a different prefix than the default "instui-" (or none)? Rewrite it — `to` is used
  // verbatim, no separator assumed:
  //   "prefix": { "from": "instui-", "to": "acme-" }
}
```
