# CHANGELOG

## 0.1.59

### Patch Changes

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
- Updated dependencies [264f682]
  - @pantoken/tokens@0.9.0
  - @pantoken/scaffold@1.7.6
  - @pantoken/pendo@0.4.20
  - @pantoken/icon-font@0.1.31
  - @pantoken/android@0.1.32
  - @pantoken/flutter@0.1.32
  - @pantoken/swift@0.1.32
  - @pantoken/wordpress@0.4.0
  - @pantoken/drupal@0.3.3
  - @pantoken/email@0.1.30
  - @pantoken/hugo@0.2.9
  - @pantoken/jekyll@0.3.2
  - @pantoken/swatches@0.1.27
  - @pantoken/rust@0.1.30
  - @pantoken/vanilla@0.1.23
  - @pantoken/mintlify@0.2.8
  - @pantoken/compose@0.1.32

## 0.1.58

### Patch Changes

- e687579: Add Error.cause to error chain for better debugging

  - packages/cli/src/index.ts: Preserve original import error as cause in icon-font
    lazy-load failure (runIconFont)
  - tools/translation-adapters/src/shim.ts: Preserve individual profile errors as
    cause in exhausted profiles error (runWithBreaker)

  Error.cause (ES2022) enables better error chaining and debugging by preserving
  the original error context when re-throwing with higher-level messages.

- e687579: TypeScript configuration modernization: update lib to ES2026 and enable future-forward compiler options

  - Updated `tsconfig.base.json` lib from ES2023 to ES2026 to enable TypeScript 7.1's support for the latest ECMAScript features
  - Added `useDefineForClassFields: true` for explicit class field semantics alignment with ES2022 standards
  - Added `noImplicitOverride: true` to enforce explicit override modifiers in class hierarchies for improved safety
  - Fixed override modifiers in `renderers/web-components` to comply with new noImplicitOverride setting

- e687579: refactor(tsconfig): align all packages to es2026 with dom support

  Remove redundant target/lib overrides that were constraining packages to older ES versions (es2023, es2022, es2020). All browser-facing packages now explicitly declare es2026 + dom + dom.iterable, ensuring consistent modern JavaScript support across the workspace and enabling future adoption of ES2026 features.

  Packages with package-level tsconfig.json files now cleanly inherit target from base while explicitly setting lib to include both es2026 and DOM types as needed.

- Updated dependencies [e687579]
- Updated dependencies [e687579]
- Updated dependencies [e687579]
  - @pantoken/scaffold@1.7.5
  - @pantoken/inline-styles@0.2.1
  - @pantoken/email@0.1.29
  - @pantoken/drupal@0.3.2
  - @pantoken/hugo@0.2.8
  - @pantoken/jekyll@0.3.1
  - @pantoken/pendo@0.4.19
  - @pantoken/icon-font@0.1.30
  - @pantoken/tokens@0.8.4
  - @pantoken/android@0.1.31
  - @pantoken/compose@0.1.31
  - @pantoken/flutter@0.1.31
  - @pantoken/rust@0.1.29
  - @pantoken/swift@0.1.31

## 0.1.57

### Patch Changes

- Updated dependencies [5b6ecfc]
  - @pantoken/jekyll@0.3.0
  - @pantoken/scaffold@1.7.4

## 0.1.56

### Patch Changes

- Updated dependencies [3c21aba]
  - @pantoken/scaffold@1.7.4
  - @pantoken/drupal@0.3.1
  - @pantoken/email@0.1.28
  - @pantoken/hugo@0.2.7
  - @pantoken/jekyll@0.2.7
  - @pantoken/pendo@0.4.18

## 0.1.55

### Patch Changes

- Updated dependencies [f7a77f1]
- Updated dependencies [f7a77f1]
- Updated dependencies [f7a77f1]
- Updated dependencies [f7a77f1]
- Updated dependencies [f7a77f1]
  - @pantoken/scaffold@1.7.3

## 0.1.54

### Patch Changes

- Updated dependencies [2784dba]
  - @pantoken/drupal@0.3.0
  - @pantoken/scaffold@1.7.2
  - @pantoken/tokens@0.8.4
  - @pantoken/wordpress@0.3.0
  - @pantoken/email@0.1.27
  - @pantoken/hugo@0.2.6
  - @pantoken/jekyll@0.2.6
  - @pantoken/pendo@0.4.17
  - @pantoken/swatches@0.1.26
  - @pantoken/icon-font@0.1.29
  - @pantoken/android@0.1.30
  - @pantoken/compose@0.1.30
  - @pantoken/flutter@0.1.30
  - @pantoken/rust@0.1.28
  - @pantoken/swift@0.1.30
  - @pantoken/vanilla@0.1.22
  - @pantoken/mintlify@0.2.7

## 0.1.53

### Patch Changes

- Updated dependencies [9707324]
  - @pantoken/drupal@0.2.6
  - @pantoken/wordpress@0.2.5

## 0.1.52

### Patch Changes

- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
- Updated dependencies [af2a649]
  - @pantoken/scaffold@1.7.1
  - @pantoken/drupal@0.2.5
  - @pantoken/email@0.1.26
  - @pantoken/hugo@0.2.5
  - @pantoken/jekyll@0.2.5
  - @pantoken/pendo@0.4.16
  - @pantoken/swatches@0.1.25
  - @pantoken/tokens@0.8.3
  - @pantoken/rust@0.1.27
  - @pantoken/vanilla@0.1.21
  - @pantoken/wordpress@0.2.4
  - @pantoken/mintlify@0.2.6
  - @pantoken/icon-font@0.1.28
  - @pantoken/android@0.1.29
  - @pantoken/compose@0.1.29
  - @pantoken/flutter@0.1.29
  - @pantoken/swift@0.1.29

## 0.1.51

### Patch Changes

- Updated dependencies [82a255a]
  - @pantoken/model@0.6.0
  - @pantoken/swatches@0.1.24
  - @pantoken/icon-font@0.1.27
  - @pantoken/tokens@0.8.3
  - @pantoken/android@0.1.28
  - @pantoken/compose@0.1.28
  - @pantoken/email@0.1.25
  - @pantoken/flutter@0.1.28
  - @pantoken/rust@0.1.26
  - @pantoken/swift@0.1.28
  - @pantoken/vanilla@0.1.20
  - @pantoken/wordpress@0.2.3
  - @pantoken/mintlify@0.2.5
  - @pantoken/pendo@0.4.15
  - @pantoken/drupal@0.2.4
  - @pantoken/hugo@0.2.4
  - @pantoken/jekyll@0.2.4
  - @pantoken/scaffold@1.7.0

## 0.1.50

### Patch Changes

- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
- Updated dependencies [8ef5ec9]
  - @pantoken/inline-styles@0.2.0
  - @pantoken/scaffold@1.7.0
  - @pantoken/email@0.1.24
  - @pantoken/swatches@0.1.23
  - @pantoken/tokens@0.8.2
  - @pantoken/rust@0.1.25
  - @pantoken/vanilla@0.1.19
  - @pantoken/wordpress@0.2.2
  - @pantoken/mintlify@0.2.4
  - @pantoken/pendo@0.4.14
  - @pantoken/drupal@0.2.3
  - @pantoken/hugo@0.2.3
  - @pantoken/jekyll@0.2.3
  - @pantoken/icon-font@0.1.26
  - @pantoken/android@0.1.27
  - @pantoken/compose@0.1.27
  - @pantoken/flutter@0.1.27
  - @pantoken/swift@0.1.27

## 0.1.49

### Patch Changes

- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
- Updated dependencies [c91395a]
  - @pantoken/wordpress@0.2.1
  - @pantoken/scaffold@1.6.2
  - @pantoken/tokens@0.8.2
  - @pantoken/mintlify@0.2.3
  - @pantoken/icon-font@0.1.25
  - @pantoken/drupal@0.2.2
  - @pantoken/email@0.1.23
  - @pantoken/hugo@0.2.2
  - @pantoken/jekyll@0.2.2
  - @pantoken/pendo@0.4.13
  - @pantoken/swatches@0.1.22
  - @pantoken/rust@0.1.24
  - @pantoken/vanilla@0.1.18
  - @pantoken/android@0.1.26
  - @pantoken/compose@0.1.26
  - @pantoken/flutter@0.1.26
  - @pantoken/swift@0.1.26

## 0.1.48

### Patch Changes

- Updated dependencies [5f67abb]
  - @pantoken/mintlify@0.2.2
  - @pantoken/scaffold@1.6.1

## 0.1.47

### Patch Changes

- Updated dependencies [ba4f28b]
  - @pantoken/tokens@0.8.1
  - @pantoken/scaffold@1.6.1
  - @pantoken/swatches@0.1.21
  - @pantoken/icon-font@0.1.24
  - @pantoken/android@0.1.25
  - @pantoken/compose@0.1.25
  - @pantoken/email@0.1.22
  - @pantoken/flutter@0.1.25
  - @pantoken/rust@0.1.23
  - @pantoken/swift@0.1.25
  - @pantoken/vanilla@0.1.17
  - @pantoken/wordpress@0.2.0
  - @pantoken/mintlify@0.2.1
  - @pantoken/pendo@0.4.12
  - @pantoken/drupal@0.2.1
  - @pantoken/hugo@0.2.1
  - @pantoken/jekyll@0.2.1

## 0.1.46

### Patch Changes

- 962c640: Preserve nested color channels in native token resolution, advertise only iOS for UIKit Swift output, and add mise-managed SwiftPM scaffolding and native checks.
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
- Updated dependencies [962c640]
  - @pantoken/android@0.1.24
  - @pantoken/compose@0.1.24
  - @pantoken/tokens@0.8.0
  - @pantoken/swift@0.1.24
  - @pantoken/rust@0.1.22
  - @pantoken/scaffold@1.6.1
  - @pantoken/drupal@0.2.0
  - @pantoken/hugo@0.2.0
  - @pantoken/jekyll@0.2.0
  - @pantoken/mintlify@0.2.0
  - @pantoken/wordpress@0.2.0
  - @pantoken/swatches@0.1.20
  - @pantoken/icon-font@0.1.23
  - @pantoken/email@0.1.21
  - @pantoken/flutter@0.1.24
  - @pantoken/vanilla@0.1.17
  - @pantoken/pendo@0.4.11

## 0.1.45

### Patch Changes

- Updated dependencies [b1ba7e8]
- Updated dependencies [b1ba7e8]
- Updated dependencies [b1ba7e8]
- Updated dependencies [b1ba7e8]
  - @pantoken/scaffold@1.6.0
  - @pantoken/pendo@0.4.10

## 0.1.44

### Patch Changes

- b3cb818: Separate generic CSS inlining from email-safe pantoken HTML generation and add the email CLI target.
- b3cb818: Add `pantoken generate inline` for inlining HTML files through the hoisted CLI interface.
- Updated dependencies [b3cb818]
- Updated dependencies [b3cb818]
- Updated dependencies [b3cb818]
  - @pantoken/inline-styles@0.1.1
  - @pantoken/email@0.1.20
  - @pantoken/scaffold@1.5.2

## 0.1.43

### Patch Changes

- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
- Updated dependencies [626ffc1]
  - @pantoken/scaffold@1.5.1
  - @pantoken/model@0.5.0
  - @pantoken/tokens@0.7.0
  - @pantoken/drupal@0.1.35
  - @pantoken/hugo@0.1.36
  - @pantoken/jekyll@0.1.36
  - @pantoken/pendo@0.4.10
  - @pantoken/icon-font@0.1.22
  - @pantoken/android@0.1.23
  - @pantoken/compose@0.1.23
  - @pantoken/flutter@0.1.23
  - @pantoken/rust@0.1.21
  - @pantoken/swift@0.1.23
  - @pantoken/swatches@0.1.19
  - @pantoken/vanilla@0.1.16
  - @pantoken/wordpress@0.1.16
  - @pantoken/mintlify@0.1.19

## 0.1.42

### Patch Changes

- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
- Updated dependencies [f475012]
  - @pantoken/scaffold@1.5.0
  - @pantoken/tokens@0.6.0
  - @pantoken/icon-font@0.1.21
  - @pantoken/android@0.1.22
  - @pantoken/compose@0.1.22
  - @pantoken/flutter@0.1.22
  - @pantoken/rust@0.1.20
  - @pantoken/swift@0.1.22
  - @pantoken/swatches@0.1.18
  - @pantoken/vanilla@0.1.15
  - @pantoken/wordpress@0.1.15
  - @pantoken/mintlify@0.1.18
  - @pantoken/pendo@0.4.9
  - @pantoken/drupal@0.1.34
  - @pantoken/hugo@0.1.35
  - @pantoken/jekyll@0.1.35

## 0.1.41

### Patch Changes

- @pantoken/scaffold@1.4.0
  - @pantoken/drupal@0.1.33
  - @pantoken/hugo@0.1.34
  - @pantoken/jekyll@0.1.34
  - @pantoken/pendo@0.4.8

## 0.1.40

### Patch Changes

- 9ba476b: Document `pantoken add` as a convenience wrapper for the indexed, CSS-native `@pantoken` shadcn
  registry, including the recommended list, search, view, and add workflow. Clarify that registry
  items install Pantoken styles and metadata rather than React components.
- Updated dependencies [9ba476b]
- Updated dependencies [9ba476b]
- Updated dependencies [9ba476b]
  - @pantoken/scaffold@1.4.0
  - @pantoken/pendo@0.4.7
  - @pantoken/drupal@0.1.32
  - @pantoken/hugo@0.1.33
  - @pantoken/jekyll@0.1.33

## 0.1.39

### Patch Changes

- Updated dependencies [c9dbc5c]
  - @pantoken/pendo@0.4.6

## 0.1.38

### Patch Changes

- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
- Updated dependencies [23c9ffb]
  - @pantoken/model@0.4.0
  - @pantoken/pendo@0.4.5
  - @pantoken/tokens@0.5.0
  - @pantoken/scaffold@1.3.0
  - @pantoken/drupal@0.1.31
  - @pantoken/hugo@0.1.32
  - @pantoken/jekyll@0.1.32
  - @pantoken/icon-font@0.1.20
  - @pantoken/android@0.1.21
  - @pantoken/compose@0.1.21
  - @pantoken/flutter@0.1.21
  - @pantoken/rust@0.1.19
  - @pantoken/swift@0.1.21
  - @pantoken/swatches@0.1.17
  - @pantoken/vanilla@0.1.14
  - @pantoken/wordpress@0.1.14
  - @pantoken/mintlify@0.1.17

## 0.1.37

### Patch Changes

- Updated dependencies [1bbe6c6]
  - @pantoken/tokens@0.4.0
  - @pantoken/pendo@0.4.4
  - @pantoken/swatches@0.1.16
  - @pantoken/icon-font@0.1.19
  - @pantoken/android@0.1.20
  - @pantoken/compose@0.1.20
  - @pantoken/flutter@0.1.20
  - @pantoken/rust@0.1.18
  - @pantoken/swift@0.1.20
  - @pantoken/vanilla@0.1.13
  - @pantoken/wordpress@0.1.13
  - @pantoken/mintlify@0.1.16
  - @pantoken/scaffold@1.3.0
  - @pantoken/drupal@0.1.30
  - @pantoken/hugo@0.1.31
  - @pantoken/jekyll@0.1.31

## 0.1.36

### Patch Changes

- a1c0d58: add exports to the un-prefixed pantoken package.
- Updated dependencies [a1c0d58]
  - @pantoken/hugo@0.1.30
  - @pantoken/jekyll@0.1.30
  - @pantoken/scaffold@1.3.0

## 0.1.35

### Patch Changes

- @pantoken/drupal@0.1.29
  - @pantoken/hugo@0.1.29
  - @pantoken/jekyll@0.1.29
  - @pantoken/pendo@0.4.3

## 0.1.34

### Patch Changes

- Updated dependencies [0bde734]
  - @pantoken/pendo@0.4.2
  - @pantoken/drupal@0.1.28
  - @pantoken/hugo@0.1.28
  - @pantoken/jekyll@0.1.28

## 0.1.33

### Patch Changes

- Updated dependencies [ee4ce97]
  - @pantoken/pendo@0.4.1

## 0.1.32

### Patch Changes

- Updated dependencies [116a780]
  - @pantoken/pendo@0.4.0

## 0.1.31

### Patch Changes

- Updated dependencies [a3c4346]
- Updated dependencies [a3c4346]
  - @pantoken/pendo@0.3.17

## 0.1.30

### Patch Changes

- @pantoken/drupal@0.1.27
  - @pantoken/hugo@0.1.27
  - @pantoken/jekyll@0.1.27
  - @pantoken/pendo@0.3.16

## 0.1.29

### Patch Changes

- db34dec: fix: make `@pantoken/icon-font` an optional peer of `@pantoken/cli`

  `@pantoken/icon-font`'s `ttf2woff2` dependency pulls `node-gyp`'s native-build toolchain
  (`make-fetch-happen` → `cacache` → deprecated `glob@10.5.0`) into every consumer of `@pantoken/cli`
  (and transitively `@pantoken/pantoken` and `create-pantoken-app`), even though only
  `pantoken generate icon-font` needs it. `buildIconFont` is now imported lazily, and
  `@pantoken/icon-font` is an optional peer dependency — install it yourself if you use the
  `icon-font` target.

  Also override `node-gyp` to `^13` in this workspace (drops the `make-fetch-happen`/`cacache`/`glob`
  chain entirely) to keep our own install free of the deprecated `glob@10.5.0` warning. This only
  cleans this monorepo's tree; it doesn't reach consumers who install `@pantoken/icon-font` directly —
  see [ttf2woff2#107](https://github.com/nfroidure/ttf2woff2/issues/107) for the upstream fix.

- Updated dependencies [db34dec]
- Updated dependencies [db34dec]
  - @pantoken/tokens@0.3.2
  - @pantoken/icon-font@0.1.18
  - @pantoken/android@0.1.19
  - @pantoken/compose@0.1.19
  - @pantoken/flutter@0.1.19
  - @pantoken/rust@0.1.17
  - @pantoken/swift@0.1.19
  - @pantoken/swatches@0.1.15
  - @pantoken/vanilla@0.1.13
  - @pantoken/wordpress@0.1.13
  - @pantoken/mintlify@0.1.15
  - @pantoken/pendo@0.3.15
  - @pantoken/drupal@0.1.26
  - @pantoken/hugo@0.1.26
  - @pantoken/jekyll@0.1.26

## 0.1.28

### Patch Changes

- 7d964ee: This is a no-op changeset to satisfy changeset coverage for packages with transitively modified lock files but no code changes.
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
- Updated dependencies [7d964ee]
- Updated dependencies [7d964ee]
- Updated dependencies [63e06cb]
  - @pantoken/pendo@0.3.14
  - @pantoken/tokens@0.3.1
  - @pantoken/model@0.3.2
  - @pantoken/vanilla@0.1.13
  - @pantoken/wordpress@0.1.13
  - @pantoken/drupal@0.1.25
  - @pantoken/hugo@0.1.25
  - @pantoken/jekyll@0.1.25
  - @pantoken/swatches@0.1.14
  - @pantoken/icon-font@0.1.17
  - @pantoken/android@0.1.18
  - @pantoken/compose@0.1.18
  - @pantoken/flutter@0.1.18
  - @pantoken/rust@0.1.16
  - @pantoken/swift@0.1.18
  - @pantoken/mintlify@0.1.14

## 0.1.27

### Patch Changes

- @pantoken/drupal@0.1.24
  - @pantoken/hugo@0.1.24
  - @pantoken/jekyll@0.1.24
  - @pantoken/pendo@0.3.13

## 0.1.26

### Patch Changes

- @pantoken/android@0.1.17
  - @pantoken/compose@0.1.17
  - @pantoken/flutter@0.1.17
  - @pantoken/swift@0.1.17

## 0.1.25

### Patch Changes

- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
- Updated dependencies [8aa88bb]
  - @pantoken/android@0.1.16
  - @pantoken/compose@0.1.16
  - @pantoken/flutter@0.1.16
  - @pantoken/icon-font@0.1.16
  - @pantoken/mintlify@0.1.13
  - @pantoken/model@0.3.1
  - @pantoken/rust@0.1.15
  - @pantoken/swatches@0.1.13
  - @pantoken/swift@0.1.16
  - @pantoken/tokens@0.3.0
  - @pantoken/vanilla@0.1.12
  - @pantoken/wordpress@0.1.12
  - @pantoken/pendo@0.3.12
  - @pantoken/drupal@0.1.23
  - @pantoken/hugo@0.1.23
  - @pantoken/jekyll@0.1.23

## 0.1.24

### Patch Changes

- @pantoken/drupal@0.1.22
- @pantoken/hugo@0.1.22
- @pantoken/jekyll@0.1.22
- @pantoken/pendo@0.3.11

## 0.1.23

### Patch Changes

- @pantoken/drupal@0.1.21
- @pantoken/hugo@0.1.21
- @pantoken/jekyll@0.1.21
- @pantoken/pendo@0.3.10
- @pantoken/swatches@0.1.12
- @pantoken/tokens@0.2.4
- @pantoken/rust@0.1.14
- @pantoken/vanilla@0.1.11
- @pantoken/wordpress@0.1.11
- @pantoken/mintlify@0.1.12
- @pantoken/icon-font@0.1.15
- @pantoken/android@0.1.15
- @pantoken/compose@0.1.15
- @pantoken/flutter@0.1.15
- @pantoken/swift@0.1.15

## 0.1.22

### Patch Changes

- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
- Updated dependencies [e6c0d3b]
  - @pantoken/tokens@0.2.4
  - @pantoken/drupal@0.1.20
  - @pantoken/hugo@0.1.20
  - @pantoken/jekyll@0.1.20
  - @pantoken/pendo@0.3.9
  - @pantoken/swatches@0.1.11
  - @pantoken/icon-font@0.1.14
  - @pantoken/android@0.1.14
  - @pantoken/compose@0.1.14
  - @pantoken/flutter@0.1.14
  - @pantoken/rust@0.1.13
  - @pantoken/swift@0.1.14
  - @pantoken/vanilla@0.1.10
  - @pantoken/wordpress@0.1.10
  - @pantoken/mintlify@0.1.11

## 0.1.21

### Patch Changes

- @pantoken/drupal@0.1.19
- @pantoken/hugo@0.1.19
- @pantoken/jekyll@0.1.19
- @pantoken/pendo@0.3.8
- @pantoken/swatches@0.1.10
- @pantoken/rust@0.1.12
- @pantoken/vanilla@0.1.9
- @pantoken/wordpress@0.1.9
- @pantoken/mintlify@0.1.10
- @pantoken/icon-font@0.1.13
- @pantoken/tokens@0.2.3
- @pantoken/android@0.1.13
- @pantoken/compose@0.1.13
- @pantoken/flutter@0.1.13
- @pantoken/swift@0.1.13

## 0.1.20

### Patch Changes

- @pantoken/swatches@0.1.9
- @pantoken/rust@0.1.11
- @pantoken/vanilla@0.1.8
- @pantoken/wordpress@0.1.8
- @pantoken/mintlify@0.1.9
- @pantoken/pendo@0.3.7
- @pantoken/drupal@0.1.18
- @pantoken/hugo@0.1.18
- @pantoken/jekyll@0.1.18
- @pantoken/icon-font@0.1.12
- @pantoken/tokens@0.2.3
- @pantoken/android@0.1.12
- @pantoken/compose@0.1.12
- @pantoken/flutter@0.1.12
- @pantoken/swift@0.1.12

## 0.1.19

### Patch Changes

- b2566cc: Republish with internal dependencies resolved to real semver instead of the literal `workspace:*`
  protocol string. Every previously published version of this package shipped with that bug (found by
  `scripts/release/audit-workspace-protocol.ts`), because the release pipeline packed with `npm
  pack`/`npm publish`, which doesn't understand pnpm's `workspace:` protocol; it now packs with
  `pnpm pack` first, which resolves it. No functional change beyond the dependency ranges themselves.
- Updated dependencies [b2566cc]
  - @pantoken/android@0.1.11
  - @pantoken/compose@0.1.11
  - @pantoken/drupal@0.1.17
  - @pantoken/flutter@0.1.11
  - @pantoken/hugo@0.1.17
  - @pantoken/icon-font@0.1.11
  - @pantoken/jekyll@0.1.17
  - @pantoken/mintlify@0.1.8
  - @pantoken/pendo@0.3.6
  - @pantoken/rust@0.1.10
  - @pantoken/swatches@0.1.8
  - @pantoken/swift@0.1.11
  - @pantoken/tokens@0.2.3
  - @pantoken/vanilla@0.1.7
  - @pantoken/wordpress@0.1.7

## 0.1.18

### Patch Changes

- @pantoken/drupal@0.1.16
- @pantoken/hugo@0.1.16
- @pantoken/jekyll@0.1.16
- @pantoken/pendo@0.3.5

## 0.1.17

### Patch Changes

- d4ba8fe: Increase timeout headroom for heavy integration tests to reduce timeout flakes in parallel and slower CI runs.
  - @pantoken/drupal@0.1.15
  - @pantoken/hugo@0.1.15
  - @pantoken/jekyll@0.1.15
  - @pantoken/pendo@0.3.4

## 0.1.16

### Patch Changes

- @pantoken/drupal@0.1.14
- @pantoken/hugo@0.1.14
- @pantoken/jekyll@0.1.14
- @pantoken/pendo@0.3.3

## 0.1.15

### Patch Changes

- @pantoken/drupal@0.1.13
- @pantoken/hugo@0.1.13
- @pantoken/jekyll@0.1.13
- @pantoken/pendo@0.3.2

## 0.1.14

### Patch Changes

- @pantoken/drupal@0.1.12
- @pantoken/hugo@0.1.12
- @pantoken/jekyll@0.1.12
- @pantoken/pendo@0.3.1

## 0.1.13

### Patch Changes

- Updated dependencies [658021f]
  - @pantoken/pendo@0.3.0
  - @pantoken/drupal@0.1.11
  - @pantoken/hugo@0.1.11
  - @pantoken/jekyll@0.1.11

## 0.1.12

### Patch Changes

- f97aeb6: Ensure this branch has explicit changeset coverage for every touched package.

  No API changes are introduced for these packages in this commit; this records branch-level package touch coverage per release policy.

- Updated dependencies [f97aeb6]
- Updated dependencies [f97aeb6]
  - @pantoken/icon-font@0.1.10
  - @pantoken/pendo@0.2.0
  - @pantoken/tokens@0.2.2
  - @pantoken/android@0.1.10
  - @pantoken/compose@0.1.10
  - @pantoken/flutter@0.1.10
  - @pantoken/rust@0.1.9
  - @pantoken/swift@0.1.10
  - @pantoken/drupal@0.1.10
  - @pantoken/hugo@0.1.10
  - @pantoken/jekyll@0.1.10

## 0.1.11

### Patch Changes

- Updated dependencies [2f21a66]
  - @pantoken/icon-font@0.1.9
  - @pantoken/pendo@0.1.10

## 0.1.10

### Patch Changes

- @pantoken/drupal@0.1.9
- @pantoken/hugo@0.1.9
- @pantoken/jekyll@0.1.9
- @pantoken/pendo@0.1.9
- @pantoken/icon-font@0.1.8
- @pantoken/tokens@0.2.2
- @pantoken/android@0.1.9
- @pantoken/compose@0.1.9
- @pantoken/flutter@0.1.9
- @pantoken/rust@0.1.8
- @pantoken/swift@0.1.9

## 0.1.9

### Patch Changes

- 8391068: Validate all restricted CLI inputs at parse time. `--theme` is checked against
  the `rebrand | canvas | canvasHighContrast` allowlist; `--class` must be a valid
  identifier; `--format` for the `rust` target must be `egui` or `iced`; unknown
  flags are rejected immediately. Passing an invalid value now throws a descriptive
  error instead of silently falling back to a default. Warns when the output path
  escapes the current working directory.
- Updated dependencies [8391068]
  - @pantoken/model@0.3.0
  - @pantoken/swatches@0.1.7
  - @pantoken/icon-font@0.1.7
  - @pantoken/tokens@0.2.2
  - @pantoken/android@0.1.8
  - @pantoken/compose@0.1.8
  - @pantoken/flutter@0.1.8
  - @pantoken/rust@0.1.7
  - @pantoken/swift@0.1.8
  - @pantoken/vanilla@0.1.6
  - @pantoken/wordpress@0.1.6
  - @pantoken/mintlify@0.1.7
  - @pantoken/pendo@0.1.8
  - @pantoken/drupal@0.1.8
  - @pantoken/hugo@0.1.8
  - @pantoken/jekyll@0.1.8

## 0.1.8

### Patch Changes

- Updated dependencies [0306bf4]
  - @pantoken/mintlify@0.1.6
  - @pantoken/swatches@0.1.6
  - @pantoken/drupal@0.1.7
  - @pantoken/hugo@0.1.7
  - @pantoken/jekyll@0.1.7
  - @pantoken/pendo@0.1.7
  - @pantoken/rust@0.1.6
  - @pantoken/vanilla@0.1.5
  - @pantoken/wordpress@0.1.5
  - @pantoken/icon-font@0.1.6
  - @pantoken/tokens@0.2.1
  - @pantoken/android@0.1.7
  - @pantoken/compose@0.1.7
  - @pantoken/flutter@0.1.7
  - @pantoken/swift@0.1.7

## 0.1.7

### Patch Changes

- Updated dependencies [2e5bb88]
  - @pantoken/drupal@0.1.6
  - @pantoken/icon-font@0.1.5
  - @pantoken/tokens@0.2.1
  - @pantoken/android@0.1.6
  - @pantoken/compose@0.1.6
  - @pantoken/flutter@0.1.6
  - @pantoken/rust@0.1.5
  - @pantoken/swift@0.1.6
  - @pantoken/swatches@0.1.5
  - @pantoken/vanilla@0.1.4
  - @pantoken/wordpress@0.1.4
  - @pantoken/mintlify@0.1.5
  - @pantoken/pendo@0.1.6
  - @pantoken/hugo@0.1.6
  - @pantoken/jekyll@0.1.6

## 0.1.6

### Patch Changes

- 424f57a: Normalize SVG arcs (`unarc`) before outlining stroked glyphs, so paths with packed arc flags no longer break the outline step and the icon font builds correctly end to end.
- Updated dependencies [424f57a]
- Updated dependencies [424f57a]
- Updated dependencies [424f57a]
  - @pantoken/icon-font@0.1.4
  - @pantoken/pendo@0.1.5
  - @pantoken/tokens@0.2.1
  - @pantoken/drupal@0.1.5
  - @pantoken/hugo@0.1.5
  - @pantoken/jekyll@0.1.5
  - @pantoken/android@0.1.5
  - @pantoken/compose@0.1.5
  - @pantoken/flutter@0.1.5
  - @pantoken/rust@0.1.4
  - @pantoken/swift@0.1.5
  - @pantoken/swatches@0.1.4
  - @pantoken/vanilla@0.1.3
  - @pantoken/wordpress@0.1.3
  - @pantoken/mintlify@0.1.4

## 0.1.5

### Patch Changes

- Updated dependencies [e099a51]
  - @pantoken/tokens@0.2.0
  - @pantoken/model@0.2.0
  - @pantoken/swatches@0.1.3
  - @pantoken/icon-font@0.1.3
  - @pantoken/android@0.1.4
  - @pantoken/compose@0.1.4
  - @pantoken/flutter@0.1.4
  - @pantoken/rust@0.1.3
  - @pantoken/swift@0.1.4
  - @pantoken/vanilla@0.1.3
  - @pantoken/wordpress@0.1.3
  - @pantoken/mintlify@0.1.3
  - @pantoken/pendo@0.1.4
  - @pantoken/drupal@0.1.4
  - @pantoken/hugo@0.1.4
  - @pantoken/jekyll@0.1.4

## 0.1.4

### Patch Changes

- 3d2f6db: # Enrich npm package metadata

  Every published package now carries `homepage`, `bugs`, `repository.directory`, `sideEffects`,
  `engines`, and `publishConfig.provenance`. npmjs.com pages link back to the docs site, the issue
  tracker, and the exact monorepo folder; `sideEffects` lets bundlers tree-shake the pure packages
  while preserving the stylesheets in the CSS-shipping ones.

- Updated dependencies [3d2f6db]
  - @pantoken/android@0.1.3
  - @pantoken/compose@0.1.3
  - @pantoken/drupal@0.1.3
  - @pantoken/flutter@0.1.3
  - @pantoken/hugo@0.1.3
  - @pantoken/icon-font@0.1.2
  - @pantoken/jekyll@0.1.3
  - @pantoken/mintlify@0.1.2
  - @pantoken/model@0.1.1
  - @pantoken/pendo@0.1.3
  - @pantoken/rust@0.1.2
  - @pantoken/swatches@0.1.2
  - @pantoken/swift@0.1.3
  - @pantoken/tokens@0.1.1
  - @pantoken/vanilla@0.1.2
  - @pantoken/wordpress@0.1.2

## 0.1.3

### Patch Changes

- @pantoken/swatches@0.1.1
- @pantoken/rust@0.1.1
- @pantoken/vanilla@0.1.1
- @pantoken/wordpress@0.1.1
- @pantoken/mintlify@0.1.1
- @pantoken/pendo@0.1.2
- @pantoken/drupal@0.1.2
- @pantoken/hugo@0.1.2
- @pantoken/jekyll@0.1.2
- @pantoken/icon-font@0.1.1
- @pantoken/tokens@0.1.0
- @pantoken/android@0.1.2
- @pantoken/compose@0.1.2
- @pantoken/flutter@0.1.2
- @pantoken/swift@0.1.2

## 0.1.2

### Changed

- Updated internal workspace dependencies:
  - @pantoken/drupal: 0.1.0 -> 0.1.1
  - @pantoken/hugo: 0.1.0 -> 0.1.1
  - @pantoken/jekyll: 0.1.0 -> 0.1.1
  - @pantoken/pendo: 0.1.0 -> 0.1.1

## 0.1.1

### Changed

- Updated internal workspace dependency versions.

## 0.1.0

### Added

- Initial release of @pantoken/cli.
