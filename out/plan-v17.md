# V17 Implementation Plan — Specimen Bench Lite

Date: 2026-12-04  
Status: implementation-ready proposal  
Repository: `F:/ZCodeData/UIUX/uiux-atlas`

## 1. Decision

### 1.1 Chosen concept

**Specimen Bench Lite** is a tight adaptation of the proposed “Live Specimen Bench”:

> Search the atlas → explicitly preview a curated living specimen → pin up to three → compare semantically shared controls → open a related recipe/path or copy a deterministic replication prompt.

The flagship is the **command palette becoming a decision surface**, not another homepage hero animation. The default palette remains a quiet searchable directory. Preview and bench UI appear only after explicit user action.

V17 supports **four curated specimens** rather than embedding arbitrary demos:

1. `materials/backdrop-filter` — dominant parameter: blur.
2. `motion/overlay-entrance` — dominant parameter: duration.
3. `motion/press-feedback` — dominant parameter: duration.
4. `components/slider-fill` — dominant parameter: radius.

All other entries remain searchable and open normally. The four specimens reuse existing entry metadata and schema defaults; they do not create new atlas entries.

### 1.2 Jury / engineering arbitration

The supplied input contains research and a library architecture review, but no independent jury ballot record. The following is the decision synthesis; no votes or jurors are invented.

| Question | Decision | Reason |
|---|---|---|
| Product | Choose Specimen Bench Lite | Solves discovery, comparison, and reuse without expanding the 11-link header. |
| Scope | Four curated previews, not arbitrary demo embedding | Keeps the static bundle bounded, avoids nested demo focus/scroll bugs, and makes recorder output deterministic. |
| Architecture | Native `<dialog>` + existing combobox/listbox + small React state reducer | Uses platform modality/focus containment and preserves the current APG virtual-focus model. No new UI library. |
| Performance | Keep everything inside the existing `CommandPalette` island; lazy-load preview code | Homepage island count stays at 1, under the cap of 2. No index JSON is inlined into every page. |
| Accessibility | Explicit preview command; no nested controls inside listbox options | Avoids hover-only access and invalid option interactions. |
| Brand | Defer Moth Courier choreography | Utility comes first; V17 has one flagship and no ambient character performance. |
| Homepage | Compact orientation hero; move Selection Lab below bento | Restores the documented first-viewport hierarchy and removes competing hero gadgets. |

### 1.3 Constraints held fixed

- Static Astro output only; no backend, account, analytics, tracking, or remote assets.
- No new storage: no `localStorage`, `sessionStorage`, IndexedDB, cookies, or persisted recents. Bench state is React memory only and disappears on reload/navigation.
- Top-level `.site-nav` remains exactly **11 links**: ten categories plus Resources.
- Homepage Astro islands remain **≤2**; V17 must remain at the current 1.
- Native semantics first: `<dialog>`, `<button>`, `<input type="range">`, `<a>`, listbox/option, status messages.
- Reduced-motion and forced-colors paths are release gates.
- Every pointer target is at least **44×44 CSS px**.
- Recorder mode uses fixed steps/seed and no wall-clock randomness.
- All new behavior has automated verification.

## 2. Scope

### 2.1 In scope

1. Make the palette honest: loading, empty, failure, retry, result count, and concise live status.
2. Expand the static palette index to entries plus Recipes, Paths, Graph, Trends, Resources, and a small action set.
3. Replace the custom overlay shell with native modal `<dialog>` while retaining combobox/listbox result navigation.
4. Add an explicit preview subview for the four curated specimens.
5. Add an in-memory bench with maximum three pins, duplicate handling, removal, and clear-all.
6. Add compare view with per-specimen controls and one shared duration control when both motion specimens are present.
7. Add deterministic comparison-prompt generation, clipboard success/failure handling, and a selectable fallback.
8. Restore homepage orientation and retire the unused Glass hero path.
9. Add unit, build, browser, accessibility, responsive, visual, and recorder gates.

### 2.2 Explicit non-goals

- No arbitrary demo mounting inside the palette.
- No new header/footer navigation links and no change to taxonomy.
- No recents or favorites persisted across visits.
- No backend search service; the existing build-time JSON endpoint remains the only data source.
- No new atlas entries, recipes, paths, trends, or graph nodes.
- No Moth Courier flight/gaze/wave system in V17.
- No replacement cursor, confetti, autoplaying hero loop, or permanent floating tray.
- No composite prompt “AI generation”; export is deterministic text only.
- No general navigation-menu rewrite, Radix/cmdk adoption, or new runtime dependency.
- No mobile bottom navigation or hamburger sitemap.

## 3. File plan

### 3.1 New files

| File | Responsibility |
|---|---|
| `src/lib/palette-search.ts` | Pure deterministic ranking across entries, destinations, and actions; exported for unit tests. |
| `src/data/specimens.ts` | Curated four-specimen registry, preview kind, dominant parameter key, editorial recipe/path links, and bilingual summaries. |
| `src/lib/specimen-bench.ts` | Bench types, reducer, three-item cap, duplicate rules, shared-control derivation, and deterministic prompt composer. |
| `src/components/SpecimenBench.tsx` | Preview/compare subviews, parameter controls, pin/remove actions, resolve actions, and status UI. |
| `src/components/specimen-bench/Previews.tsx` | Four compact live preview implementations; no network, no timers, no random values. |
| `src/components/specimen-bench/recorder.ts` | Namespaced deterministic recorder adapter for palette/bench state and preview values. |
| `scripts/test-palette-search.mjs` | Node-only tests for ranking, grouping, stable ties, IME-safe input handling where applicable, and index shape. |
| `scripts/check-specimen-bench.mjs` | Puppeteer/Edge end-to-end contract, responsive targets, reduced motion, forced colors, and recorder determinism. |
| `out/specimen-bench-proof/` | Generated summaries and screenshots; ignored or retained per existing proof policy. |

### 3.2 Modified files

| File | Planned change |
|---|---|
| `src/components/CommandPalette.tsx` | Native dialog lifecycle; honest async states; versioned index loading; command groups; explicit preview action; bench mount; focus return; IME guard; accessible status. |
| `src/lib/paletteData.ts` | Build `PaletteIndexV1` from entries, existing URL helpers, recipe/path registries, and specimen metadata. |
| `src/pages/registry/palette.json.ts` | Serialize the versioned index; preserve static generation and cache-friendly JSON. |
| `src/i18n/ui.ts` | Add all V17 zh/en strings; no hardcoded user-visible copy in components. |
| `src/styles/global.css` | Native dialog/backdrop, palette groups, preview/bench layouts, 44px targets, focus-visible, reduced-motion and forced-colors rules. |
| `src/components/HomeView.astro` | Compact hero, visible palette trigger button, bento before Selection Lab, no new island. |
| `src/layouts/Base.astro` | Keep the single `CommandPalette client:load`; remove obsolete `.hero-live` observer and any dead Glass-hero initialization. |
| `src/components/HeroGlassDemo.tsx` | Delete only after reference search confirms zero imports; it is retired, not a preview implementation. |
| `docs/design-spec.md` | Add V17 hierarchy, palette/bench contract, island/storage constraints, and superseded V16 hero-order rules. |
| `scripts/check-layout.mjs` | Update hero/lab ordering assertions; retain 11-link and no-new-island checks; remove obsolete Glass expectations. |
| `scripts/check-perf.mjs` | Keep homepage cap at 2 and JS ≤150KB gzip; update baselines only from measured V17 output with an explanatory comment. |
| `scripts/check-nav-fx.mjs` | Remove assertions tied to the retired hero observer; preserve nav indicator and theme checks. |
| `scripts/check-visual.mjs` | Add V17 homepage and palette/bench screenshots at required widths/themes. |
| `package.json` | Add `test:palette-search` and `check:specimen-bench`; include both in `check:all`. |
| `src/lib/demo-kit/deterministic-recorder.ts` | Only if needed: add an optional namespace without changing existing default recorder behavior. Prefer the new namespaced adapter to avoid touching V14 contracts. |

### 3.3 Data contracts

```ts
type PaletteIndexV1 = {
  version: 1;
  entries: PaletteItem[];          // existing shape, plus optional specimenId
  destinations: PaletteDestination[];
  actions: PaletteAction[];
};

type PaletteDestination = {
  id: string;
  kind: "destination";
  label: LocalizedText;
  href: string;                    // generated with existing locale URL helpers
  keywords: string[];
  group: "destinations";
};

type SpecimenDefinition = {
  entryId: string;
  preview: "backdrop" | "overlay" | "press" | "slider";
  paramKey: string;                // must exist in the entry schema
  controlLabel: LocalizedText;
  summary: LocalizedText;
  related: { recipe?: string; path?: string };
};
```

Rules:

- The endpoint returns static JSON; it does not accept query parameters or user data.
- Entry defaults come from the existing `schema.json` through the content collection. The registry stores only the selected key and presentation metadata.
- Destination hrefs are computed at build time for the endpoint locale; the client can rebuild them with `src/lib/urls.ts` for the active locale.
- Ranking ties break by kind priority, localized label, then stable id. No `Date.now()`, random score, or personalization.
- The existing entry-demo `PalettePanel` API remains compatible; site-only command groups live in the wrapper, not in the reusable inline demo.

## 4. Interaction specification

### 4.1 Closed and opening

- Header search button and `Ctrl/Cmd+K` open the same dialog.
- The hero gains a second visible `data-palette-open` button; it is a button, not a nav link or island.
- Opening calls native `showModal()`, focuses the search input, and records the invoker.
- Background content is inert through native modal behavior; body scroll is locked without layout shift.
- Closing via Escape, backdrop click, or close button calls `close()` and returns focus to a connected invoker.

### 4.2 Search and result model

- Default view shows grouped destinations and entries; no preview pane and no bench tray.
- Input retains `role="combobox"`, `aria-controls`, `aria-autocomplete="list"`, and `aria-activedescendant`.
- Results remain `ul[role="listbox"] > li[role="option"]`; options contain no buttons, links, or nested interactive controls.
- `ArrowUp`/`ArrowDown` wrap, `Home`/`End` jump, and `Enter` opens the active destination/entry.
- Arrow handling is ignored during IME composition.
- Pointer movement may update the active option, but pointer down does not steal DOM focus from the input.
- `Tab` leaves the listbox and reaches the action toolbar; native dialog containment handles the rest.
- While the index loads, show “Loading atlas index…” and suppress `0 / 0`.
- On failure, show a retry button and retain the search query. Failure is never rendered as “No results”.
- A polite status region announces concise state changes: loading, result count, empty, bench full, copied, or failed.

### 4.3 Explicit preview

- The active curated result exposes a separate **Preview** command in the toolbar/action group.
- Selecting it changes the dialog to a preview subview; focus moves to the subview heading.
- Preview contains the compact live specimen, one dominant native control, **Add to Bench**, **Open entry**, and **Back to results**.
- `Escape` in a subview returns to results; a second Escape closes the dialog.
- Non-curated entries never show a preview command.
- Preview does not autoplay. Parameter changes update immediately. Reduced-motion mode renders the terminal state and disables optional playback.

### 4.4 Bench and compare

- First pin reveals an in-memory bench summary inside the dialog.
- Maximum three specimens. A fourth pin produces an inline status and does not mutate state.
- Pinning an existing specimen focuses it and announces “Already on the bench”.
- Remove and Clear are ordinary buttons with 44px targets.
- **Compare** is enabled with at least one pin and opens a compare subview.
- Compare cards retain pin order. Each card has its own remove and open actions.
- If `overlay-entrance` and `press-feedback` are both present, show one shared native duration slider that updates both. Otherwise show only per-card controls.
- Bench state survives closing/reopening the dialog within the same mounted page, but is never written to storage.

### 4.5 Resolve and export

- Each pinned specimen may expose one existing related recipe or learning path from the curated registry.
- **Copy comparison prompt** composes, in pin order: goal, selected entries, current parameter values, shared-control note, related destination, and accessibility/reduced-motion acceptance notes.
- Clipboard success is announced once. Failure reveals a read-only textarea with the same text selected for manual copy.
- Prompt output is deterministic for the same locale, pin order, and values.

## 5. Homepage and content additions

### 5.1 Homepage hierarchy

New order:

1. Compact orientation hero: value proposition, primary browse link, and visible Search atlas button.
2. Ten-category bento.
3. Existing Selection Lab as a static, no-island “laboratory appendix”.
4. Featured entries and existing secondary-destination link row.

Acceptance:

- At 1440×900 and 1280×800, the first viewport contains the hero and the first bento row.
- At 360×740, the hero is compact enough that the bento heading and part of the first row are visible; no page-level horizontal scroll.
- Selection Lab remains exactly one static section and contains no `<astro-island>`.
- The retired Glass hero component, `.hero-live`/`.hero-static` rules, and Base observer are removed after a zero-reference check.
- The homepage still has one Astro island: `CommandPalette`.

### 5.2 Content additions

No new atlas entries are required. Add:

- Bilingual UI copy for dialog title, search placeholder, groups, loading, empty, failure/retry, preview, pin, bench full, duplicate, compare, shared duration, remove, clear, back, copy, copied, copy failed, related recipe/path, and reduced-motion notice.
- Four bilingual specimen summaries in `src/data/specimens.ts`.
- Four editorial links to existing destinations, validated against `RECIPE_IDS` and `PATH_IDS`.
- A V17 section in `docs/design-spec.md` documenting the new homepage order and superseding the V16 “Selection Lab between hero and bento” rule.
- Deterministic prompt template copy in both locales.

Do not add trend claims, market statistics, fake recents, or generated recommendations.

## 6. Accessibility contract

Baseline is WCAG 2.2 AA, with APG patterns used as implementation guidance.

| Area | Contract |
|---|---|
| Modality | Native modal `<dialog>` with accessible name; background inert; Escape closes or backs out of a subview; focus returns to invoker. |
| Focus | Input receives initial focus. Subview focus moves to its heading. Focus is visible and never obscured by sticky header or bench tray. |
| Results | One consistent virtual-focus model: DOM focus stays in the combobox while `aria-activedescendant` points to the active option. |
| Actions | Toolbar and bench controls are outside the listbox and reachable by Tab. No nested interactive elements inside options. |
| Keyboard | Arrows/Home/End navigate results; Enter activates; Escape backs out/closes; IME composition does not trigger navigation. |
| Status | Loading, count, empty, error, bench-limit, duplicate, and copy outcomes use concise polite status messages without moving focus. |
| Preview | Available by an explicit keyboard-reachable command, never hover-only; dismissible and persistent while the subview is open. |
| Targets | All buttons, links used as controls, sliders, and remove/clear targets are at least 44×44 CSS px. |
| Controls | Native range inputs expose label, min/max/value; shared controls state which specimens they affect. |
| Color | Focus, selection, hover, and pressed states remain distinct; no status is conveyed by color alone. |
| Motion | `prefers-reduced-motion: reduce` removes flight, morph, parallax, and autoplay; changes are instant or ≤120ms crossfade; previews show terminal states. |
| Forced colors | Bench cards, focus rings, selected options, and disabled states remain understandable with system colors. |
| Zoom/reflow | No loss of content or function at 200% text zoom and 320px width; dialog scrolls internally without page-level horizontal overflow. |
| Language | All new copy exists in zh/en; document language and accessible names remain correct. |

## 7. Deterministic recorder contract

Recorder mode activates only with `?paletteRec=1` and is test-only. The generic `?rec` remains reserved for the existing Selection Lab recorder so the two homepage contracts cannot collide.

- Namespaced API: `window.__ATLAS_BENCH__ = { __READY, __LOOP, __TRACE, __render }`.
- Fixed loop: `durationSteps: 120`, `seed: 17`.
- `__render(step)` clamps the step, applies a fixed interpolation curve to preview parameters, updates bench/view state, waits for fonts plus two animation frames, and writes a trace.
- Trace fields: `step`, `view`, `query`, `activeId`, `pinnedIds`, `values`, `sharedControl`, `status`, and `promptHash`.
- Disable transitions, time-based animation, clipboard calls, and network retries during recording.
- No `Date.now()`, `Math.random()`, unseeded noise, or real-time spring integration.
- Two clean runs with the same viewport, locale, theme, and step sequence must produce identical trace JSON and pixel-identical screenshots within the existing visual threshold.
- Existing V14 recorders keep their current global contract; the bench uses a namespace to avoid collisions on the homepage.

## 8. Test matrix

### 8.1 Unit and static-data tests

| ID | Check | Pass condition |
|---|---|---|
| U-01 | Search ranking | Deterministic across runs; stable tie-break; locale aliases work; destinations and actions are searchable. |
| U-02 | Index validity | Every entry slug exists; every destination href uses `withBase`; every specimen `paramKey` exists in its schema. |
| U-03 | Bench reducer | Maximum three pins; duplicates do not increase count; remove/clear are correct; pin order is preserved. |
| U-04 | Shared control | Shared duration appears only when both motion specimens are pinned and updates exactly those two. |
| U-05 | Prompt composer | Same inputs produce byte-identical zh/en output; prompt contains current values and acceptance notes. |
| U-06 | Storage audit | Diff/source scan finds no new storage API, cookie, tracker, remote asset, or backend call. |
| U-07 | Navigation | Built zh/en homepages contain exactly 11 `.site-nav` links. |
| U-08 | Islands | Built homepage contains ≤2 islands and exactly one `CommandPalette` island. |
| U-09 | Static output | `registry/palette.json` is emitted at build time and no route introduces server rendering. |

### 8.2 Browser interaction tests

| ID | Scenario | Pass condition |
|---|---|---|
| B-01 | Open by button | Dialog is modal, input focused, background inert, invoker recorded. |
| B-02 | Open by shortcut | `Ctrl+K` and `Cmd+K` open; repeated shortcut closes; browser conflict is prevented only for the intended chord. |
| B-03 | Close paths | Escape, close button, and backdrop return focus; subview Escape backs out before closing. |
| B-04 | Tab order | Tab reaches toolbar/subview controls; focus never leaves the modal; no option contains a focusable child. |
| B-05 | Keyboard results | Up/Down wrap; Home/End jump; Enter opens; active descendant always references a rendered option. |
| B-06 | IME | Composition events do not change selection or navigate. |
| B-07 | Loading | Delayed endpoint shows loading status and no misleading zero count. |
| B-08 | Failure/retry | 500 response shows error and Retry; successful retry restores results without losing query. |
| B-09 | Empty | Genuine zero results shows helpful empty copy, not failure styling. |
| B-10 | Destinations | Searching recipe/path/graph/trends/resources opens the correct localized route. |
| B-11 | Preview | Explicit command opens preview; Back restores prior query/active option; non-curated entries have no preview action. |
| B-12 | Pin cap | Fourth distinct pin is rejected with status; duplicate pin is announced; remove frees a slot. |
| B-13 | Compare | One to three cards render; shared duration semantics are correct; no card overflow. |
| B-14 | Export | Clipboard success is announced; failure reveals selectable fallback with identical text. |
| B-15 | No-JS | Existing content and links remain usable; palette enhancement failure does not block navigation. |

### 8.3 Accessibility and responsive tests

| ID | Axis | Pass condition |
|---|---|---|
| A-01 | Screen reader | Dialog name, combobox/listbox/option relationships, active descendant, labels, and statuses are correct in NVDA/VoiceOver smoke test. |
| A-02 | Focus visible | Every keyboard path has a visible indicator; focused controls are not obscured. |
| A-03 | Targets | All interactive targets measure ≥44×44 CSS px at 320/360/390/768/1440. |
| A-04 | Reflow | No page-level horizontal scroll; dialog and compare content remain reachable at 320px and 200% zoom. |
| A-05 | Reduced motion | No autoplay, flight, morph, or nonessential animation; controls update terminal states. |
| A-06 | Forced colors | Selected, focused, disabled, and error states remain distinguishable. |
| A-07 | Contrast | Text and essential UI meet existing contrast gate in light/dark themes. |
| A-08 | Homepage viewport | Desktop first viewport includes hero + first bento row; mobile compact-hero rule passes. |

### 8.4 Visual and recorder tests

| ID | Scenario | Pass condition |
|---|---|---|
| V-01 | Homepage | zh/en × light/dark × 1440/1280/768/390/360 screenshots match approved V17 baselines. |
| V-02 | Palette | Default, loading, empty, error, preview, bench, and compare states reviewed at desktop and mobile widths. |
| V-03 | Recorder | Two `?rec` runs at fixed steps produce identical trace and screenshots within threshold. |
| V-04 | Performance | Initial route JS ≤150KB gzip; HTML stays within measured V17 budget; preview code is lazy-loaded. |
| V-05 | Runtime | No console errors, failed requests, hydration warnings, or unhandled promise rejections. |

### 8.5 Required commands

```bash
pnpm run check
pnpm run build
pnpm run test:palette-search
pnpm run check:specimen-bench
pnpm run check:layout
pnpm run check:perf
pnpm run check:a11y
pnpm run check:visual
pnpm run check:nav-fx
pnpm run check:selection-lab
pnpm run check:v14-recorders
pnpm run check:all
```

`check:all` is the final gate. A stage is not complete if its focused tests pass but `check:all` regresses.

## 9. Citations

Accessibility and interaction:

- [WCAG 2.2](https://www.w3.org/TR/WCAG22/) — conformance baseline.
- [APG Modal Dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) — initial focus, containment, Escape, focus return.
- [APG Combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) — virtual focus and listbox popup relationship.
- [WCAG 1.4.13 Content on Hover or Focus](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html) — preview must be dismissible, hoverable, and persistent.
- [WCAG 2.4.11 Focus Not Obscured](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) — sticky UI must not hide focus.
- [WCAG 2.5.8 Target Size](https://www.w3.org/TR/WCAG22/#target-size-minimum) — AA minimum; V17 deliberately uses the stronger 44px project rule.
- [WCAG 4.1.3 Status Messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) — loading/count/error/copy announcements.

Product and component guidance:

- [Apple HIG Search Fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) — immediate search and suggestions.
- [Apple HIG Menus](https://developer.apple.com/design/human-interface-guidelines/menus) — clear action labels and important commands first.
- [Material 3 Menus](https://m3.material.io/components/menus/guidelines) — atomic commands, disabled states, and target guidance.
- [Material 3 States](https://m3.material.io/foundations/interaction/states) — focus/selection/hover/pressed distinction.
- [Material 3 Motion](https://m3.material.io/styles/motion/overview) — purposeful, tokenized motion.
- [TDesign Motion](https://tdesign.tencent.com/design/motion) — duration heuristics and reduced-motion discipline.

Library architecture review:

- [cmdk](https://cmdk.emilkowal.ski/) — stable item values, virtual active descendant, grouping, and IME-aware command lists; not a modal lifecycle solution.
- [Radix Navigation Menu](https://www.radix-ui.com/primitives/docs/components/navigation-menu) — shared viewport/indicator and dismissal/focus separation; concepts only, not a V17 dependency.

## 10. Delivery stages

### Stage 0 — Baseline and failing tests

- Capture current build, island counts, nav counts, screenshots, and focused test output.
- Add U-01–U-09 and B-01–B-15 tests before behavior changes.
- Confirm tests fail for the intended missing V17 behavior, not environment issues.

**Exit:** reproducible baseline and named failing assertions.

### Stage 1 — Honest, accessible palette shell

- Native dialog, focus return, inert background, IME guard, loading/empty/error/retry, status region.
- Versioned static index with entries and secondary destinations.
- No preview or bench yet.

**Exit:** B-01–B-10 and A-01–A-04 pass; nav remains 11; islands remain ≤2.

### Stage 2 — Curated preview and in-memory bench

- Add specimen registry, four compact previews, explicit preview subview, pin/remove/clear, cap and duplicate behavior.
- Add namespaced recorder and unit tests.

**Exit:** U-02–U-04, B-11–B-12, A-05, and recorder smoke tests pass.

### Stage 3 — Compare and deterministic export

- Add compare view, shared duration semantics, related destinations, prompt composer, clipboard fallback.
- Add compare/export browser coverage.

**Exit:** U-04–U-05, B-13–B-15, V-03, and V-04 pass.

### Stage 4 — Homepage orientation and residue cleanup

- Compact hero, visible search button, bento before Selection Lab.
- Remove retired Glass hero files/rules/observer after reference audit.
- Update design spec and layout/performance expectations.

**Exit:** U-07–U-08, A-08, V-01, `check:layout`, `check:perf`, and `check:selection-lab` pass.

### Stage 5 — Full verification and delivery evidence

- Run all commands in §8.5, including `check:all`.
- Review screenshots and accessibility smoke results.
- Write `out/v17-delivery-report.md` with exact results, changed files, skipped checks, and proof paths.

**Exit:** zero regressions; all release gates pass or an explicit blocker is documented.

## 11. Risks and rollback

| Risk | Mitigation |
|---|---|
| Preview bundle grows initial JS | Lazy-load `SpecimenBench` only when preview/bench is invoked; keep initial route JS gate. |
| Native dialog focus behavior differs across browsers | Use Edge/Puppeteer contract tests and explicit focus management; do not rely solely on `showModal()`. |
| Shared control confuses users | Label affected specimens and expose individual values in each card. |
| Clipboard failure blocks export | Always provide selectable text fallback. |
| Homepage layout shift | Keep hero static, reserve no dynamic media, and compare first-viewport screenshots at all target widths. |
| Old V16 gates fail intentionally | Update only assertions superseded by V17 and document the replacement invariant. |
| Unrelated workspace changes are overwritten | Edit only listed paths; inspect `git diff` before each stage; never reset or clean user work. |

Rollback is stage-local: revert V17 commits/files for the affected stage while preserving prior V16 behavior and unrelated changes. Do not roll back by deleting proof artifacts or rewriting history.
