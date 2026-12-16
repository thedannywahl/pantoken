# Security policy

## Supported versions

pantoken publishes many small packages from this monorepo, all versioned together. We support the
latest published release of each package. Fixes land on `main` and ship in the next release; we don't
backport to older lines.

## Security requirements and scope

pantoken is a design-token transformation and distribution system. It converts Instructure design tokens and icons into CSS, framework integrations, build-tool plugins, design-tool data, and generated platform source. It is not an authentication, authorization, cryptography, or application-security library.

### What users can expect

- Published downstream packages use a vendored, versioned token model and do not require consumers to retrieve the GitHub-hosted upstream design-token source.
- Generated output is reproducible from the repository source and pinned dependencies.
- Tokens Studio colour modifiers from the pinned upstream source are validated for structure,
  operation, colour space, numeric range, reference integrity, and colour type before publication.
  Malformed modifiers are recorded for review and block replacement of generated artifacts,
  including provenance metadata, until an explicit rewrite is supplied.
- npm releases include provenance linking the package to its source commit and GitHub Actions workflow.
- The project tests token resolution, output generation, reference integrity, package exports, and supported integrations in continuous integration.
- Reported vulnerabilities affecting the latest release will be investigated and, when confirmed, fixed in a subsequent release.

### Security boundaries and limitations

- The contributor Figma capture script sends its environment token only to Figma's fixed API origin,
  refuses redirects, and writes evidence into a newly created, owner-restricted directory. Captures
  can contain private design data; contributors must protect them and follow the file owner's sharing
  policy. The script accepts rendered image URLs only from HTTPS Figma or AWS hosts and doesn't send
  the token to image hosts. Error diagnostics redact the token and URLs, but may contain other Figma
  response details and should be reviewed before sharing. The script isn't a sanitizer or an
  authorization boundary.
  The capture CLI rejects plaintext `FIGMA_TOKEN` entries in dotenvx files, and the documented setup
  encrypts the token. The ignored `.env.keys` file contains the decryption key and must be protected
  separately; other environment variables aren't checked for encryption. Dotenvx can execute command
  substitutions in env files, so contributors must use trusted files; external secret-store
  integrations are disabled for this script.

- Component accessibility audits execute trusted repository examples and locally built browser
  bundles through automatica11y and Chrome/Chromium. They aren't a sandbox for untrusted fixtures
  or a sanitizer. Reports may contain example markup and simulated screen-reader output; don't put
  secrets in examples. Automated accessibility findings aren't a security or WCAG attestation.
  API documentation publishes an explicitly imported, reviewed summary from local reports.
  The importer validates inventories and counts and escapes report-derived Markdown text; it isn't
  an untrusted-report upload service. Snapshots can lag source changes and aren't build attestations.

- Token values, plugin implementations, configuration files, Markdown, HTML, and other caller-provided content must be treated as trusted input unless the relevant package explicitly documents otherwise.
- pantoken emitters transform input into CSS, JavaScript, JSON, markup, or platform source. They are not a general-purpose sanitizer for untrusted input. Passing attacker-controlled values to an emitter or plugin may produce unsafe output, including CSS, markup, or code injection.
- Generated stylesheets, components, and framework integrations do not provide an application security boundary. Applications remain responsible for authentication, authorization, output encoding, Content Security Policy, browser security, and safe handling of user content.
- Application-controlled Pendo guide classes, compact color/glyph suffixes, and layout attributes select stylesheet presentation rules. They do not validate or sanitize Pendo-injected guide HTML, which remains trusted consumer content.
- Browser component configuration, including numeric attributes and CSS custom properties such as ProgressBar's `min`/`value-now`/`value-max`, Alert's `--timeout`, and ProgressCircle's `--animation-delay`, is application-controlled. Web components and interaction helpers that consume numeric configuration validate expected ranges, but input-type hints such as `initInPlaceEdit`'s do not validate committed values. Applications remain responsible for validating those values and deciding which elements may be updated, dismissed, or animated. The Canvas theme editor accepts only positive safe integers for custom preview widths.
- SkeletonLoader's parent loading-region helper accepts application-supplied state events and announcement labels. It writes labels as text, not HTML, and requires initially empty status and error elements outside the busy region in the application's server-rendered markup. It does not sanitize application content or control which results the application renders.
- DrawerLayout's `tray-label` and `content-label` values become `aria-label` attribute strings on
  its shadow regions, not parsed HTML. Applications must supply descriptive, nonempty names.
- FormField's opt-in native-validation helper checks browser constraint validity and associates an
  authored error by ID. It requires the control and a separate, named error with message text inside
  the host, preserves hint references, and doesn't parse messages as HTML. Applications own the
  rules, message content, and server-side validation; client-side validity isn't an authorization
  or input-sanitization boundary.
- Menu navigation is opt-in and accepts a connected native popover and its button in the same root.
  It excludes nested-menu events and blocks ARIA-disabled activation in a menu capture listener.
  Those presentation controls aren't authorization: applications own action effects, checked state,
  and permission checks. Menu IDs and trigger relationships must remain stable.
- TreeBrowser's application-supplied `aria-owns` references must identify groups inside the same
  tree that don't contain the owning row. The behavior rejects missing, external, and non-group
  references and excludes nested-tree events. This scopes DOM updates; it doesn't sanitize markup
  or validate every ARIA relationship.
  Applications must provide unique IDs and reinitialize the manual behavior after replacing markup.
- pantoken plugins execute with the privileges of the Node.js build or application process that loads them. Plugin structure is validated by `validatePlugin` (non-empty name, function hooks, no unrecognised keys) and plugin output is validated at the IR boundary before it enters the token graph. Full execution sandboxing is planned. Only trusted plugins and configuration should be used.
- The CLI validates `--theme`, `--class`, and `--format` inputs against allowlists at parse time; unknown flags are rejected immediately. The CLI warns when the output path escapes the current working directory but still writes to the caller-selected location.
- `@pantoken/plugin-custom-theme-colors` accepts an arbitrary brand color for its `custom` scale (as the Canvas theme editor's Custom swatch does). Only `#rgb`/`#rrggbb` is accepted, and anything else throws a `TypeError`. The generated CSS contains only derived `#rrggbb` values, never the raw input string. Posted `customScale`/`customColor` values in demo and editor frames are dropped unless every entry is a plain hex.
- Repository translation sources are trusted input. Entries marked `verbatim: "required"` bypass external translation adapters and are copied exactly into locale caches; `allow` only permits a model response to match the source.
- Generated documentation binds current machine values into stable translation templates. Missing,
  duplicated, unknown, or malformed slots fail validation; the bindings don't evaluate expressions
  or follow object paths. Source Markdown and URLs remain trusted inputs, not sanitized content.
  Migration preserves fuzzy status and rejects ambiguous mappings rather than approving translations.
  Compatibility table rows are scoped by identifier and reject values moved between columns.
  Historical revisions supplied to the local migration must come from a trusted checkout; the
  structural checks don't establish translation quality or authenticate those revisions.
  Scope-comment masking excludes nested `<` characters so repeated unterminated prefixes don't
  cause quadratic matching; Markdown is still trusted input, not sanitized content.
- The CLI translation HTTP shim can listen only on `127.0.0.1`. It rejects browser `Origin`
  headers and unexpected `Host` headers before invoking a provider. It is an unencrypted local
  development endpoint, not a remote service or an authentication boundary against local processes.
- Scope and docs theme broadcasts use concrete iframe origins. Wildcard delivery is limited to
  explicitly sandboxed `srcdoc` previews without `allow-same-origin`; malformed and other opaque
  frame URLs are skipped. These messages carry public presentation settings, never credentials or
  confidential application state.
- The self-hosted demo runner reads its same-origin embedding document's language and escapes it
  before inserting it into the result iframe's HTML. Cross-origin hosts aren't read. Static example
  previews also escape their caller-supplied language tag.
- `@pantoken/tinymce-save` persists trusted author snapshots in origin-local localStorage. Presets
  may contain HTML, CSS, JavaScript, and host application state; they are schema-validated before
  restoration but are not sanitized. localStorage is not secret or synchronized storage, and other
  scripts on the same origin can read or alter it. Blocked storage and quota failures leave the
  working document unchanged. Import/export actions read and write portable JSON files only through
  a browser-initiated user selection flow; they do not contact the network. Opening a preset
  containing custom JavaScript intentionally executes that code in the host editor's existing
  preview context.
- The Canvas editor's Inline provider snapshots trusted author HTML and CSS in a temporary
  script-disabled iframe. Packaged data-image glyphs are rasterized to bounded PNG canvases; author
  images and CSS resources may still need network access. Portable Inline is light-only, suppresses
  generated and custom preview JavaScript, and strips scripts/event attributes from its snapshot.
  This is not a general sanitizer or a guarantee that Canvas preserves every CSS property or data
  image. Other providers' Include interactions switch suppresses generated Pantoken scripts only;
  custom JavaScript and native browser behavior remain author-controlled.
- The public shadcn registry is an HTTPS distribution channel for package dependencies, CSS
  configuration, and usage metadata. Registry schema validation checks structure, not code quality
  or project suitability. Inspect an item with `shadcn view`, review the resulting diff, and pin
  package versions for durable applications. npm provenance covers installed packages but does not
  sign the mutable JSON served from `pantoken.app`.
- The Pantoken A2UI v1 catalog generates a closed default schema for every exported
  `@pantoken/web-components` element, with explicit component-specific properties where needed. It
  rejects undeclared properties, allowlists icon names and variants, excludes raw HTML, sanitizes
  `MediaUrl` values before assigning image sources, and restricts link URLs to safe schemes and
  same-origin relative references (not protocol-relative URLs or raw backslashes). Lit adapters
  render text as text, assign InPlaceEdit labels as attribute values, and route declared actions through A2UI;
  these controls are not an authorization boundary. The published catalog JSON is mutable and
  unsigned, so clients should review the versioned schema, apply their own media-source and link
  policies, and authorize action effects in the host application.
- Localized catalog page staging validates and writes through the same no-follow file descriptor,
  rejecting symlinks, non-regular files, and existing pages without the generated-page marker.
  This protects the final file path, not ancestor directories or concurrent writes to an open file;
  run docs builds in a trusted checkout.
- Agent coding sessions are checkpointed by Entire and pushed to this repository as git objects
  under `refs/entire/checkpoints/*`. Transcripts are redacted at capture time for known credential
  formats and for email and phone PII, but they are still a record of contributor terminal and
  editor activity. Do not paste live credentials into an agent session; use environment variables
  and short-lived tokens instead. Redaction configuration lives in `.entire/settings.json`.

## Reporting a vulnerability

Please report security issues privately. Don't open a public issue for anything security-sensitive.

- Use GitHub's [private vulnerability reporting](https://github.com/thedannywahl/pantoken/security/advisories/new)
  to open a draft advisory. This is the preferred channel.
- If you can't use GitHub, email <danny@iywahl.com>.

Please include enough detail to reproduce the issue: affected package and version, a description of the
impact, and steps or a proof of concept. We'll acknowledge your report within five business days and
keep you updated as we work on a fix.

## Vulnerability response process

When a vulnerability is reported, the project will:

1. Acknowledge the report within five business days.
2. Privately assess and attempt to reproduce the issue, identify affected packages and versions, and evaluate its severity and impact.
3. Coordinate with the reporter through the private advisory or email channel and request any additional information needed.
4. Develop a fix privately, including regression tests where practical, and check related packages for the same weakness.
5. Release the fix for the latest supported version and document the security-relevant change in the affected package changelog.
6. Publish a GitHub security advisory after the fix is available, including affected versions, impact, remediation, and upgrade instructions.
7. Credit the reporter unless they request anonymity.

If a report is determined not to be a vulnerability, the project will explain that conclusion privately to the reporter. Information about an unresolved vulnerability will remain private until a coordinated disclosure date is agreed upon or a fix is released.

## Supply-chain hardening

This repo already takes several supply-chain precautions, and this policy documents them so reporters
know what's in place:

- **npm provenance.** Every package publishes with `--provenance` through npm OIDC trusted publishing,
  so each release is cryptographically linked to the workflow run and commit that produced it.
- **Install delay.** The pnpm workspace sets `minimumReleaseAge`, and Renovate a matching 5-day
  `minimumReleaseAge`, so newly published dependency versions aren't adopted until they've been public
  for a few days.
- **Pinned actions.** CI workflows pin third-party GitHub Actions to commit SHAs, and Renovate keeps
  those pins current (as digests).
- **Test-gated weekly maintenance.** Monday Renovate proposals include major updates and the
  GitHub-hosted design-token tag. Candidate builds and target integration checks run without
  repository-write credentials in disposable worktrees. A separate publisher verifies immutable
  base/proposal refs, allowed paths, manifest invariants, and protected CI/Changeset checks before
  enabling auto-merge. Existing pnpm `devEngines.packageManager.version` entries may receive
  numeric stable version updates; package-manager names, failure policy, package versions,
  scripts, and exports remain protected. Pinned npm alias updates must match the existing upstream
  package identity and version; numeric stable replacements preserve that identity and do not permit
  alias retargeting. Adapter checks select the underlying npm package identity, not the alias name.
  Entries already present on the immutable base are reported separately and do not grant new
  compatibility evidence; trusted integration classifies them against the base, and publication
  validates proposal membership and rejects overlap with accepted or failed updates without
  installing workspace dependencies. Passing output is published to a proposal-SHA-specific branch,
  separate from Renovate's input branch. Retries reuse it only when its tree and base parent
  exactly match the validated handoff. Failed candidates remain in a separate, non-merging draft with individual
  issues. Tests, not release-feed data, establish compatibility claims.
  Angular compiler/runtime updates validate atomically with explicit compiler companions. Jekyll
  checks install an exact numeric gem version in a pinned Ruby image under the host UID/GID and a
  disposable gem home; no candidate version is interpolated into a shell command. Images and gem
  registries remain trusted build inputs. Unsupported TypeScript compiler majors remain excluded
  while the installed TypeDoc release's peer contract and import checks reject them.
  Component follow-ups require generated Canvas and Rebrand family inventories and report added or
  removed families against the built base. This comparison flags review work; it doesn't establish
  component ownership or visual parity.
- **Resumable maintenance evidence.** Validation groups carry the immutable base and proposal SHAs,
  trusted validator identity, coupled-group identity, and run attempt. Integration rejects missing,
  stale, duplicate, malformed, symlinked, or oversized result files and requires the newest attempt
  to be terminal. Discovery accepts the download action's flat single-artifact or one-level
  multi-artifact layout; both retain the same file and evidence checks. Candidate artifacts supply outcomes, never source files. Integration rebuilds
  accepted candidates and runs the full release gates before the existing trusted publisher runs.
  Command timings and failure diagnostics persist outside disposable worktrees; subprocesses do
  not inherit the diagnostic output path. Transport, resource, and subprocess-timeout failures abort
  validation rather than becoming incompatibility evidence. Cross-run reuse is not enabled.
  Release-age holds are reported as deferred verification; feed and adapter outages are reported as
  infrastructure failures. Neither label grants compatibility or bypasses the release-age policy.
  Final integration formats maintenance metadata and refreshes accessibility evidence before the
  release gates. Only the exact proposal, verified-target, and accessibility JSON paths are allowed;
  the publisher checks metadata against accepted updates and publishes the validated bytes.
- **Maintenance file and request integrity.** Output hashing and changed-file collection inspect
  and read the same no-follow file descriptor, rejecting symlinks and non-regular files. Integration
  applies the same descriptor-based inspection and reading to candidate outcome artifacts and closes
  descriptors even when size validation or JSON parsing fails. This is
  not filesystem isolation against ancestor-directory changes or in-place writes. The publisher
  resolves artifact paths against immutable GitHub trees and requests content by validated blob
  SHA, never by interpolating artifact paths into URLs. Truncated trees, symlink entries, and HTTP
  redirects fail publication.
- **Bounded support lifetimes.** Verified downstream targets retain the latest two released stable
  majors; incompatible older majors can retire early, but infrastructure failures cannot withdraw
  support. Removed upstream tokens freeze their prior theme-specific values and expire after two
  upstream minors or the next major, whichever comes first. Existing earlier deadlines remain.
  Automated tests do not establish visual equivalence or guarantee dependency safety. Unrecognized
  failures remain excluded for investigation rather than being treated as compatible.
- **Component follow-up evidence.** Component review automation statically parses the installed,
  version-matched ES export entry, or a fixed HTTPS entry when it isn't installed; it does not execute
  upstream JavaScript. Its installed icons wildcard traversal is package-contained and bounded.
  Empty source directories aren't treated as components, and nonempty directories without an
  `index.ts` record fail inventory collection. Missing or ambiguous export evidence remains unknown.
  Variants, component-token value,
  resolved-value, syntax, inheritance, and theme-scope changes, and proposed
  custom-to-canonical promotions produce human-reviewed issues/scaffold drafts, never automatic
  component implementations. Promotion patches are published as text and are not applied by the
  write-enabled publication job.
- **Automation merge policy.** The `renovate-policy` required commit status verifies same-repository
  bot identities and reserved branches, blocks failed-maintenance branches, and requires a separate
  human maintainer's current-commit approval for component follow-ups. Its workflow reads trusted
  policy code from the fixed `refs/heads/main` ref. Workflow permissions are read-only; only the
  policy job has commit-status write permission, never release
  credentials or content-write permission. Ruleset activation must follow deployment of the status
  workflow so existing PRs do not wait indefinitely for an unavailable check.
- **Vendored social-card fonts.** Noto script fonts and each family's upstream SIL OFL license are
  tracked in the repository with their pinned `google/fonts` revision and SHA-256 digests.
  The renderer verifies signatures and digests before use and never downloads fonts or writes a
  font cache. Missing or invalid faces produce a warning and Latin-text fallback; unexpected
  filesystem errors fail the build. Upstream font and license updates still require review.
- **Example metadata parsing.** TinyMCE insertion and accessibility audit tooling share a
  forward-only scanner for leading example flags. Long or malformed flag sequences do not trigger
  regex backtracking; each consumer retains its own fence and markup handling. This is not HTML
  sanitization: authored component examples remain trusted content.
- **Editor language assets.** TinyMCE community packs are installed through the lockfile-backed
  `tinymce-i18n` dependency and bundled with the scaffold's editor. Locale changes don't load
  executable translations from a third-party CDN; the packs follow TinyMCE's licensing terms.
- **Automated scanning.** CodeQL and OpenSSF Scorecard run in CI, and GitHub security advisories are
  enabled. Snyk scans both dependencies (`snyk test`) and source code for vulnerabilities
  (`snyk code`, SAST); because Snyk has no GitHub App here, the SAST scan gates locally at push time
  rather than in CI.
  Reviewed loopback-HTTP and opaque-preview messaging findings remain visible as advisories. Each
  acceptance matches the Snyk rule, repository path, and exact reported source call; other call
  sites and changed calls are not accepted automatically.

### Verifying releases

Pantoken protects its releases with GitHub immutable-release attestations and npm/Sigstore provenance attestations.

#### GitHub releases

GitHub releases are immutable. After publication, their tags cannot be moved and their attached assets cannot be modified or deleted. GitHub automatically generates a cryptographically verifiable release attestation containing the release tag, source commit, and attached assets.

Each release includes two attached assets: the package tarball (`.tgz`) and a JSON-serialized Sigstore bundle (`*.sigstore.json`) generated by `actions/attest-build-provenance`. The bundle is a signed statement linking the tarball to the exact source commit and GitHub Actions workflow that produced it.

Install the GitHub CLI and verify a release with:

```sh
gh release verify RELEASE-TAG --repo thedannywahl/pantoken
```

Verify an attached artifact (tarball or provenance bundle):

```sh
gh release verify-asset RELEASE-TAG ARTIFACT-PATH \
  --repo thedannywahl/pantoken
```

GitHub uses keyless release attestations, so Pantoken does not maintain a long-lived private signing key on GitHub or another distribution site. The GitHub CLI obtains and validates the required public verification material automatically.

#### npm packages

Pantoken’s public npm packages are published from GitHub Actions using npm trusted publishing and the `--provenance` option. npm creates signed Sigstore provenance and publish attestations associating each package with its source commit and release workflow.

To verify an installed Pantoken package and its provenance using a current npm CLI:

```sh
npm install @pantoken/core
npm audit signatures
```

Replace `@pantoken/core` with the Pantoken package being verified. The command fails if a registry signature or provenance attestation is missing or invalid.

Users can also inspect the provenance indicator for a package version on npmjs.com to view its source commit, build workflow, signing certificate, and public transparency-log entry.

Sigstore provenance uses short-lived signing certificates rather than a long-lived Pantoken private key. npm retrieves the necessary certificate and transparency-log material automatically. The npm registry’s public signature keys are available at:

<https://registry.npmjs.org/-/npm/v1/keys>

Additional verification documentation:

- <https://docs.github.com/en/code-security/how-tos/secure-your-supply-chain/secure-your-dependencies/verify-release-integrity>
- <https://docs.npmjs.com/viewing-package-provenance/>

## Disclosure

We follow coordinated disclosure. Once a fix ships, we'll publish an advisory crediting the reporter
unless you'd rather stay anonymous.
