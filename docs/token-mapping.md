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
| Color/Neutral Light, Neutral | #a59d91, #71726f | not migrated | check they are unused in Figma, then delete |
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
| (none) | | Line Height/*, Letter Spacing/* | still to read from the Figma text styles |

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
| Accent | green | deep-teal | **new** Accent/primary |
| Accent Alt | peach | deep-teal | **new** Accent/alternate |
| Button | red | red | Button Primary/background |
| Button Text | cream | cream | Button Primary/text |
| (none) | deep-teal | deep-teal | Button Primary/background-hover (Roy's choice) |
| (none) | cream / transparent / light-navy | navy / transparent / cream-muted | Button Secondary/text, background, background-hover |
| (none) | cream, green | navy, deep-teal | Link/primary, Link/secondary |
| Status Positive, Status Positive Text | green | deep-teal | System/success-background, success-text |
| Status Negative | red | red | System/error-background |
| (none) | peach | red | System/error-text (peach on navy, decision 0004) |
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

Each H1–H6 weight points at Base `semi-bold`, and the font family at `heading`. Line heights and letter spacing come from the Figma text styles (to read).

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
| (none) | | **new** Shell/top-bar-height, Shell/rail-width, Shell/list-width | values to read from the Design page |
| (none) | | Focus/*, Icon/*, Grid Columns/* | keep starter values for now |

## Still to do

1. **Webflow, by hand in the Designer** (no MCP action for these): rename the Theme mode "Dark Mode" to "Inverse"; add IBM Plex Mono and Courier Prime to the site fonts; rename the `theme-dark` utility class to `theme-inverse`.
2. **Figma:** done 2026-12-06: variables renamed (74), Green Text merged into Brand/green (#00b987), Color/Button into Brand/red (#bd331c), Color/Navy and the 17 opacity variables deleted (Roy deleted the opacity ones), Spacing Mobile mode set to v3's shrink values (medium 20, large 24, xlarge 32, xxlarge 48, huge 64, xhuge 80, xxhuge 96; global-padding and section padding already matched). The style guide's `08 Spacing` board text was updated to the new names and Mobile values. **Deferred:** Neutral Light and Neutral (#a59d91, #71726f) are still bound on the Wireframes page (57 and 64 nodes: form-field borders, placeholder text, rules). Those form wireframes were built in off-system greys after the design system was mostly set. Roy's decision: redo them later in the real design system colours (not now), then delete the two neutrals.
3. Line heights and letter spacing from the Figma text styles.
4. Shell sizes (top-bar-height, rail-width, list-width) from the Design page.
