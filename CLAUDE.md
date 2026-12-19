# Project: Figma → Webflow → DevLink/React → Vercel + Sanity

Name: **enkinerva** (lowercase; Enki + Minerva). GitHub repo `headwall78/enkinerva` (public since 2026-12-15; renamed from `cauliflower` on 2026-12-09); the local folder stays `figma-to-vercel`. Some older names still say cauliflower (Figma page "Components (cauliflower)", the Sanity project name). Roy's portfolio project for design engineer / frontend web designer roles. The repo will be shown to interviewers, so the process and the reasoning matter as much as the output.

Global rules in `~/.claude/CLAUDE.md` still apply (explain the why, explain git/terminal concepts the first time, commit only when asked, consult `roy-design-taste` before visual decisions). This file adds project-specific rules.

## How we work

**Roy decides:** brand colors, fonts and weights, radius, shadows, spacing feel, vector patterns, image choices, and all high-fidelity styling.

**Claude builds:** variables/tokens, text and effect styles, components and variants, auto layout, the style guide page, documentation, alignment and consistency cleanup, sitemap/flow diagrams (FigJam), and wireframes assembled from Relume sections.

**Full-page and hi-fi drafts on request.** Roy may ask for complete page designs as raw material, then pull pieces out and rework them to his taste. Never start one unprompted. A draft is source material, not a deliverable, and it follows the rules in "Drafts and provenance".

**Gated stages.** Finish one stage, show the result, stop, and wait for Roy's edits and approval before the next. Before editing a Figma file Roy has touched, re-read it. Never overwrite his manual changes.

**Explain decisions.** For each structural choice (token layering, scopes, naming), say what it is and why. Roy needs to be able to explain it in an interview.

## Stages

1. Decisions brief (fonts, colors, radius, shadows, naming)
2. Variables/tokens (primitives → semantic → component)
3. Text and effect styles bound to variables
4. Shared components only: Button (re-point fills to the color scheme) and any other primitives every section uses
5. Style guide page, bound to the tokens
6. Sitemap and user flows (FigJam)
7. Wireframes from Relume sections
7b. Used-components pass: list the Kit components the wireframe actually uses; bind inner spacing to tokens, add Roy's variants and note content fields **only in those**
8. Webflow build (Client First): done as a pilot only (decision 0005 amendment, 2026-12-15)
9. DevLink export to React: done for the pilot; components are now built from Figma straight into code
10. Next.js app with Tailwind v4
11. Sanity (standalone Studio in `studio/`)
12. Deploy to Vercel
13. Webflow code components (see below)

**Selective by default.** Roy will use a small fraction of the Kit. Shared things every component already points at (color scheme values, text styles, radius and stroke variables, the Button component) are changed once for the whole Kit, because that is one or two calls. Per-component work (spacing bindings, variants, content notes) is done only on components the wireframe uses. Leave unused Kit components untouched.

## Figma rules

- **Work only in Roy's working copy of the Relume Figma Kit (v3.7):** file key `mWdOYQmxgCDnootPoeSVUi`, in headwall's Team (Professional plan, Full seat). Edit access was confirmed on 2026-12-01. This is the only working copy (Roy deleted a second duplicate on 2026-12-02); no separate reference copy is kept, since a fresh one can be duplicated from Figma Community. Community originals are read-only; never target them. If a call says "no edit access", the wrong Figma account is probably connected (see below); do not retry blindly.
- **Use the claude.ai "Figma" connector, not the `figma-to-code` plugin.** They are signed into two different Figma accounts. The connector sees headwall's Team (Professional: about 200 MCP calls a day). The plugin sees a Starter team (about 20 calls a month) and reported no edit access. Roy's other Figma teams (Starter) are also capped, so keep all project files in headwall's Team. In VS Code, check `/mcp` and confirm a Figma `whoami` shows headwall's Team on `pro`.
- Call `create_session` before any other Figma file tool. Load `figma-use` before `use_figma`. For library work (variables, variants, components) also load `figma-generate-library`. Load `figma-generate-design` only when Roy has asked for a draft, and use design-system components and variables rather than loose shapes.
- Return all created/mutated node IDs from every write. Set `variable.scopes` explicitly. Use auto layout for related children. One screenshot to check, one after a fix, then stop.

### What the file's variables look like (updated 2026-12-06)

`docs/token-mapping.md` is the full record; this is the summary.

- **Names are Client-First v3**, the same as the `nuckelavee` Webflow site (`Background/primary`, `Spacing/medium`, `Neutral/navy`). Bindings follow a variable's ID, so renaming never breaks them.
- **Collections** keep Relume's names and map one to one onto Webflow: Primitives → Base, Color Schemes → Theme (modes `Dark` / `Inverse`), Typography → Typography (Desktop/Mobile), Spacing & Sizing → Layout + Sizes (Desktop/Mobile), UI Styles → Sizes.
- **Code syntax** on every variable is the CSS name Webflow generates: `var(--neutral--navy)` for Base, `var(--_collection---group--name)` for the rest (`var(--_theme---background--primary)`). Not the Relume React names (`bg-scheme-background`).
- **Scopes are explicit**: primitives are hidden (`[]`), semantic colours are scoped by role.
- **Theme** (28 variables) matches Webflow's Theme exactly and aliases Base; nothing holds a raw hex value. `Accent/primary` is the green label and marker colour; `System/*-text` is always the text on its `System/*-background` (decision 0004).
- **Line height and letter spacing are not variables in Figma**: a bound variable is read as px. They stay as percentages in the text styles; Webflow's Base mirrors them.
- **Button** (kit set `4179:8871`, 28 variants: Style × Small × Icon position; the Alternate axis was removed, Inverse mode does that job) takes all its colours from `Button Primary/*`, `Button Secondary/*` and `Link/primary`. Its paddings and gaps are already bound to `Spacing/*` (xtiny/tiny/xxsmall/small). It is the only Kit component Roy's pages use; everything else is Roy's own, on "Components (cauliflower)".
- **Wireframes** bind Theme variables (no raw primitives), so they render in Dark like the Design page. The off-system greys `Color/Neutral` and `Color/Neutral Light` were deleted.
- **Hover** states live in Webflow and code only; the `*-hover` variables exist in Figma but no variant uses them.

### Token architecture

Primitives (raw palette, type scale, spacing) → semantic (`Text/primary`, `Background/secondary`, `Border/primary`, as color schemes with modes) → component-level only where needed (`Button Primary/*`, `Button Secondary/*`). Names stay Client First-compatible so the same names carry into Webflow and code. Variables cannot hold images or patterns: those live as components, styles or fills.

## Tokens in code

- `tokens/tokens.json` is the code-side record of the variables (decision 0006). It is read from Webflow's **per-mode** values (the top-level value can be stale) and checked against Figma; Figma lacks line-height, letter-spacing and font-weight variables.
- `npm run tokens` generates `src/styles/tokens.css` (feeds Tailwind v4 `@theme`); `npm run tokens:check` catches hand edits. Never edit `tokens.css` by hand.
- Refreshing the JSON is manual (Figma's variables REST API is Enterprise-only). Writing back to Figma is untested; verify before relying on it.
- No hard-coded hex values, font names or pixel sizes in components. Everything references a token.

## Webflow

- **Role since 2026-12-15 (decision 0005 amendment):** Webflow is the pilot and the token source. Components and pages are built from Figma straight into Next.js; the Webflow components lab is not kept in step with the code. Webflow variables still feed `tokens/tokens.json`.
- Use the `webflow-mcp` connection (see global notes for site IDs).
- Client First naming. Mirror the tokens as Webflow variables.
- Build recurring UI as real **Webflow Components**: DevLink only exports Components.
- Name CMS fields with the Sanity schema in mind. Keep a migration spec at `docs/migration-spec.md`.

## App stack

- Next.js (App Router), TypeScript, Tailwind v4, deployed on Vercel.
- Sanity Studio is **standalone** in `studio/`, in the same repo, with its own `package.json` (decision 0007). Run it with `npm run studio` (localhost:3333); it deploys to `*.sanity.studio`. Project `v9wr53lp`, dataset `production`. The schema in `studio/schemaTypes/` is the source of truth; never edit it through MCP schema tools.
- Sanity and Vercel MCP servers need authorizing through `/mcp` before use. Tell Roy if a task needs one that is not connected.
- Pin Node with `.nvmrc` (see global machine quirks).

## Webflow code components

Separate project: `~/Projects/webflow-code-components` (see its CLAUDE.md). Components written here should be portable to it: no app-specific imports, props documented, styles from tokens.

## Relume

- Reference sources: the Relume Figma Kit duplicate, and the Relume React component library connector (search, list, fetch code, Tailwind preset).
- **Do not commit** Relume Kit contents, Relume React component source, or Figma exports to this repo until Roy has checked Relume's license terms. Keep them in a gitignored `relume/` folder.
- Use Relume as reference. What goes in the repo should be Roy's own tokens, components and decisions.

## Drafts and provenance

Keeps draft material separate so it is easy to harvest from and easy to leave out later.

- **Figma:** drafts go on a page named `Drafts (scratch)` in Roy's file, one frame per draft, named `DRAFT-<topic>-<date>`. Never build drafts on the Wireframe, Design or Style Guide pages.
- **Harvesting:** when Roy pulls a piece into the real design, he (or I, on his word) copies it out and rebuilds it from tokens and components. Do not move the draft frame itself.
- **Repo:** anything draft-related (exports, screenshots, generated code, notes) lives in `drafts/` and is gitignored. It never gets committed.
- **Provenance log:** keep `docs/process-log.md` as a short, plain list of what was drafted, what Roy changed and why. It is for Roy's own use and for the "How this was built" write-up. It is committed only if Roy decides to.
- Keep Roy's personal skills, notes and memory out of the repo (they stay in `~/.claude`).

## Design references

Roy's user-level `design-reference` skill runs the study-and-translate loop. In this project:

- Variations follow "Drafts and provenance": only on the Figma `Drafts (scratch)` page, never on the Design, Wireframe or Style Guide pages.
- Translate references through the existing Figma variables and styles. Nothing from a reference writes into `tokens/`.
- Reference folders live in `references/` and stay local; only `references/README.md` is tracked.

## Assets

Tools in use: Figma (system), FigJam (sitemap), Rive (animation), Canva (marketing extras), Recraft, Midjourney, Figma AI and Draw Things (generated images). `docs/assets.md` is the register that ties them together.

- **Register every asset** in `docs/assets.md` when it is created, downloaded or generated, drafts included: name, tool, link, status, rights, where it's used.
- **One name everywhere:** kebab-case for the Figma component, Rive artboard, export file and Webflow class; PascalCase for the React component.
- **Statuses:** `reference` (others' work, `references/`), `draft` (`drafts/`, the Figma `Drafts (scratch)` page, or a "Drafts" folder in Rive or Canva), `final` (Roy's Figma pages and the repo). Only `final` assets are committed.
- **Rights before final.** Fill in the rights column before anything becomes `final`. Free-plan output that the provider owns or watermarks (Recraft Free, Rive Free exports with the splash screen) never becomes `final` as is: rebuild it or regenerate it on a paid plan. For Draw Things, record the model and its licence.
- **One editable original per asset.** Exports and code are copies. Canva is output only, never the source for anything the site uses.

## Before sharing the repo

Run this checklist when Roy says he is ready to share. Do not run any step that rewrites history without his explicit go-ahead.

1. **Secrets and tokens:** scan for API keys, Sanity/Vercel/Figma/Webflow tokens, `.env` files. Rotate anything that was ever committed.
2. **Licensed material:** confirm no Relume Kit contents, Relume React source or Figma exports are tracked (see Relume). Check every `final` row in `docs/assets.md` has a rights entry that allows public use.
3. **Scratch and drafts:** confirm `drafts/`, `relume/`, exports and test files are untracked and not in history.
4. **Personal material:** remove personal notes, private skill excerpts and anything about other clients or employers.
5. **History:** review `git log`. Preferred approach is a **clean export**: create a fresh repo from the final tree and curate a readable history, leaving the working repo untouched. Only rewrite the existing repo's history (rebase/`git filter-repo`) if Roy asks, after a backup, and never force-push without confirming.
6. **Docs:** README, decision notes and the migration spec are accurate and current. Include a short "How this was built" section with two parts. Roy decides the final wording; Claude only checks that it is accurate.
   - **Design (Figma):** creative direction, colors, fonts, patterns, imagery and detailing are Roy's. The token system and component structure were built with Claude's help under Roy's direction. Do not describe the design system as hand-built from scratch if it was not, and do not itemize every tool used. Whatever is written must be something Roy would repeat if asked directly.
   - **Build (Webflow, DevLink, Next.js, Sanity, Vercel):** state openly that this was substantially AI-assisted, how Roy directed it (CLAUDE.md, skills, decision notes) and what Roy reviewed and verified himself.
   - **Design evidence to include:** the style guide, short notes on why each font and color was chosen, and Roy's own patterns and images. Draft-versus-final comparisons are optional and only if Roy chooses to show them.
7. **Figma file cleanup** (Roy deletes the unused Kit pages and components once the project is finished):
   - First move the Kit's Button component set (page "↳ Style Guide", node `4179:8871`) onto "Components (cauliflower)". Moving keeps its instances linked; deleting the page would leave every button as a missing-component instance.
   - Check no other Kit component is used on Roy's pages before deleting the rest (variables and text styles belong to the file, not a page, so they survive).
   - Afterwards, scan Roy's pages for instances with a missing main component, and list unused Kit variables and styles for Roy to decide on.
8. **Final check:** fresh clone, install, build, run. Check Lighthouse and accessibility. Check that links and screenshots in the README work.

## Docs to keep current

- `README.md`: what this is, the pipeline, how to run it.
- `docs/decisions/`: one short note per structural decision (context, decision, why).
- `docs/migration-spec.md`: Webflow → React/Sanity mapping.
- `docs/assets.md`: asset register (see Assets).

## Git

Commit only when Roy asks. Suggest a commit after: tokens done, styles done, each component set, style guide, each pipeline stage.

## Open items

- Fonts, colors and other decisions for stage 1
- Relume license check: read 2026-12-19 (relume.ai/legal/licensing-agreement, dated Aug 2022). Finished sites are allowed; redistributing Relume items "no matter how modified", or making editable source files available to others, is not. The public Figma Community file "Enkinerva" contains the Kit's Button set and Kit-derived variables: Roy to decide (unpublish, or rebuild those parts as his own). Nothing from the Kit is in this repo.
- Whether the Figma → token file sync round trip works
- How the README describes the AI-assisted process (Roy's call)
