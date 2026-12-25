# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.14.1] - 2026-12-25

### Fixed

- **`FormField` now automatically links its error message and label to the child control.** Previously, callers had to manually set `aria-describedby` on the child input to point at `{inputId}-error`, and `htmlFor` only worked when `inputId` was provided. Both are now wired automatically.

  - **Id resolution:** `FormField` resolves the field id as `inputId` (if given) → the single child element's own `id` prop (if any) → a stable `React.useId()`-generated id. The resolved id is used for `FormLabel htmlFor` and for the error element's `id` (`{resolvedId}-error`), so label association works even when `inputId` is omitted.
  - **Child enhancement:** when `children` is exactly one valid React element, `FormField` clones it and injects: the resolved `id` (when the child has none and either no `inputId` is provided, the child is a native form control, or the child accepts no JSX children of its own); `aria-describedby` pointing at the error element (merged with any existing value, space-separated, no duplicates) when `error` is set; and `aria-invalid={true}` when `error` is set (skipped if the child already declares `aria-invalid`). **React component children must forward `id` and aria props via `{...props}` spread** to their inner control. Component wrappers that own their own subtree (e.g. `<InputGroup><input id="email"/></InputGroup>`) are not given an injected id when `inputId` is set — the inner control already carries the correct id. Native wrapper elements (`<div>`, etc.) and React Fragments are always skipped.
  - **Multiple children** are left untouched; `inputId` continues to work as before in those cases.
  - **Existing manual wiring is preserved and merged:** if a child already carries `aria-describedby`, the error id is appended without duplication. Callers that were already passing `aria-describedby` by hand do not need to change.

### Changed

- **Runtime dependency floors raised:** `@radix-ui/react-accordion` `^1.2.20` → `^1.3.6`, `@radix-ui/react-alert-dialog` `^1.1.23` → `^1.2.6`, `@radix-ui/react-avatar` `^1.2.6` → `^1.3.5`, `@radix-ui/react-checkbox` `^1.3.11` → `^1.4.6`, `@radix-ui/react-dropdown-menu` `^2.1.24` → `^2.3.1`, `@radix-ui/react-label` `^2.1.15` → `^2.1.21`, `@radix-ui/react-popover` `^1.1.23` → `^1.4.1`, `@radix-ui/react-radio-group` `^1.4.7` → `^1.5.6`, `@radix-ui/react-select` `^2.3.7` → `^2.5.1`, `@radix-ui/react-separator` `^1.1.15` → `^1.2.4`, `@radix-ui/react-slot` `^1.3.3` → `^1.5.4`, `@radix-ui/react-tabs` `^1.1.21` → `^1.2.6`, `@radix-ui/react-tooltip` `^1.2.16` → `^1.5.1`, `lucide-react` `^1.50.0` → `^1.94.0` and `tailwind-merge` `^3.7.0` → `^3.7.3` (Dependabot and weekly maintenance). All are already externalized, so `dist/index.js` does not inline them; consumers resolve them transitively. A consumer pinning `lucide-react` below `^1.94.0` gets a nested copy until it bumps its own range.

## [0.14.0] - 2026-10-07

### Added

- **`DataTableView` — a behaviour layer over the `DataTable` styling primitives, backed by `@tanstack/react-table` (v8).** Interactive tables get client-side sorting (controlled or uncontrolled), optional global filtering, column definitions, an empty state and row-click handling without reimplementing `useState`/`useMemo` sort logic per page. It composes the existing `DataTable`/`TableHeader`/`TableRow`/`TableHead`/`TableCell` markup — same DOM, same Tailwind classes, same visual-regression baselines — so it is purely additive: the primitives are untouched and remain the right tool for render-only tables.

  Sortable headers render as `<button>`s inside their `<th>`, which carries `aria-sort` (`ascending`/`descending`/`none`); non-sortable columns stay plain text with no `aria-sort`. Covered by unit tests (sort semantics, controlled state, aria-sort, empty state, row click) and an axe a11y test, plus `UI/DataTableView` stories (including an interaction `play` that toggles sort).

  New exports: `DataTableView`, `DataTableViewProps`, and the TanStack helpers/types consumers need to build columns without importing `@tanstack/react-table` directly — `createColumnHelper`, `flexRender`, and the types `ColumnDef`, `SortingState`, `OnChangeFn`, `Row`, `TanStackTable`. `@tanstack/react-table` is a new runtime dependency, externalized from the bundle (consumers receive it transitively) — `dist/index.js` inlines none of its internals.

  Adopted the mature **v8** line deliberately: v9 (2026) is a ground-up rewrite (TanStack Store atom reactivity, feature-composition API, a `useLegacyTable` compat shim), which is more churn than a first low-blast-radius adoption warrants. See `core-platform-brain#514`.

### Changed

- **Runtime dependency floors raised:** `lucide-react` `^1.28.0` → `^1.50.0` and `tailwind-merge` `^3.6.0` → `^3.7.0` (Dependabot). Both are already externalized, so `dist/index.js` is unaffected; consumers resolve them transitively. A consumer pinning `lucide-react` below `^1.50.0` gets a nested copy until it bumps its own range.
- **The built artifact and export surface are now gated on every PR** (`npm run verify:dist`, plus an `src/index.test.ts` export-surface snapshot), and visual regression is a real gate with 33/33 component coverage. CI-only; no change to the published package.

## [0.13.0] - 2026-08-05

### Fixed

- **CONSUMER-AFFECTING — `DropdownMenu` is no longer modal, and the accessibility rule that would have caught it is no longer suppressed.** `DropdownMenu` now defaults to `modal={false}`; pass `modal` explicitly for the rare menu that genuinely wants dialog semantics.

  Radix's `modal` default (`true`) runs `hideOthers()`, which marks everything outside the portal `aria-hidden` — including the trigger, which Radix deliberately leaves focusable so Escape can restore focus to it. A focusable element inside an `aria-hidden` subtree is **WCAG 4.1.2**, and axe reports it as `aria-hidden-focus`. This package suppressed that rule in its stories on the stated grounds that it was "a known false positive for Radix's modal menu, which manages focus correctly". That was wrong twice over: the trigger really is focusable inside an aria-hidden subtree, and the menu was only modal because nothing told it otherwise.

  W3C APG's Menu and Menubar pattern requires <kbd>Tab</kbd> to move focus **out** of the menu and close it — the opposite of a focus trap — and never mentions `aria-hidden` or focus containment. Those belong to the Dialog pattern. So `modal={true}` on a menu button is the deviation, and `modal={false}` is conformance. Ratified estate-wide in `core-platform-brain#400`; this package was the last holdout (`#436`).

  **Behavioural change consumers will notice:** the page can scroll under an open menu, and outside pointer events are no longer blocked. APG requires neither, and the menu still dismisses on outside interaction. That is why this is a minor rather than a patch — `^0.12.0` would have absorbed it silently.

  `Popover` was checked and needed nothing: its Radix default is already `modal = false`, confirmed from the built runtime rather than the type signature (which declares `modal?: boolean` for both and proves nothing either way).

  The `aria-hidden-focus` park is deleted, so the dropdown stories are now the regression guard for the prop. Negative-controlled: restoring `modal = true` reproduces the violations; the fix gives 684 passing across 136 files.

  **Bundle cost: none.** `dist/styles/index.css` stays at 60,712 B and `dist/index.js` is unchanged in kind — this is a component default, not a style. Measured rather than assumed, because writing the 0.12.0 changelog leaked 876 B of real utilities into the published CSS (Tailwind v4 scans prose as raw text); `@source not "../../CHANGELOG.md"` has covered that since, and this build confirms it still holds.

## [0.12.0] - 2026-08-03

### Fixed

- **CONSUMER-AFFECTING — the overlay entry animations have never worked, and now do.** `dialog`, `alert-dialog`, `dropdown-menu`, `popover` and `tooltip` all carry `animate-in` / `fade-in-0` / `zoom-in-95` / `slide-in-from-*` (and matching `animate-out` exits) — 8 uses across the 5 components. **This package installed neither `tailwindcss-animate` nor `tw-animate-css`**, so none of those utilities compiled: a build of the pre-change tree contains **zero** occurrences of `animate-in`, `fade-in-0`, `zoom-in-95` or `slide-in-from` in `dist/styles/index.css`. Every consumer has been receiving overlays whose animation classes are inert names.

  Found while porting the Storybook motion freeze (below). Identifying which animation mechanism each repo actually uses is not a question anyone had needed to ask before; here the answer turned out to be "none".

  The fix is `tw-animate-css@^1.4.0`, chosen on evidence rather than convention. `tailwindcss-animate` is a v3-era JS plugin (`matchUtilities` + `theme.extend`) and this package is Tailwind v4 with no JS config; `tw-animate-css` covers **every** class in use, including the awkward `slide-in-from-left-1/2` (ratio) and `slide-out-to-top-[48%]` (arbitrary) forms the dialogs use for centering. It also matches the version `sidekick-web` already depends on.

  It is imported **before** `./theme.css`, deliberately: `tw-animate-css` ships its own `--animate-accordion-*` in `@theme inline`, and this repo defines those against its own keyframes. Later wins, so the local tokens stay authoritative.

  **Bundle cost, stated plainly:** `dist/styles/index.css` 56,241 → 60,712 B (**+4,471 B, +7.9%**; gzip 10,232 → 10,885 B, **+653 B / +6.4%**). `dist/index.js` is byte-identical.

  **What consumers will see.** Overlays that have always appeared instantly will now fade, zoom and slide in. The **settled** appearance is unchanged — the Playwright visual-regression snapshots passed with no diffs — so this affects the transition into each state, not the state itself. Released as **minor, not patch**, on purpose: `^0.11.0` does not admit `0.12.0`, so each app adopts this via an explicit bump rather than absorbing a visual change on the next lockfile refresh.

- **`CHANGELOG.md` was being compiled into the published stylesheet, and no longer is.** Tailwind v4 scans source as raw _text_, so a changelog naming a utility is indistinguishable from a component using one. Writing the entry above — which has to spell `animate-in`, `zoom-in-95` and friends to explain what was dead — put **876 bytes** of real utilities into `dist/styles/index.css`. Now excluded via `@source not`, rather than by a standing rule that changelog prose may never name a class, which is unenforceable and would make honest entries worse.

  Six rules leave the bundle, all of them provably dead: bare `.animate-out`, `.transition`, `.paused`, `.slide-in-from-left-1/2` and `.slide-out-to-top-[48%]` — the library only ever uses these behind `data-[state=…]` variants, which compile to different selectors and are unaffected — plus **`.text-[var(--color-…-text)]`**, a rule whose custom property contains a literal ellipsis, generated from an em-dashed _sentence_ in the 0.11.0 entry and shipped to consumers as real CSS.

  **The exclusion then exposed a genuine dependency resting on nothing.** Removing the changelog from the scan initially dropped **13.5 KB** — the entire `@tailwindcss/typography` block — because the single word "prose", appearing **once** in an old entry, was the only `prose` candidate in the whole scanned tree. No `.tsx` in this library uses it; yet `src/styles/index.css`'s own `.prose h1…h6` overrides are deliberate and meaningless without the plugin's base rules beneath them. So `./styles` consumers rendering markdown have had a working `.prose` for several releases on the strength of a word in a changelog. It is now safelisted with `@source inline("prose")` — **not a new cost, it preserves exactly what 0.11.0 shipped**, but the dependency is declared instead of accidental.

  Net effect on the bundle after both: 62 bytes **smaller** than 0.11.0's equivalent output, with nothing added and nothing real removed.

### Changed

- **Storybook a11y gate: entry animations are frozen under the test runner.** axe reads _computed_ style, so a component sampled mid-fade is not the component that ships and its contrast is a different number every run. Storybook 10 is not neutral here — before the axe pass it applies `animation-play-state: paused !important`, which holds each element at whatever frame it happened to reach, making a **wrong** frame stable for one audit without making it the **same** frame twice.

  A `withFrozenMotion` decorator now collapses animations and transitions to 1ms with a negative delay, under the test runner only (interactive Storybook keeps its motion). `1ms` rather than `animation: none`, because `none` can strand an element at its pre-animation base state — for an entry animation, the invisible one.

  Measured with the freeze removed: **`opacity: 0` on all four gate instances**, not a partial value. At `opacity: 0` there is no colour for axe to measure, which is why this presented as flake rather than as a consistently wrong number.

  No consumer-visible output change for this half — `dist` verified byte-identical. Two `@source not` lines were needed to keep it that way: Tailwind v4 scans source as raw text, and the decorator's CSS string was otherwise emitting a real `.transition` rule plus a comment-named utility into the published bundle (527 B). They are scoped to the two exact **files**; excluding the `.storybook/` **directory** silently dropped three tokens whose only reference was an MDX doc.

## [0.11.0] - 2026-07-29

### Added

- **CONSUMER-AFFECTING — `--color-accent-text`, the one missing ink in the set.** The theme has shipped `-text` ink siblings for primary, info, success, warning and danger; accent was the single hole, and a real consumer had already fallen into it. `sidekick-web`'s `BatchSecurityKeysCard` renders three key pills in the same recipe — an ink token on that colour's own 10% tint. Two of them name a token (`--color-primary-text` on `--color-primary/10`, `--color-info-text` on `--color-info/10`). The third had nothing to name, so it fell back to the accent **fill** and measured **4.48:1** on its own light tint — under the 4.5:1 body-text bar, and under it by a rounding width rather than obviously. With no ink token to reach for, that call site had to hard-code the cyan ramp through the app's own `light:` variant instead of the estate pattern (sidekick-labs/product-brain#300).

  This is the failure mode the ink siblings exist for: **a fill is tuned to carry its `-foreground` ink _on_ it; read as text against the page it is a completely different pair.** `--color-accent-light` (#0e7490) carries white at 5.36:1 as a fill — and lands at 4.67:1 on white, 4.49:1 on its own tint over `--color-surface`, 4.30:1 over `--color-muted` as text. The fix is a sibling, never a retune of the fill; retuning would break the fill's own `-foreground` pairing to rescue a role it was never tuned for.

  | theme | value     | on background    | on surface       | on surface-hover | on the accent 10% tint over those three |
  | ----- | --------- | ---------------- | ---------------- | ---------------- | --------------------------------------- |
  | dark  | `#06b6d4` | 8.65:1 (#000000) | 8.15:1 (#0a0a0a) | 7.52:1 (#151515) | 7.87:1 / 7.28:1 / **6.53:1**            |
  | light | `#155e75` | 7.27:1 (#ffffff) | 6.96:1 (#fafafa) | 6.67:1 (#f5f5f5) | 6.33:1 / 6.09:1 / **5.83:1**            |

  **Dark is a deliberate no-op** — the accent fill is repeated verbatim. It is one of the fills tuned to carry _black_ text (`--color-accent-foreground: #000000`), which makes it bright enough to double as ink on a near-black canvas; success and warning repeat their fills for exactly the same reason, while info and danger (white-foreground, hence dark) do not. **Light takes it one Tailwind step darker** (cyan-700 → cyan-800), the same recipe the info/success/warning light inks already use, so the margin is real rather than marginal. Minor, not patch: a new public token in a published theme is observable consumer output.

  This repo's own rule is _"if a token has no consumer yet, don't add it"_ (CLAUDE.md, theme/token sweep). This is a **documented exception, not an oversight**: the consumer already exists and is presently working around the absence, and the paired `sidekick-web` change collapses that workaround onto the token.

### Fixed

- **The new token would have shipped base-less in `dist/styles/index.css`, and does not.** Tailwind v4 tree-shakes `@theme` variables nothing in this library references, while the plain `[data-theme='light']` block below is never pruned — so a consumer-only token compiles into the bundle as a light override with **no dark base**, resolving to nothing and computing `rgb(0, 0, 0)`. That is precisely the shape of the dead `-hover` token 0.10.0 removed, and the first build of this change reproduced it exactly. Every other ink token survives only _incidentally_, because some component here happens to write `text-[var(--color-…-text)]` and Tailwind counts the literal string as a reference.

  `src/styles/index.css` now safelists the reading utility (`@source inline("text-accent-text")`), which makes that survival explicit rather than incidental and additionally hands `./styles` consumers the same `text-*` utility the other ink tokens already get for free. Verified in **built output, not source**: `dist/styles/index.css` carries both `--color-accent-text:#06b6d4` and the `[data-theme='light']` override, and a sweep of every `--color-*` name in the bundle finds **zero** tokens left with a light value and no base. `./theme` is unaffected either way — `dist/styles/theme.css` is a verbatim copy of the source and always carried both halves.

## [0.10.1] - 2026-07-29

### Fixed

- **`JsonEditor`'s schema-hints panel referenced a colour token that nothing has ever defined**, so it rendered with no background at all. Because `dist/index.js` shipped that reference, the dangling name leaked into _both_ consuming apps' built CSS — neither ui's own theme nor either app defined it, and an empirical sweep of the built stylesheets found it was the only unresolved `--color-*` left in all three repos.

  An unset custom property computes to nothing rather than erroring, so the panel simply inherited whatever was behind it — in practice `--color-background`, the exact colour of the `<textarea>` directly above it. The panel was therefore indistinguishable from the field it annotates, delineated only by its border. Quiet, but not what the markup asked for.

  Mapped onto **`--color-surface`** rather than minting the missing token. `--color-surface` is already the system's name for that role — one step up from `--color-background` — and this is the same nested-panel recipe (`bg-[var(--color-surface)] border border-[var(--color-border)]`) used elsewhere in the library. Adding a second name for an existing role would have reintroduced precisely the token duplication that 0.10.0's `./theme` export removed. `--color-muted` (#262626) was considered and rejected: the `-text` tokens rendered inside the panel are tuned against the #0a0a0a / #151515 surfaces, not #262626.

  Measured in the browser, both themes: the panel goes from transparent to `#0a0a0a` (dark) / `#fafafa` (light). Text inside now sits at 7.16–16.37:1 in dark and 5.59–6.41:1 in light — comfortably over the 4.5:1 body-text bar on the actual panel background rather than on white.

  **Consumers pick this up on a version bump.** Both apps also carried their own copies of the same dangling reference; those are fixed in the apps directly.

## [0.10.0] - 2026-07-29

### Added

- **CONSUMER-AFFECTING — a `./theme` export: the raw design tokens, importable without the compiled bundle.** Until now the package exported only `"."` and `"./styles"`, and `./styles` is `dist/styles/index.css` — **56,233 bytes of fully-compiled Tailwind v4 output** (44 `@property` rules, a 10.9 KB `@layer base` preflight, 35.3 KB of `@layer utilities`). That artifact is right for a consumer with no Tailwind of its own, but for one that compiles its own it stacks a second Tailwind and a duplicate preflight on top. There was no third option, because `files: ["dist"]` meant the raw `src/styles/theme.css` was never published at all — so the only way to get these tokens into an app that already runs Tailwind was to **copy** them by hand. Both consuming apps did exactly that, and the copies then had to be re-synced manually (every "Re-synced VERBATIM from @sidekick-labs/ui 0.9.0" comment in their `application.css` is one of those hand-copies).

  A consumer with its own Tailwind can now do:

  ```css
  @import 'tailwindcss';
  @import '@sidekick-labs/ui/theme';
  ```

  and get the `@theme` block plus the `[data-theme='light']` overrides only — one Tailwind, one preflight, tokens shared **by reference** instead of by copy-paste.

  Measured against sidekick-web's real entry, compiled unminified with `@tailwindcss/cli@4` and scanning the app's actual `app/frontend` tree:

  | variant                                                | raw                  | gzip                  |
  | ------------------------------------------------------ | -------------------- | --------------------- |
  | current (tokens hand-copied into the app)              | 118,928              | 16,897                |
  | `@import '@sidekick-labs/ui/styles'` (compiled bundle) | 183,677 (**+54.4%**) | 26,937 (**+10.0 KB**) |
  | `@import '@sidekick-labs/ui/theme'` (raw tokens)       | 119,038 (**+110 B**) | 16,876 (**−21 B**)    |

  So the theme import is **size-neutral** — it replaces a hand-maintained copy of the same tokens with a shared one — while importing the compiled stylesheet would cost half again as much CSS. (The `/styles` row also shows _why_ it is not a workaround: it emits every token **twice**, once from ui and once from the app, with the app's stale copy winning the cascade. It duplicates the bundle without fixing the drift.)

  `dist/styles/theme.css` is produced by `scripts/copy-theme.mjs`, a plain post-build **copy** — deliberately NOT routed through the Tailwind pipeline, so it stays an uncompiled `@theme` block that consumers' own Tailwind can compose and tree-shake. The script asserts the output is byte-identical to source, carries both `@theme` and `[data-theme='light']`, and shows no sign of compilation; `publish.yml` re-checks all of that against the built artifact and asserts the file is actually in the packed tarball. Minor, not patch: this is new public export surface.

### Fixed

- **`--color-warning-hover` removed — it shipped a light override with no dark base.** Found by inspecting built output rather than source. Tailwind v4 tree-shakes `@theme` variables nothing references, but the plain `[data-theme='light']` selector below is not pruned — so this token compiled to a light-theme value and **no dark default**, resolving to nothing and computing `rgb(0, 0, 0)` in dark. An empirical sweep of a consumer's built CSS found 37 tokens declared in the light block and **exactly one** without a base: this one, so it is a genuine one-off rather than a systemic hole.

  It was dormant only because **nothing referenced it** — no `var(--color-warning-hover)` and no `bg-warning-hover`-style utility, in this library or in either consuming app (every other `-hover` token _is_ used, e.g. Button's accent hover). **Removed rather than given a base value**, per this repo's own rule: _"if a token has no consumer yet, don't add it"_ (CLAUDE.md, theme/token sweep). `--color-warning-hover-light` and the light mapping go with it. Re-add both halves when a real hover state needs it.

### Security

- **4 HIGH `brace-expansion` DoS advisories resolved without the breaking major ([GHSA-mh99-v99m-4gvg](https://github.com/advisories/GHSA-mh99-v99m-4gvg)).** `npm audit` proposed `vite-plugin-dts@5` (`isSemVerMajor: true`) — the exact bump that made API Extractor emit an empty `export {}` stub and left v0.7.0 tagged but never published (#122). Instead the fix lands at the leaf, via a scoped `overrides` entry pinning `@vue/language-core`'s `minimatch` to `^10.2.5`, which drops the last vulnerable copy (`brace-expansion@2.1.2`) in favour of the already-hoisted `5.0.8`. Dev-only dependency chain (`brace-expansion` → `minimatch` → `@vue/language-core` → `vite-plugin-dts`); no runtime, bundle, or consumer impact. `npm audit`: 4 high → **0**.

## [0.9.0] - 2026-07-28

### Added

- **CONSUMER-AFFECTING — `--color-primary-text`, the brand lime as _ink_ (#167).** A sibling to the `--color-primary` fill, for text, icons, and the borders that carry a component's state or affordance. Dark theme sets it to `#b7ff31`, identical to the fill, so **the dark theme is byte-for-byte unchanged**. Light theme sets it to `#497000` — the same hue (81°) as the brand lime, darkened until it clears WCAG AA as body text (5.83:1 on `#ffffff`, 5.35:1 on the darkest light surface `#f5f5f5`, 5.69:1 on Callout note's `#f8ffea` tint). The lime **fill** is deliberately untouched: `#b7ff31` is correct as a background (black on it is 10.63:1) and was standardized in 0.8.0 (#155); it simply cannot be a foreground on white, where it measures 1.2:1. Consumers rendering lime text or icons via `var(--color-primary)` should move those uses to `var(--color-primary-text)`; fills, tints, and decorative borders stay on `var(--color-primary)`.

### Fixed

- **CONSUMER-AFFECTING — the light theme now passes the a11y gate: 62 `color-contrast` violation nodes across 24 stories fixed** (sidekick-labs/product-brain#297, #167). `.storybook/preview.tsx` pinned `initialGlobals.theme = 'dark'`, so the light palette had never been audited. Five token-level root causes, all fixed in `theme.css` rather than per story:
  - **34 nodes** — `#b7ff31` as foreground on `#ffffff` / `#f8ffea`, at **1.17–1.20:1**. Fixed by the new `--color-primary-text` ink (see Added), applied in `Button` (`outline`, `link` hover), `Tabs` (active), `Callout` (note title + icon), `List`, `JsonEditor`, `.prose a`, and every `--color-primary` focus ring.
  - **8 nodes** — white on `--color-accent-light` `#0891b2` at 3.68:1 → **`#0e7490`** (5.36:1); `--color-accent-hover-light` `#0e7490` → `#155e75`.
  - **8 nodes** — white on `--color-success-light` `#16a34a` at 3.29:1 → **`#15803d`** (5.02:1); `--color-success-hover-light` `#15803d` → `#166534`.
  - **4 nodes** — white on `--color-warning-light` `#d97706` at 3.18:1 → **`#b45309`** (5.02:1); `--color-warning-hover-light` `#b45309` → `#92400e`.
  - **8 nodes** — the light semantic inks failing by a rounding width on Callout's `bg-[var(--color-*)]/10` tint (4.48–4.49:1 there, though fine on plain white): `--color-info-text-light` `#2563eb` → **`#1d4ed8`**, `--color-success-text-light` `#15803d` → **`#166534`**, `--color-warning-text-light` `#b45309` → **`#92400e`**. `--color-danger-text-light` already cleared at 5.54:1 and is unchanged.

  The **4.5:1** body-text bar was applied to all of these — the affected labels are 12–16px at normal weight, so none qualify for the 3:1 large-text allowance. The 3:1 non-text bar governs only the focus rings and state borders, which the inks clear with room to spare.

  Apps overriding any of these tokens locally, or hard-coding the old hexes, should re-check their own values. Every dark-theme value is unchanged.

### Changed (dev)

- **The a11y gate now audits both themes as well as both widths (#167).** `vitest.config.ts` declares four browser instances — the full 2×2 of {phone 414, desktop 1280} × {dark, light} — with the theme pinned through the same per-instance `provide` channel as the viewport. The reported test count is now **4× the story count**. `testTimeout` raised 120s → 180s to absorb the extra queueing; `maxWorkers` re-measured at four instances and held at 3 (3 workers 20s/20s, 4 workers 20s/32s, 6 workers 21s/25s, uncapped 25s/19s — 3 has the tightest spread, and spread is what becomes CI flake).
- `src/test/viewport-matrix.stories.tsx` → **`src/test/audit-matrix.stories.tsx`**, with a second tripwire story asserting the theme axis. Both now derive their expectation from the Vitest instance name, because a dead theme axis fails _silently_ into a legitimate value (`dark`) — unlike the width axis, which fails into a tell-tale 1200 (#167).

## [0.8.0] - 2026-07-28

### Fixed

- **`PopoverContent` now has an accessible name (`aria-dialog-name`).** Radix renders `PopoverContent` as `role="dialog"`, and unlike `Dialog`/`AlertDialog` it has no title slot — so every popover failed axe's `aria-dialog-name` rule (impact: **serious**). `PopoverContent` now falls back to `aria-label="Popover"` when the caller supplies neither `aria-label` nor `aria-labelledby`; a caller-provided value always wins. Consumers running an axe gate at `error` (sidekick-web, sidekick-harness) no longer fail on library-owned popovers (#160).

### Changed

- **CONSUMER-AFFECTING — brand lime standardized on `#B7FF31` (#155).** The primary color token is now the same lime in both themes, replacing the previous Tailwind lime-500/600 pair:
  - Dark: `--color-primary` `#84cc16` → `#b7ff31`, `--color-primary-hover` `#65a30d` → `#9bd92a`.
  - Light: `--color-primary-light` `#65a30d` → `#b7ff31`, `--color-primary-hover-light` `#4d7c0f` → `#9bd92a`, and `--color-primary-foreground-light` `#ffffff` → `#000000` (the brighter lime needs black foreground text for AA contrast).
  - Anything that renders on `--color-primary` in the light theme will now show **black** text/icons instead of white. Apps overriding these tokens locally should re-check their own values.

### Changed (dev)

- Replaced `@storybook/test-runner` with `@storybook/addon-vitest` for the Storybook render + interaction + a11y gate; the gate now runs under Vitest's browser mode and is a required status check on `main` (#160).
- Dependency maintenance across the prod, dev, and actions groups (#131–#159), including the weekly maintenance sweep (#156). The `typescript` / `vite-plugin-dts` pins that guard the type-declaration rollup (see 0.7.1) remain in place at `^5.9.3` / `^4.5.4`.
- CI hardening: third-party actions SHA-pinned via pinact plus `.pinact.yaml` (#139); npm upgraded to `>=11.5.1` on the publish runner and the publish switched to pure OIDC Trusted Publishing (#133, #134, #135).
- Docs: `CLAUDE.md` harmonized to the workspace skeleton with the Storybook how-to extracted into a skill (#146), and npm Trusted Publishing marked live (#145).

## [0.7.1] - 2026-06-22

### Fixed

- **Restored the type-declaration build.** Reverted `vite-plugin-dts` `^5.0.2` → `^4.5.4` and `typescript` `^6.0.3` → `^5.9.3`. Dependabot #122 over-bumped this toolchain: `vite-plugin-dts@5` (rewritten on `unplugin-dts`) ignores the configured `rollupTypes: true`, and TS 6 is too new for the bundled API Extractor — together they silently emitted an empty `export {}` `dist/index.d.ts`. **v0.7.0 was tagged but never published** because `publish.yml`'s d.ts guard blocked it; 0.7.1 supersedes it and carries all of 0.7.0's changes below.
- **Hardened the publish d.ts guard** (`publish.yml`) so it now fails on an empty `export {}` rollup: it requires real declarations (`declare` / named `export type|interface|…`) and a minimum line count, not just the file existing with some `^export` line.

### Changed (dev)

- chore(deps): block major-version dependabot bumps of `typescript`, `vite-plugin-dts`, and `@microsoft/api-extractor` (`.github/dependabot.yml` `ignore`) so this trap can't return silently. Patch/minor updates still flow.

## [0.7.0] - 2026-06-22

> **Superseded by 0.7.1 — never published.** This version was tagged but its
> publish was blocked by the d.ts guard (empty-types regression from #122; see
> 0.7.1). All changes below shipped in 0.7.1.

### Added

- **Storybook a11y gate.** `@storybook/test-runner` now renders every story (render-smoke) and runs **axe** on each (`.storybook/test-runner.ts`), as a sibling `a11y` job in the E2E workflow alongside the existing Playwright visual-regression suite (#128). Policy: `serious`/`critical` violations **fail CI**; `moderate`/`minor` are logged as advisories. axe runs against the default (dark) theme.
- **Semantic text-color tokens** `--color-info-text`, `--color-success-text`, `--color-warning-text`, `--color-danger-text` (with `*-text-light` variants), tuned for WCAG-AA (≥4.5:1) as colored text/icons on the near-black dark surfaces. `Status`, `Callout`, `StatCard`, `FormField`, `JsonEditor`, and `ModelListItem` render colored text via these (#128).
- Storybook autodocs: registered `@storybook/addon-docs` so the autogenerated **Docs** tab renders, plus a `Foundations/Introduction` MDX landing page documenting the design-token system and how consumers wire up the two package entry points (#127).

### Changed

- **CONSUMER-AFFECTING — design-token contrast fixes (#128).** A single semantic color can no longer serve both as a fill behind white text and as colored text on a dark surface, so fill and text roles are now separate tokens:
  - **Fill tokens darkened** for AA-compliant white `*-foreground` text on badges/buttons: `--color-info` `#3b82f6` → `#2563eb` (and `--color-info-hover` `#2563eb` → `#1d4ed8`); `--color-danger` `#ef4444` → `#dc2626` (and `--color-danger-hover` `#dc2626` → `#b91c1c`). `--color-success`/`--color-warning` fills unchanged.
  - **New `-text` tokens** (see Added) carry the colored-text role: dark theme `--color-info-text: #60a5fa`, `--color-success-text: #22c55e`, `--color-warning-text: #f59e0b`, `--color-danger-text: #f87171`; light theme `--color-info-text-light: #2563eb`, `--color-success-text-light: #15803d`, `--color-warning-text-light: #b45309`, `--color-danger-text-light: #b91c1c`.
  - `--color-text-muted` darkened/lightened for AA body text: `#a3a3a3` (dark) / `#5c5c5c` (light).
  - `Card` now sets an explicit `text-[var(--color-text)]` so card contents no longer inherit the browser-default black on a dark surface.

  Consumers that referenced `--color-info`/`--color-danger` as _text_ colors should switch to the matching `-text` token; the fills now assume white foreground text.

### Fixed

- **Accessibility (serious/critical axe violations) (#128):**
  - Standalone `Checkbox` stories now carry an `aria-label` (`button-name`, critical).
  - `ModelListItem` capability indicator renders as a non-interactive `<span>` when the row itself is `role="button"` (avoiding `nested-interactive`); it stays a focusable `<button>` otherwise.
  - `ChatMessage` streaming cursor is now decorative (`aria-hidden`); streaming is already announced via the bubble's `aria-live`/`aria-busy` (`aria-prohibited-attr`).

### Changed (dev)

- chore(deps-dev): bump `vitest` from `^4.0.18` to `^4.1.9` (resolves the `socket/low-supply-chain-score` advisory on 4.0.18). Aligns with `@vitest/coverage-v8` already at `^4.1.9`.

## [0.6.1] - 2026-04-27

### Fixed

- `dist/index.d.ts` shipped as an empty `export {}` stub in v0.6.0, breaking every TypeScript consumer. Root cause: TypeScript was bumped to 6.0.3 in #49, but `vite-plugin-dts` rolls types up via `@microsoft/api-extractor`, whose bundled compiler is TS 5.8.x. API Extractor logged a "newer than the bundled compiler engine" warning and emitted an empty stub instead of failing the build. Pinned `typescript` back to `^5.9.3` until API Extractor catches up.

## [0.6.0] - 2026-04-27

### Added

- `Time` component, `TimezoneProvider`, and `useTimezone()` hook for consistent date/time rendering (#66)
  - Resolution order: explicit `timezone` prop → `TimezoneProvider` context → browser tz → `"UTC"`
  - Supports `date`, `datetime`, `datetime-tz`, and `relative` format variants
  - Framework-agnostic — no `@inertiajs/react` coupling; consumers wire up their own timezone source
- Storybook stories for `Doctor`, `JsonEditor`, `LayoutShell`, `ModelListItem`, `Sidebar`, `Time`, and business components, completing coverage of the public API (#69)
- Playwright visual regression suite covering all Storybook stories (#67, #69)
- Vitest coverage thresholds enforced in CI (#67)
- `PlatformSwitcher` test suite (#67)

### Changed

- `JsonEditor` validation state consolidated into a single reducer for predictable transitions (#63)
- `Doctor` panel: inline render props extracted; prop state lazy-initialised (#64)

### Fixed

- `ModelListItem` icon is now consistently rendered as a `<button>` for keyboard / screen-reader access (#65) (a11y)
- `JsonEditor` deduplicates Ajv `allErrors` so concurrent errors on the same path no longer collide on React keys (#62)
- List components no longer mix array-index tiebreakers into keys, preventing remount bugs on reorder (#61)
- TypeScript 7.0 compatibility: added CSS module type declaration (#51) and removed deprecated `baseUrl` (#50)
- ESLint 10 compatibility: replaced `eslint-plugin-react` with `@eslint-react` (#48)

### Security

- Hardened all GitHub Actions workflows with pinned versions and minimal permissions (#56)
- Added CodeQL Actions-workflow scanning (#57)

## [0.5.0] - 2026-04-01

### Added

- `PlatformSwitcher` component for consistent sidebar headers across apps (#38)
  - Composes `DropdownMenu` + `Avatar` for cross-app linking and org switching
  - Supports `interactive` prop for static mode (no dropdown)
  - Exports `PlatformSwitcherProps`, `LinkedApp`, `Organisation` types

### Changed

- Bump `lucide-react` from 0.577.0 to 1.7.0 (#37)
- Bump dev-dependencies group with 4 updates (#36)

## [0.4.0] - 2026-03-25

### Added

- `AlertDialog` component wrapping `@radix-ui/react-alert-dialog` for destructive confirmations (#35)

### Changed

- Split CSS: `theme.css` split into `theme.css` (tokens) + `animations.css` (keyframes) + `index.css` (entry point) (#35)

### Removed

- Validation utils (`isValidEmail`, `isValidIpOrCidr`, `useIpValidation`) removed from public API (#35)

### Fixed

- Button link variant: `border-transparent` replaced with `border-0` for correct inline alignment (#35)

## [0.3.0] - 2026-03-25

### Changed

- Upgraded Vite to v8 and `@vitejs/plugin-react` to v6 (#34)
- Bump dev-dependencies group with 8 updates (#30)

### Fixed

- Add permissions to Claude workflow callers (#29)

## [0.2.0] - 2026-03-18

### Added

- `StatCard`, form fields, `DataTable`, `Tabs`, `SectionHeader`, `ProgressBar`, `StatsGrid` components (#28)
- Component tests and extracted remaining UI primitives (#13)

### Changed

- Standardized GitHub Actions workflows (#27)
- Added pre-push prepare hook for auto-rebase and commit count check (#19, #20)
- Added worktree skill for isolated session management (#17)
- Bump `lucide-react` from 0.564.0 to 0.577.0 (#15)

## [0.1.0] - 2026-03-03

### Added

- Initial package scaffold for `@sidekick-labs/ui`
- 19 UI primitives: Accordion, Avatar, Badge, Button, Card, Checkbox, Collapsible, Dialog, DropdownMenu, EmptyState, Label, List, PageHeader, Popover, RadioGroup, Select, Separator, Tabs, Tooltip
- Business components: `ChatMessage`, `ModelListItem` (#12)
- Utilities and hooks: `formatDate`, `formatDateTime`, `formatRelativeTime`, `getLocalTimezone`, `parseJsonError`, `formatJson`, `cn`, `useDebounce` (#9)
- CSS variables-based theme system (#9)
- Storybook for component documentation (#10)
- GitHub Packages publishing as `@sidekick-labs/ui` (#11)
- GitHub Actions CI and publish workflows

[Unreleased]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.14.0...HEAD
[0.14.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.10.1...v0.11.0
[0.10.1]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.7.1...v0.8.0
[0.7.1]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.6.1...v0.7.1
[0.7.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.6.1...v0.7.0
[0.6.1]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/sidekick-labs/sidekick-ui/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/sidekick-labs/sidekick-ui/releases/tag/v0.1.0
