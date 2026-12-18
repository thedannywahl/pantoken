# @pantoken/scope

## 0.4.9

### Patch Changes

- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
- Updated dependencies [264f682]
  - @pantoken/utils@1.5.0

## 0.4.8

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/utils@1.4.3

## 0.4.7

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/utils@1.4.2

## 0.4.6

### Patch Changes

- @pantoken/utils@1.4.1

## 0.4.5

### Patch Changes

- Updated dependencies [8ef5ec9]
  - @pantoken/utils@1.4.0

## 0.4.4

### Patch Changes

- c91395a: Constrain iframe theme-message targets to concrete origins, except explicitly sandboxed opaque srcdoc previews. Skip malformed and unsupported opaque frame URLs, and keep preset-export download links out of the live document.
- Updated dependencies [c91395a]
  - @pantoken/utils@1.3.0

## 0.4.3

### Patch Changes

- Updated dependencies [962c640]
  - @pantoken/utils@1.2.1

## 0.4.2

### Patch Changes

- b3cb818: Add package documentation for inline HTML styles and scoped theming.

## 0.4.1

### Patch Changes

- Updated dependencies [626ffc1]
  - @pantoken/utils@1.2.0

## 0.4.0

### Minor Changes

- f475012: Support several pantoken themes and color schemes in one document.

  Theme blocks are now keyed to `data-pantoken-theme` on any element rather than `:root`, so theming is
  a property of a subtree instead of the page. New `@pantoken/css/properties.css` and
  `@pantoken/css/scope.css` split the document-global `@property` registrations from the per-theme
  declarations, and `[data-pantoken-scheme]` forcing blocks let a light subtree sit beside a dark one.

  The new `@pantoken/scope` package resolves the theme, scheme, and color in effect for any element by
  walking its ancestors, and lets an embedded app declare its own scope — with its own persisted state,
  its own frame messages, and an optional hard boundary — so two pantoken instances on a page no longer
  overwrite each other.

### Patch Changes

- Updated dependencies [f475012]
  - @pantoken/utils@1.1.0
