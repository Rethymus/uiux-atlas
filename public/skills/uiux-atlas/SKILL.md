---
name: uiux-atlas
description: Use uiux-atlas as a structured, source-backed UI/UX design context for frontend work. Search design entries, inspect parameter contracts, export DTCG tokens, build replication prompts, replicate Studio boards, and verify accessibility and motion behavior before shipping.
---

# UI/UX Atlas

Use this skill when a task involves frontend visual design, interaction motion, design tokens, accessibility, or translating a design reference into code.

## Workflow

1. **Clarify the job**: identify the user task, audience, platform, viewport, theme, motion constraints and accessibility requirements.
2. **Retrieve relevant entries**: use the uiux-atlas MCP tools (`search_entries`, `get_entry`, `get_recommendations`) or browse `llms.txt`. Prefer official and source-backed entries over generic style memory.
3. **Read the contract**: inspect `params`, `scenarios.avoid`, `a11y`, `fallback`, `sources`, and `promptTemplate`. Do not invent official values; preserve community approximations as approximations. For a visual target, open the entry's reference image (the `reference image` line of `get_entry` / `index.md`): a deterministic capture of the site's live-demo stage at default params, dark theme and reduced motion. It is a site-made capture, not an official product screenshot, and it carries no motion — timing and interruption behaviour come from `behavior` and the prompt.
4. **Compose deliberately**: use entries and recipes as constraints, not decoration. Every effect must have a causal job, a static/reduced-motion fallback and a measurable acceptance check.
5. **Export tokens**: use the entry's `tokens.json` endpoint for DTCG `$type` / `$value` tokens. Map them into the host project's own semantic token names; do not overwrite an existing design system.
6. **Generate the replication prompt**: use `build_prompt` or the site's Prompt export. V2 prompts include creative direction, reference hierarchy, anti-default constraints, motion choreography, character performance, acceptance evidence and recorder contracts.
7. **Implement with native semantics**: links for navigation, buttons for actions, APG tabs for peer panels, native range + number inputs for precise values. Keep decorative layers `aria-hidden` and `pointer-events:none`.
8. **Verify before shipping**: run typecheck, build, keyboard walkthrough, contrast, reduced-motion, touch, responsive overflow, visual diff and deterministic replay where applicable.

## Studio boards

When the user hands you a board from the site's Studio (`/studio/`: entries dragged onto a canvas, positioned and tuned per node), read it with `build_board_prompt`:

- Input is exactly one of `path` (a downloaded `*.atlas-board.json` file), `url` (a Studio share link whose payload sits after `#b=`) or `board` (the JSON object).
- The result holds a spec (canvas, padding, row layout, per-node parameter overrides and entry URLs), any import warnings, and the whole-board replication prompt at the end.
- Build each node from its embedded entry prompt first, then place it by the "Canvas & layout" section: positions, row membership, stacking order and gaps are locked numbers. Do not retune values the user set, and keep multiple instances of one entry independent.

## Non-negotiables

- No backend, account or tracking. The site stores only theme and sound preferences plus, in the Studio, the user's own boards in `localStorage`; nothing leaves the browser.
- No remote autoplay video, audio or decorative loop without a visible pause/stop control.
- No hover-only, drag-only or precision-pointer-only essential interaction.
- No information conveyed only by color or motion.
- No stock mascot, gradient hero, glass card or generic spring bounce without a reason recorded in the design.
- Reduced motion removes travel, loops, overshoot, parallax and smooth scroll; it does not merely shorten them.
- Primary touch targets are at least 44×44 CSS px; text contrast is at least 4.5:1 and meaningful UI boundaries at least 3:1.
- Top-level navigation stays small and persistent; actions do not belong in tab lists.

## Prompt checklist

A complete V2 replication prompt should state:

- premise and exact duration;
- stage, material and atmosphere;
- named content inventory and visual hierarchy;
- state-by-state interaction choreography;
- implementation mechanism and constraints;
- stack, fonts, icons and scale-to-fit rule;
- deterministic capture API and controls;
- accessibility, fallback, performance and asset provenance.

## Useful endpoints

- `llms.txt`: site and entry inventory.
- `/{category}/{slug}/index.md`: plain-text entry contract.
- `/{category}/{slug}/tokens.json`: DTCG token group.
- `/references/{category}/{slug}.webp`: reference image of the entry's demo stage (842×560 WebP, default params, dark theme, reduced motion); `.thumb.webp` is the 421×280 list thumbnail.
- `/registry/graph.json`: entries, relations, recipes and paths.
- `/registry/index.json`: shadcn-compatible component registry index.
- `/studio/`: the Studio whiteboard (boards are exported as files or share links, not stored on the site).
