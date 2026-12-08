# 0006: Code tokens come from one JSON file and a small generator

*Status: agreed with Roy on 2026-12-07, after the stage 8–10 pilot.*

## Context

The pilot app's `src/styles/tokens.css` was copied from the DevLink export. That copy had two problems:

- **Mobile and tablet values were missing.** DevLink exports only each variable's default value, not its Webflow modes, so the app's type and spacing never got smaller on small screens.
- **Six line heights were stale.** Webflow's API returns a top-level value and per-mode values for each variable. For H2–H6 and body text they disagree, and DevLink exported the top-level one. Figma's text styles match the per-mode values (H2 and H3 1.2, H4 1.3, H5 and H6 1.4, body 1.6), so those are the real ones.

## Decision

1. **`tokens/tokens.json` is the code-side record.** It holds every variable, keyed by the CSS name Webflow generates (which Figma's code syntax also uses), with one block per mode. References to other tokens are written `{--neutral--navy}`.
2. **It is read from Webflow's per-mode values and checked against Figma.** Webflow holds the complete set: Figma has no line-height, letter-spacing or font-weight variables, because a bound variable is read as pixels. Figma remains where design decisions are made. The JSON is refreshed by asking Claude to read both through their MCP connections. It is not synced automatically, because Figma's variables REST API needs an Enterprise plan.
3. **`npm run tokens` writes `src/styles/tokens.css`** with `scripts/build-tokens.mjs` (no dependencies):
   - `:root` for the defaults (Dark, Desktop);
   - `@media (width < 62rem)` and `@media (width < 48rem)` for Webflow's Tablet and Mobile modes, listing only what changes;
   - `@utility theme-inverse` for the Inverse mode.
4. **`npm run tokens:check`** fails if `tokens.css` doesn't match what the JSON would generate, so hand edits are caught.
5. **Lean on purpose.** No Style Dictionary, no CI sync. The design is close to settled, so a short script is easier to maintain and to explain.

## Why

- One place to change a value; code can't drift from the record without the check noticing.
- Type and spacing shrink on small screens the way they do in Webflow. A component writes `text-h4` and gets 32px on desktop and 24px on mobile, with no `md:` override per component. Components still use `md:` where the design switches style (Date box main is H5 on mobile and H4 on desktop, as in Figma's Size variants).
- Tailwind v4 is configured in CSS, so the generated file is a plain import with no build step for Tailwind to depend on.

## Consequences

- When a variable changes in Figma or Webflow, update both there, then ask for a token refresh and run `npm run tokens`.
- The breakpoints in the generated CSS (48rem, 62rem) must stay equal to the Tailwind breakpoints in `globals.css`.
- The next/font variable names for the two typefaces live in `build-tokens.mjs` (`FONT_STACKS`) and must match `src/app/layout.tsx`.
