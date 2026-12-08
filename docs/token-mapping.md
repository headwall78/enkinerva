# Token mapping: Figma → Webflow (Client-First v3)

**Status: applied to Webflow (2026-12-06).** The `nuckelavee` site now uses these names and values. The Figma variable renames were done on 2026-12-06 (74 variables, names only). The merges, deletions and new variables are still to do.

Source: Figma working file (5 collections, read 2026-12-06) and the `nuckelavee` Webflow site (Client-First v3 starter, 5 collections).

## Rules

1. **One vocabulary, v3's names.** Webflow uses Client-First v3 names (`Text/primary`, `Spacing/medium`). The Figma variables get renamed to the same names. Renaming in Figma keeps every binding, because bindings point at the variable's ID, not its name.
2. **Collections line up one to one:** Primitives → Base, Color Schemes → Theme, Typography → Typography, Spacing & Sizing → Layout + Sizes, UI Styles → Sizes.
3. **Units:** Figma px ÷ 16 = Webflow rem (16px = 1rem). Exception: stroke widths stay in px, because 1px and 2px rules can blur or vanish when rem values round.
4. **Breakpoint modes:** Figma has Desktop and Mobile; v3 has Desktop, Tablet and Mobile Landscape. Tablet takes the Desktop values. Mobile Landscape takes the Mobile values and also covers portrait.
5. **Theme modes:** v3's base mode is our **Dark** (navy). v3's "Dark Mode" is renamed **Inverse** (cream), and the `theme-dark` utility class becomes `theme-inverse`.
6. **Primitives are named after the style guide**, not a numbered grey scale: navy, light-navy, cream and so on. Roy's call: the site uses these few colours and no in-between shades, so the names should match what is on the style guide board.
7. **Starter leftovers** are deleted once nothing references them.

## Base (primitives)

| Figma (Primitives) | Value | Webflow Base | Note |
|---|---|---|---|
| Color/White | #ffffff | Neutral/white | kept |
| Color/Neutral Lightest | #f7e1c6 | Neutral/cream | new |
| Color/Neutral Lighter | #d0c1ad | Neutral/cream-muted | was starter neutral-lighter |
| Color/Neutral Dark | #464e53 | Neutral/navy-muted | was starter neutral-dark |
| Color/Neutral Darker | #2e3b44 | Neutral/light-navy | was starter neutral |
| Color/Neutral Darkest | #1f2e3a | Neutral/navy | was starter black, so existing references carry over |
| Color/Neutral Light, Neutral | #a59d91, #71726f | not migrated | deleted 2026-12-06 after the wireframe redo |
| Color/Green + Color/Green Text | #00a276, #00b987 | Brand/green (#00b987) | **merged** at #00b987: passes 4.5:1 on both navy and light navy (5.49 and 4.54); #00a276 failed on light navy |
| Color/Peach | #f68962 | Brand/peach | |
| Color/Deep Teal | #13433a | Brand/deep-teal | |
| Color/Button + Color/Red | #bd331c, #bf291f | Brand/red (#bd331c) | **merged**: two shades apart, one red is enough |
| Color/Navy | #293950 | not migrated | **delete** in Figma: no Theme variable used it |
| Opacity/White 5–60, Opacity/Neutral Darkest 5–60 (17) | alpha | not migrated | Relume leftovers; check unused, then delete |
| (starter) Brand/blue, Others/green-*, yellow-*, red-* | | **deleted** | |
| Font Family/Heading | IBM Plex Mono | Font Family/heading | v3 keeps families in Base |
| Font Family/Body | Courier Prime | Font Family/body | |
| Font Style/Heading | SemiBold | Font Weight/semi-bold (600) | exists |
| Font Style/Body, Body Bold | Regular, Bold | Font Weight/normal (400), bold (700) | exist |
| Text styles (percent, hard-coded) | | Line Height/*, Letter Spacing/* | see "Line height and letter spacing" below: Webflow only, not variables in Figma |

## Theme (semantic colour, modes: Dark / Inverse)

Every Theme variable points at a Base variable; none holds a raw hex value.

| Figma (Color Scheme 1/…) | Dark | Inverse | Webflow Theme |
|---|---|---|---|
| Background | navy | cream | Background/primary |
| Foreground | light-navy | cream-muted | Background/secondary |
| Background Alt | deep-teal | peach | Background/alternate |
| Text | cream | navy | Text/primary |
| Text Secondary | cream-muted | navy-muted | Text/secondary |
| (none) | navy | cream | Text/alternate (text on an inverted block) |
| Border | cream-muted | navy | Border/primary |
| (none) | green | deep-teal | Border/secondary |
| (none) | cream-muted | cream | **new** Border/accent-alternate (added 2026-12-07): the border around a highlighted Date box. Same as Border/primary in Dark, so nothing shows at rest; turns cream when the row inverts on hover, so the Deep Teal box keeps its cream border (decision 0004). In code and Webflow it is drawn as a 2px outer shadow over the row's own border plus the box's right border, so the box doesn't change size. STROKE_COLOR scope |
| Accent | green | deep-teal | **new** Accent/primary: also the green label and marker colour (eyebrows, breadcrumbs, date tops, status dot, active tag); scopes include TEXT_FILL |
| Accent Alt | peach | deep-teal | **new** Accent/alternate |
| Button | red | red | Button Primary/background |
| Button Text | cream | cream | Button Primary/text |
| (none) | deep-teal | deep-teal | Button Primary/background-hover (Roy's choice) |
| (none) | cream / transparent / light-navy | navy / transparent / cream-muted | Button Secondary/text, background, background-hover |
| (none) | cream, green | navy, deep-teal | Link/primary, Link/secondary |
| Status Positive | green | deep-teal | System/success-background |
| (none) | navy | cream | System/success-text: text **on** success-background (v3 pairing; 5.4:1 and 8.7:1) |
| (none) | peach / navy | peach / navy | System/error-background / error-text (navy on peach, like warning; red stays action-only, decision 0004) |
| (none) | peach / navy | peach / navy | System/warning-background / warning-text |
| (none) | green | deep-teal | System/focus-state |
| (none) | peach / navy | peach / navy | System/selection-background / selection-text |

## Typography (modes: Desktop / Tablet = Desktop / Mobile Landscape = Mobile)

| Figma (Text Sizes/…) | Desktop | Mobile | Webflow Typography |
|---|---|---|---|
| Heading 1 | 56 (3.5rem) | 40 (2.5rem) | H1/h1-font-size |
| Heading 2 | 48 (3rem) | 36 (2.25rem) | H2/h2-font-size |
| Heading 3 | 40 (2.5rem) | 32 (2rem) | H3/h3-font-size |
| Heading 4 | 32 (2rem) | 24 (1.5rem) | H4/h4-font-size |
| Heading 5 | 24 (1.5rem) | 20 (1.25rem) | H5/h5-font-size |
| Heading 6 | 20 (1.25rem) | 18 (1.125rem) | H6/h6-font-size |
| Text Large | 20 | 18 | Font Size/large |
| Text Medium | 18 | 16 | Font Size/medium |
| Text Regular | 16 | 16 | Font Size/regular (and Body/body-font-size) |
| Text Small | 14 | 14 | Font Size/small |
| Text Tiny | 12 | 12 | Font Size/tiny |
| Label | 11 | 11 | **new** Font Size/label |
| Label Small | 9 | 9 | **new** Font Size/label-small |
| Display | 240 (15rem) | 112 (7rem) | **new** Font Size/display |

Each H1–H6 weight points at Base `semi-bold`, and the font family at `heading`. Line heights and letter spacing: see the next section.

### Line height and letter spacing

**Figma keeps these as percentages inside the text styles. They are not variables.** Tested 2026-12-06: when a variable is bound to line height or letter spacing, Figma reads its value as **pixels** (a bound 1.6 becomes 1.6px), so a unitless or percent scale cannot be bound. The text styles are the source of truth; Webflow's Base mirrors them as unitless numbers and em values.

| Figma text styles | Webflow Base | Used by (Webflow Typography alias) |
|---|---|---|
| 90% (Display) | Line Height/xsmall 0.9 (new) | none yet |
| 120% (H1, H2, H3) | Line Height/small 1.2 (was 1.1) | H1, H2, H3 |
| 130% (H4, Label, Label Small) | Line Height/medium 1.3 (was 1.2) | H4 |
| 140% (H5, H6) | Line Height/large 1.4 (unchanged) | H5, H6 |
| 150% (Tagline) | Line Height/xlarge 1.5 (unchanged) | none now (was H5, H6, body) |
| 160% (all body text) | Line Height/xxlarge 1.6 (new) | Body |
| -4% (Display) | Letter Spacing/tighter -0.04em (was -0.02) | none yet |
| 0% (everything else) | Letter Spacing/default 0 (unchanged) | |
| +8% (Label, Label Small) | Letter Spacing/wider 0.08em (was 0.02) | none yet |

Webflow's `tight` (-0.01em) and `wide` (0.01em) are starter values nothing uses; left in place. Display, Label and Tagline have no Typography alias in Webflow yet; they get one when those styles are built there.

## Layout (spacing, modes as above)

The two spacing scales match by value almost exactly; only the names differ, so Figma is renamed to v3's names.

| Figma (Spacing/…) | px | Webflow Layout | rem |
|---|---|---|---|
| spacing-tiny | 2 | **new** Spacing/xxxtiny | 0.125 |
| spacing-xxsmall | 4 | Spacing/xxtiny | 0.25 |
| spacing-xsmall | 8 | Spacing/xtiny | 0.5 |
| spacing-xsmall-plus | 12 | Spacing/tiny | 0.75 |
| spacing-small | 16 | Spacing/xxsmall | 1 |
| (none) | 20 | Spacing/xsmall | 1.25: Webflow only, not on our scale (avoid) |
| spacing-small-plus | 24 | Spacing/small | 1.5 |
| spacing-medium | 32 | Spacing/medium | 2 |
| spacing-large | 48 | Spacing/large | 3 |
| spacing-xlarge | 64 | Spacing/xlarge | 4 |
| spacing-xxlarge | 80 | Spacing/xxlarge | 5 |
| spacing-huge | 96 | Spacing/huge | 6 |
| spacing-xhuge | 128 | Spacing/xhuge | 8 |
| spacing-xxhuge | 192 | Spacing/xxhuge | 12 |

**Responsive spacing:** v3's own shrink values are kept (for example, medium goes 2 → 1.5 → 1.25rem from desktop to mobile). Roy chose shrinking; the Figma Mobile mode gets the same values when the Figma variables are renamed.

| Figma | Desktop | Mobile | Webflow Layout |
|---|---|---|---|
| Page Padding/padding-global | 64 | 20 | Spacing/global-padding (4rem / 4rem / 1.25rem) |
| Section Padding/padding-section-large | 112 | 64 | Section Padding/large |
| Section Padding/padding-section-medium | 80 | 48 | Section Padding/medium |
| Section Padding/padding-section-small | 48 | 32 | Section Padding/small |

## Sizes

| Figma | px | Webflow Sizes | Note |
|---|---|---|---|
| Container/container-large | 1280 | Container/large (80rem) | same |
| Container/container-medium | 1024 | Container/medium (64rem) | same |
| Container/container-small | 768 | Container/small (48rem) | same |
| Max Width/max-width-xxlarge | 1280 | Max Width/xxlarge | same |
| Max Width/max-width-xlarge | 1024 | Max Width/xlarge | same |
| Max Width/max-width-large | 768 | Max Width/large | same |
| Max Width/max-width-medium | 560 | Max Width/medium | 32rem → **35rem** |
| Max Width/max-width-small | 480 | Max Width/small | 20rem → **30rem** |
| Max Width/max-width-xsmall | 400 | Max Width/xsmall | 16rem → **25rem** |
| Max Width/max-width-xxsmall | 320 | Max Width/xxsmall | 12rem → **20rem** |
| Radius/Small, Medium, Large | 0 | Border Radius/small, medium, large | all 0 |
| Stroke/Border Width | 2 | **new** Border Width/default | 2px |
| Stroke/Divider Width | 1 | **new** Border Width/divider | 1px |
| Shell/top-bar-height 70, Shell/rail-width 98, Shell/list-width 420 | 70 / 98 / 420 | **new** Shell/top-bar-height, Shell/rail-width, Shell/list-width | 4.375rem, 6.125rem, 26.25rem. Outer sizes including the 2px border (inside stroke): the rail is 96px of items + 2px, the list column 418 + 2, the top bar 68 + 2. Same in both modes (mobile has no rail or list column) |
| (none) | | Focus/*, Icon/*, Grid Columns/* | keep starter values for now |

## Still to do

1. **Webflow, by hand in the Designer** (no MCP action for these): rename the Theme mode "Dark Mode" to "Inverse"; add IBM Plex Mono and Courier Prime to the site fonts; rename the `theme-dark` utility class to `theme-inverse`.
2. **Figma:** done 2026-12-06: variables renamed (74), Green Text merged into Brand/green (#00b987), Color/Button into Brand/red (#bd331c), Color/Navy and the 17 opacity variables deleted (Roy deleted the opacity ones), Spacing Mobile mode set to v3's shrink values (medium 20, large 24, xlarge 32, xxlarge 48, huge 64, xhuge 80, xxhuge 96; global-padding and section padding already matched). The style guide's `08 Spacing` board text was updated to the new names and Mobile values. **Wireframes redone 2026-12-06:** the form wireframes had been built in raw primitives and two off-system greys (Neutral Light #a59d91, Neutral #71726f). All 401 nodes on the Wireframes page now bind Theme variables by role (Background/primary and secondary, Text/primary and secondary, Border/primary, Button Primary/*, Accent/primary for the active rail item and checked boxes, System/focus-state for the focused field, System/error-* for the error summary). No mode is set, so they render in Dark like the Design page. The two greys were then deleted; nothing on Roy's pages or in any alias used them. Kit pages that still pointed at them keep the last raw value, which does not matter because those pages will be deleted.
3. ~~Line heights and letter spacing~~ done 2026-12-06 (Webflow Base and Typography aliases; Figma stays percent in the styles).
4. ~~Shell sizes~~ done 2026-12-06 (Figma Spacing & Sizing and Webflow Sizes). Not yet tokens: mobile header (58) and mobile tab bar (82). Binding the sizes to the Top bar, Rail and List column components belongs to the used-components pass (stage 7b).
5. ~~Code syntax~~ decided and done 2026-12-06: **v3 names.** Every Figma variable's WEB code syntax is now the CSS name Webflow generates for the same variable, so the three tools use one vocabulary: Base is `var(--group--name)` (`var(--neutral--navy)`, `var(--font-weight--semi-bold)`), everything else is `var(--_collection---group--name)` (`var(--_theme---background--primary)`, `var(--_layout---spacing--medium)`, `var(--_typography---h1--h1-font-size)`, `var(--_sizes---shell--rail-width)`). This replaced the Relume/Tailwind names (`--color-scheme-background`, `--text-h1`), so the Relume React preset's names will not match; the Tailwind `@theme` file should map to these. Tailwind v4 only generates utilities for variables in its namespaces (`--color-*`, `--text-*`, `--spacing-*`), so `@theme` will need entries like `--color-background-primary: var(--_theme---background--primary)`.
6. ~~New Theme variables~~ done 2026-12-06: the 14 missing variables were added to Figma Color Schemes (Text/alternate, Border/secondary, Button Primary/background-hover, Button Secondary x3, Link x2, System warning x2, error-text, focus-state, selection x2), aliasing Base in Dark and Inverse exactly as Webflow has them. Figma Color Schemes now has 27 variables, matching Webflow's Theme. Also added the primitive `Neutral/transparent` (Button Secondary/background aliases it; it matches Webflow's Base). Scopes: text roles TEXT_FILL + SHAPE_FILL, fills and button backgrounds FRAME_FILL + SHAPE_FILL + STROKE_COLOR, borders and focus STROKE_COLOR; code syntax follows item 5.
7. ~~System colour pairs~~ fixed 2026-12-06 (Roy's call). In v3, each System `*-text` is the text that sits on its `*-background`. The old values made success text green on a green box (invisible) and error text peach or red on a red box. Now success is Green/Deep Teal with Navy/Cream text, and error is Peach with Navy text. Because the design used `System/success-text` and `success-background` as its general green (about 230 bindings on Roy's pages: 27 in components, 45 on Design, 15 on the style guide, 144 in Drafts), those bindings were moved to `Accent/primary` first. Screenshots before and after were identical. A standalone peach error message on the page has no variable yet; deferred (Roy, 2026-12-06), decide when designing form feedback.

## Components

**Button (kit set `4179:8871`), 2026-12-06.** Colours now come only from Theme button and link tokens. Primary was already on `Button Primary/background` and `/text`. Secondary (border, text, icon) and Tertiary moved from `Text/primary` to `Button Secondary/text`, Secondary got a fill bound to `Button Secondary/background` (transparent), and Link moved to `Link/primary`. Same values in both modes, so nothing changed visually (screenshots identical). Only the 28 `Alternate=False` variants were touched. Roy's pages use Primary (24 instances), Secondary in both sizes (40) and Link with a trailing icon (2); nothing uses Tertiary or `Alternate=True`.

**Alternate axis removed** (Roy's call, 2026-12-06): the 28 `Alternate=True` variants were deleted and the remaining 28 renamed without it, because Inverse mode already does that job. No instance on Roy's five pages used them; the Design frames and the style guide screenshot identically afterwards.

Hover lives in Webflow and code only for now (Roy, 2026-12-06). `Button Primary/background-hover` and `Button Secondary/background-hover` exist in Figma so the names and values stay in sync, but no Figma variant uses them. A Figma hover variant can be added later if a prototype needs it.


### Spacing and size bindings (2026-12-06)

Only the kit Button and Roy's own components (page "Components (cauliflower)") are used, so this is the whole list. Almost everything was already bound; the remaining typed-in values were:

- Bound: Tag (Active) gap 6 → `Spacing/xtiny` (8, Roy's choice, a small visible change); Date box gap → `Spacing/xxxtiny` (2); Detail footer row gap → `Spacing/tiny` (12).
- Shell sizes bound: Top bar height → `Shell/top-bar-height` (the frame was switched from hug to fixed so the variable controls it; still 70), Rail width → `Shell/rail-width`, List row Desktop variants width → `Shell/list-width`. On the Design page, Top bar, Rail and List row instances inherit these bindings; the 15 page-level `List column` frames were bound to `Shell/list-width` directly (they are layout frames, not components). Values unchanged.
- Date box widths stay typed in (Roy, 2026-12-07): 112 desktop, 72 mobile (7rem / 4.5rem in Webflow). Only this one component uses them, so a token would not earn its place; the React component holds the values.
- Left typed in on purpose: Facts grid gap −2 (overlaps 2px borders so cells don't double up; geometry, not spacing), the 98px Hero cell label tab (it hugs its text; the match with the rail width is a coincidence), and stroke widths on icons and pattern drawings (hatch lines, image and pattern placeholders). Border widths on real borders were already bound to `Border Width/*`.
- Radius: nothing typed in. All three `Border Radius/*` are 0, so the square corners already come from tokens.
