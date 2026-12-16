# 0005: How the Webflow build feeds the Next.js app

*Status: agreed with Roy on 2026-12-04, recorded 2026-12-06 when stage 8 started.*

## Context

The design system lives in Figma: variables, text styles, and Roy's components on "Components (cauliflower)". The site has to end up as a Next.js app on Vercel, with Tailwind v4 and Sanity. There are two ways to get there: code it straight from Figma, or build it in Webflow first and export it with DevLink. Roy works fastest in the Webflow Designer, and the Webflow-to-React bridge is the skill the target role asks for.

## Decision

1. **Build in Webflow first.** Claude builds the first pass through the Webflow MCP. Roy then does the visual polish and the interactions in the Designer.
2. **Client First at page level, lean inside components.**
   - Each component has one root class (`tag_component`).
   - It gets child classes only where a child has a layout job (`tag_remove`).
   - States are Webflow component **variants** (Tag: Outline / Active / Selected), not combo classes.
   - Content is set through **props** (Tag: Text).
   - Theme modes have the same names as in Figma (`base` = Dark, `Inverse`; Roy renamed Webflow's "Dark Mode" to Inverse on 2026-12-06).
   - Every value is a Webflow variable, which Webflow outputs as a CSS custom property with the same name as the Figma code syntax (`var(--_theme---accent--primary)`).
3. **Pilot before the full build.** Start with three components, Tag, Box row and Hero cell, and take them through Webflow → DevLink → Tailwind. Build the rest only after that round trip works.
4. **DevLink is a one-time scaffold.**
   - Export once, then convert the output to Tailwind v4 classes that read the same tokens.
   - From then on the code is the source of truth. Re-syncing DevLink would overwrite those edits.
5. **Rules for which source wins:**

   | What | Source that wins |
   |---|---|
   | Visual detail and behaviour | Webflow |
   | Token names, the variant list, component boundaries | Figma |
   | Raw values in the export | Treated as wrong by default: map each one to a token, or add the token to `tokens/tokens.json` |
   | A meaningful change made in Webflow | Fed back to Figma, or noted in the process log |

6. **Exception to "Figma decides component boundaries":** a Figma variant axis that changes structure (different children, not just different styles) becomes separate components in Webflow and code.
   - Webflow variants can only change styles; every variant shares one element tree.
   - Forcing such a set into one component would mean every element in every cell, hidden per variant, and a bloated React export.
   - First case: Hero cell (2026-12-07). Figma keeps the single set for now, with the mapping noted in `docs/component-inventory.md`.
   - Desktop/Mobile size axes are different: they become breakpoint CSS, even when the mobile layout changes (Hero next up), as long as the same elements are reused.
7. **Interactive pieces become code components.** Explorer filters, the This week date logic and relative dates are written once in `.tsx` and deployed to Webflow as code components. Next.js imports the same files directly, without DevLink. That only works if Webflow and `tokens.css` use identical CSS variable names, class names are prefixed, data arrives through props, and the files are marked `'use client'`.

## Why

- **Speed:** Webflow gets a site that looks finished sooner. Each tool does the job it is best at: Figma holds the system, Webflow the visual tuning, code the behaviour and the data.
- **Clean export:** lean components with variants and props export to clean React: one component, a `variant` prop and typed content props. Stacked combo classes would export as class soup that has to be untangled by hand.
- **Low risk:** the pilot proves the round trip on three small pieces before a whole site depends on it.
- **No silent overwrites:** treating DevLink as a one-time scaffold avoids two sources of truth fighting over the same file.

## Open

- **Explorer data source:** how the explorer gets the full event list inside Webflow. Either the Sanity public API early, or sample JSON for now.

## Amendment, 2026-12-15: Figma straight to code; Webflow stays a pilot and the token source

*Decided by Roy. The original decision above is kept as the record of the plan.*

### What the pilot found (2026-12-06 to 12-07)

Tag, Date box, Box row and Hero next up went through the full round trip (Webflow → DevLink → Tailwind), and the rest of the hero was built in Webflow and code side by side. The round trip worked, but it showed where Webflow and DevLink get in the way of this site:

- **DevLink exports only each variable's default value,** not its Webflow modes, so mobile type and spacing were missing.
- **DevLink exported six stale line heights** (Webflow's top-level value disagrees with its per-mode value).
- **A variant on a parent component doesn't reach a nested component** (Box row's highlight never reached its Date box).
- **Webflow's API mangles `var()` inside background images,** so the line patterns could only be built in code.
- **Webflow can't restyle a child when its parent is hovered,** which the row hover design needs.

### Decision

1. **Components and pages are built from Figma straight into Next.js and Tailwind.** Since 2026-12-09 (event pages, navigation, events list), no Webflow step comes first.
2. **Webflow stays as the pilot and the token source.** Its variables hold the complete set, including line height, letter spacing and font weight, which Figma can't hold as variables. `tokens/tokens.json` is still read from Webflow's per-mode values and checked against Figma (decision 0006).
3. **The Webflow components lab is not kept in step with the code.** It stays as it was at the end of the pilot, as the record of the experiment.

### Why

- The pilot's problems are structural (modes, nested variants, patterns, parent hover), not one-off bugs, so a Webflow-first build would keep paying for them on every component.
- Building from Figma to code kept one source for structure (Figma) and one for behaviour and data (code), with nothing to sync between them.
- What the pilot taught is already in the code: tokens generated with every mode (decision 0006), highlights passed down as props, and patterns as CSS utilities.

### Trade-off

There is no live Webflow version of the site. The Webflow skills shown are the token setup, Client-First components with variants and props, and the DevLink round trip, not a finished Webflow site.

### What changes above

Point 1 ("Build in Webflow first") and the "Webflow wins on visual detail and behaviour" row no longer apply: Figma wins on visual detail, and code on behaviour. Points 2 and 6 still describe how the pilot components were built. Point 7 (sharing interactive pieces with Webflow as code components) is on hold, since no Webflow version of the site is being built.
