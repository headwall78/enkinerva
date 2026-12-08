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
