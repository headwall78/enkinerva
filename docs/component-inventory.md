# Component inventory

*Status: proposal for Roy's approval, 2026-12-03. Built from the Stage 7 drafts (desktop explorer, hero #1, detail pages, About, topic, empty states, mobile).*

## Why this list exists

The drafts are built from loose frames. Before the Webflow build, every repeated piece becomes one Figma component, built only from tokens. Each Figma component then becomes **one Webflow component** in Stage 8 (same name, Client First classes), and DevLink exports those Webflow components to React in Stage 9. Figma components are not exported directly; they are the blueprint that keeps Figma, Webflow and code in step.

**Rules for the list**

- One component per job, with variants for states and surfaces, not near-duplicates (roy-design-taste: one component with a variant property).
- Smallest pieces first: foundations, then atoms, molecules, organisms. Larger components nest smaller ones, so a change in a chip reaches every card that uses it.
- Variants only where the drafts actually differ. A variant nobody uses is not built.
- Every text that comes from the CMS is a text property, named after its data-model field, so the mapping to Webflow CMS and Sanity is visible in Figma.

**Naming across the three places**

| Figma | Webflow (Client First) | React (DevLink / Next.js) |
|---|---|---|
| `List row` | `list-row_component`, `list-row_date`, `list-row_title` | `ListRow` |

The same pattern holds for every row below.

## 0. Foundations (tokens and styles, not components)

| Item | What | Used by |
|---|---|---|
| Text style `Label/Default` | IBM Plex Mono Medium, 11px, uppercase, 8% tracking (currently set by hand on every label) | Eyebrows, section headers, tags, facts |
| Text style `Label/Small` | Same at 9–10px | Mobile tab bar, mobile facts |
| Text style `Display` + `Font Size/Display` variable | 200–300px desktop, smaller in Mobile mode | Poster wordmark, 404 |
| Icon set | Lucide icons: calendar, users, map-pin, building-2, book-open, search, info, arrow-right, arrow-left, arrow-up-right, x, plus, minus. Replaces the hand-drawn placeholders. Lucide is open source (ISC licence). | Rail, tab bar, inputs, links |
| Patterns | Roy's patterns, once made. Until then the placeholder line patterns stay inside the Pattern tile component only. | Pattern tiles, rail, top bar, strips |

## 1. Atoms

| # | Component | Variants | Properties (CMS field where it applies) | Where in the drafts |
|---|---|---|---|---|
| 1 | **Button** (Kit, done) | Style, Small, Icon position (Alternate removed 2026-12-06: Inverse mode does that job) | Label (text property, added 2026-12-06), Icon | Everywhere |
| 2 | **Icon** | Name (13 icons) | – | Rail, tab bar, search, links |
| 3 | **Tag** | Style: Outline (Default, Hover), Active (green filter, with ×), Selected (cream fill). Solid was folded into Selected (they looked the same); only Active is removable | Text (`topics`, `angle`, `kind`) | Topic chips, filter chips, row tags, kind chips, title chips. In code, linked topic chips are one shared part, `TagLinks` |
| 4 | **Label tab** | Surface: Background, Peach | Text | Text on patterns and images ("Image 01", the rail wordmark style, top bar brand/status) |
| 5 | **Date box** | Highlight: off/on (Peach) · Size: Desktop (112), Compact (72) | Top (`startDate` month, weekday or kind), Main (day or index) | All box rows |

## 2. Molecules

| # | Component | Variants | Properties | Where |
|---|---|---|---|---|
| 6 | **Accent tile** | Preset: Teal fine, Peach bold, Panel medium, Peach fine, Green medium, Hairline | Border (boolean, on by default) | Small decorative nuggets in leftover grid spaces (see below) |
| 7 | **Rail item** (exists as draft) | State: Default, Hover, Selected | Icon, Label | Desktop rail |
| 8 | **Tab item** | State: Default, Selected | Icon, Label | Mobile tab bar |
| 9 | **List row** (exists as draft) | State: Default, Hover, Selected · Size: Desktop, Mobile | `name`, `startDate`, place, `angle` tag | Explorer list. In lists that mix collections (topic pages) the `kind` is a green label above the name and there is no date |
| 10 | **Box row** | Size: Desktop, Mobile · Highlight | `name`, meta line, Date box content, arrow | More like this, This week, Next up, Start here |
| 11 | **Group heading** | State: Open, Closed | Title (month, kind, area), count | List column, topic list, mobile sticky headings |
| 12 | **Section header** | Style: Default, Band (Peach bold lines, title on a navy tab; the closing section of each page, see 0004 amendment). Right label is a toggle, not a variant | Title, right label (Default only) | Every detail-panel section |
| 13 | **Fact** | Content: Filled, Empty (added 2026-12-06: the Hairline accent tile fills the cell when the field has no value) | Label, value (one data-model field each) | Facts grids (desktop 4 columns, mobile 2) |
| 14 | **Card** | Surface: Background, Foreground, Deep Teal · State: Default, Hover | Eyebrow, title (a reference's `name`), meta | Where and who, Featured, topic counts. In code a Card is a link, or a button when pressing it acts on the same page ("View →" on a topic count) |
| 15 | **Callout** | Tone: Deep Teal (cream border), Foreground, Peach (navy text) | Eyebrow, text (`whyListed`, `testedNote`, the About test) | Company, Resource, About |
| 16 | **Index row** | State: Default, Hover, Selected | Number, title, count | About contents, hero index |
| 17 | **Search bar** | Size: Desktop, Mobile | Placeholder, Filters button | List column. In code: `SearchField`, small in the lists and large on the search page (no Figma frame); no Filters button until the panel is designed |
| 18 | **Pattern tile** | Pattern: Lines up, Lines down, Stripes, Grid, Image placeholder (Foreground surface only until Roy's patterns exist) | Label tab text | Hero cells, empty states, image placeholders, map |
| 19 | **Empty state** | – | Tag, heading, body, actions slot | No results, no filter matches, no upcoming events |

## 3. Organisms

| # | Component | Variants | Contains | Where |
|---|---|---|---|---|
| 20 | **Top bar** | – | Pattern, Label tab (brand), status | Desktop, every page |
| 21 | **Rail** | Selected item (via Rail item states) | Rail items, pattern panel with wordmark | Desktop |
| 22 | **Mobile header** | Type: Default, Detail (back arrow + URL) | Logo, icon buttons | Mobile |
| 23 | **Mobile tab bar** | – | 5 Tab items, safe-area padding | Mobile |
| 24 | **Detail header** | – | Breadcrumb, URL, title, summary | Every detail page, About, topic |
| 25 | **Facts grid** | Columns: 4, 2 | 8 Facts; the first fact sits on `Background Alt` (Deep Teal), the last (Last checked) on `Accent Alt` (Peach) with navy text | Detail pages |
| 26 | **Detail footer** | – | Last checked (`lastChecked`), Official site (`website`), Report a change | Detail pages |
| 27 | **Hero cell** | Cell: Intro, Image, Pattern, Stat, Next up, Index, Scroll strip · Size: Desktop, Mobile (no mobile Index) | Atoms above | Hero #1 desktop and compact mobile. **Split in Webflow and code** (Roy, 2026-12-07; Figma stays one set for now): Hero intro, Hero media (Image and Pattern as two variants), Hero stat, Hero next up, Hero index, Scroll strip. See decision 0005 |
| 28 | **Footer** | Size: Desktop (full page width, poster stretches), Mobile (compact) | Poster (Hairline tile with Accent lines, wordmark on a tab), two link columns, Peach fine tile, base line with "Back to top" | End of every scrolling page, full width under the rail, list and detail columns on desktop; above the tab bar on mobile. Roy's design (footer D, 2026-12-04) |

## 4. Forms (added 2026-12-04, from the Stage 7 form wireframes)

| # | Component | Variants | Properties | Where |
|---|---|---|---|---|
| 29 | **Text field** | Lines: Single, Multi (text area) · State: Default, Focused, Filled, Error | Text | Inside Form field |
| 30 | **Form field** | Lines: Single, Multi | Label, Optional (shows "(optional)"), Helper + Show helper, Error + Show error; nested Text field exposed | Suggest an entry, Report a change |
| 31 | **Checkbox** | State: Unchecked, Checked | Label | "What's out of date?", "Mention me" |
| 32 | **Form message** | – | Eyebrow, Body | Error summary at the top of a form after a failed send |

- One-of-many choices ("What is it?") reuse **Tag** (Outline / Selected) as chips; in code they are a radio group.
- **Focused** is a green border (green marks where you are). **Error** is a Peach border plus a "!" message. Status Negative (`#BF291F`) is only 2.35:1 on the navy background, under the 3:1 minimum for borders, and red already means action. Peach (5.74:1) is the lighter red.
- Optional fields are labelled "(optional)" instead of starring required ones. The send button is never disabled; errors show on submit.
- Field text is 16px so phones don't zoom in when a field gets focus.
- There is no success tone: success is the thank-you state that replaces the form.

## Content fields (stage 7b, 2026-12-06)

Each component's Figma description ends with its content mapping; this table is the same information in one place. Property names stay readable ("Name", "Meta") because they are what an editor sees in Webflow; the mapping to data-model fields lives here and in the descriptions. Fixed copy (button labels, section titles, the footer links) is not a CMS field.

| Component | Property → data-model field |
|---|---|
| List row | Name → `name`; Date top / main → `startDate` (month, day); Meta → place · `area`; Angle tag → `angle` |
| Box row | Name → `name`; Date box → `startDate`, or index + `kind` when undated; Meta → see "Box row meta order" below |
| Date box | Top → `startDate` month, weekday or `kind`; Main → day or index number |
| Tag | Text → a `topics` name, `angle` or `kind` |
| Card | Eyebrow → relationship label (fixed) / referenced collection; Title → referenced `name`; Meta → one line from the referenced entry (Place neighbourhood or `summary`, Event dates · `area`, Group `frequency`, Company `whyListed` or `siteNotes`, Resource `summary`) |
| Callout | Text → `whyListed` (Company), `testedNote` (Resource), or fixed About copy |
| Detail header | Breadcrumb → collection / `kind`; URL → `slug`; Title → `name`; Summary → `summary` |
| Facts grid / Fact | Label → field name; Value → field content. An empty field uses Content=Empty (Hairline tile, border kept) instead of a blank, a dash or a hidden cell, so the grid stays even. Per collection, see below |
| Detail footer | Last checked → `lastChecked`; Thanks to → `thanksTo` (hidden when empty; not in Figma); Official site → `website` (hidden when empty) |
| Group heading | Title → group value (month, `kind` or `area`); Count → entries in the group |
| Index row | Title → section or `kind`; Count → number of entries |
| Hero cell | Next up → next Event (`startDate`, `name`, place); Stat → a live count |
| Top bar | Status → site-level last checked date |
| Search bar | Placeholder → current collection name, or an example on the search page; matching rules in `src/lib/search.ts` (decision 0002 amendment) |
| Button | Label → fixed copy per placement; the link target is a CMS link field (`ticketUrl`, `joinUrl`, `careersUrl`, `website`) |
| Form field, Checkbox, Form message | User input for the Suggest and Report forms, not CMS content |

**Box row meta order** (Roy, 2026-12-06). Always *what or when · where · cost*, joined with " · ", and never repeating what the Date box already shows. "Online" fills the where slot for online entries.

| Collection | Meta |
|---|---|
| Event | `kind` · venue or `neighborhood` · `cost` |
| Group on a date (This week, Next meetup) | time · `neighborhood` · `cost` |
| Group, undated | `frequency` · `neighborhood` · `cost` |
| Place | `neighborhood` · `cost` |
| Company | `neighborhood` · `size` · `workStyle` |
| Resource | `pricing` · `angle` |

**Facts per collection** (eight each, in grid order):

| Collection | Facts |
|---|---|
| Event | Date (`startDate`–`endDate`), Where (`venue` or `venueText`), Cost, Angle, Format, Organizer (`organizerGroup` / `organizerCompany`), Area, Last checked |
| Group | Kind, Frequency, Format, Cost, Angle, Usually meets (`usualPlace`), Area, Last checked |
| Place | Kind, Neighborhood, Cost, Area, Laptop-friendly, Hosts events, Nearest transit, Last checked |
| Company | Kind, Size, Work style, Area, Site stack, Signals, Careers (`careersUrl`), Last checked |
| Resource | Kind, Pricing, Author, Angle, Works with, Area, Tested (`testedOn`), Last checked |

## Not components (layout, built per page)

The explorer's three-column shell, the hero grid, and the mobile screens are page layouts, built in Webflow with Client First structure classes, not as components. Page-specific one-offs (the 404's giant number, the poster wordmark) stay on their page.

## Build order

1. Foundations: label styles, Display size, Lucide icons.
2. Atoms 2–6, then molecules 7–19, each checked on a showcase frame.
3. Organisms 20–27.
4. Rebuild the drafts into a clean **Design** page from these components (the drafts stay on `Drafts (scratch)` as reference).
5. Stage 5 style guide, now that the system is settled.

About 32 components plus the Kit Button, with roughly 75 variants in total (the four form components were added after Stage 7).

## Decisions (Roy, 2026-12-03)

- **Index row stays.** Its two uses (hero index, About contents) are prominent, and folding it into Box row or Group heading would only add variants to those.
- **Indicator is cut.** The green selection bar is part of the Selected state inside Rail item, List row, Tab item and Index row.
- **Hover (cream inversion via the `Inverse` mode) applies to anything that links somewhere:** Rail item, List row, Box row, Card, Index row. Non-link pieces (Fact, Callout, Section header) have no hover.
- **Accent tiles:** small coloured tiles with diagonal lines in different directions and weights, placed in leftover spaces of the grid. See below.

## Accent tiles: rules that keep them organized

A curated set of presets (not free combinations), so every tile is one that was designed to sit with the others. Roy kept six of the eight proposed (dropped: Coral stripes on navy, Peach verticals on Deep Teal). Presets have descriptive names because they become Webflow classes (`accent-tile_peach-bold`).

| Preset | Surface | Lines |
|---|---|---|
| Teal fine | Deep Teal | cream ↗, 1px every 10px, 30% |
| Peach bold | Peach | navy ↘, 3px every 14px |
| Panel medium | Foreground | Border colour ↗, 2px every 12px, 50% |
| Peach fine | Peach | navy ↗, 1px every 8px, 80% (was Coral fine; Coral removed 2026-12-04) |
| Green medium | Background | green ↘, 2px every 16px, 70% |
| Hairline | Background | Border colour ↘, 1px every 6px, 35% |

- **Only in leftover space the layout already creates:** the rail panel, the space under a short list, an odd cell in a grid, the margin beside a narrow text column, strips between sections. Never in place of content.
- **Snapped to the grid:** full cells or whole spacing steps, with the same 2px rules as everything else.
- **At most two in view at once, never touching another colour-blocked cell.** They count toward the 10% loud-accent share in decision 0004.
- **Text never sits directly on one.** If a tile carries a label, it sits on a Label tab.
- **Border where a bordered thing would be** (Roy, 2026-12-06). Accent tile has a Border property (on by default): a 2px `Border/primary` line at `Border Width/default`, the same as cards and cells. Keep it on when the tile stands in for a cell, card or panel (Footer poster and corner). Turn it off when the surrounding layout already draws that line (Fact Content=Empty, whose cell has its own border; hero cells, whose rules come from the grid's 2px gaps) or when the tile is a band or texture (Section header Band). Webflow: `accent-tile_component` with an `is-bordered` combo class. React: a `bordered` prop.
- **Empty facts use Hairline** (Roy, 2026-12-06). An empty field in a Facts grid is leftover space the layout creates, so the cell shows the Hairline tile (Fact, Content=Empty). Hairline rather than Green medium, because the grid already has two colour blocks (the first fact on Deep Teal, Last checked on Peach) and green means "selected". 
