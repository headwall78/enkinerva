# Asset register

*Started 2026-12-05. One row per asset that the site uses or might use, across every tool. The tools can't see each other; this file is what ties them together.*

## How to use it

- **Add a row** whenever an asset is created, downloaded or generated, even as a draft.
- **One name everywhere.** The same kebab-case name is used for the Figma component, Rive artboard, export file and Webflow class; the React component uses the PascalCase form (`accent-tile` → `AccentTile`).
- **Status** has three values, with the same meaning in every tool:
  - `reference`: other people's work, for study only. Lives in `references/` (gitignored). Never used in the site.
  - `draft`: exploratory or generated. Lives in `drafts/` (gitignored), the Figma `Drafts (scratch)` page, or a "Drafts" folder in Rive or Canva.
  - `final`: chosen, reworked where needed, rights checked. Lives on Roy's Figma pages and in the repo.
- **Rights** says under what terms the asset may be used. Fill it in before an asset becomes `final`. A draft made on a free plan whose terms don't allow commercial use or don't give ownership (Recraft Free, Rive Free exports) cannot become `final` as is: rebuild it, or regenerate it on a paid plan.
- **Source of truth.** Each asset has one editable original. Exports and code are copies of it.

| Kind of asset | Original lives in | Repo holds |
|---|---|---|
| Tokens, components, layouts | Figma (Relume Kit working copy) | `tokens/tokens.json`, code components |
| Sitemap and flows | FigJam ([board](https://www.figma.com/board/B0aknJOmvaEghXWbxd2xGu/)) | Nothing (link only) |
| Animated pieces | Rive (cloud files) | Final `.riv` exports in `public/rive/` |
| Generated images (Recraft, Midjourney, Figma AI, Draw Things) | The tool | Final, reworked files only |
| Marketing extras (social images) | Canva | Nothing, or final exports only |

Figma links below point to the working file `mWdOYQmxgCDnootPoeSVUi`; the node ID opens the exact component.

## Foundations

| Asset | Tool | Location | Status | Rights | Used in |
|---|---|---|---|---|---|
| Variables (colors, type, spacing, radius) | Figma | File variables, mirrored in `tokens/tokens.json` | final | Own values, built on the Relume Kit's variable structure and names (licence check pending) | Everything |
| Text and effect styles | Figma | File styles | final | Relume Kit styles, restyled (licence check pending) | Everything |
| IBM Plex Mono | Google Fonts | – | final | SIL Open Font License | Headings, labels |
| Courier Prime | Google Fonts | – | final | SIL Open Font License | Body text |
| Icon set (13 icons) | Lucide → Figma | [Icon](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10313-6758) | final | Lucide, ISC licence | Rail, tab bar, search, links |
| Link arrows (arrow-right, arrow-up-right) | Lucide → code | [Arrow.tsx](../src/components/Arrow.tsx) | final | Lucide, ISC licence | Every link that ends in → or ↗ |
| Line patterns (placeholders) | Figma | Inside Pattern tile and Accent tile | draft | Own | Until Roy's patterns exist |
| Roy's patterns | – | Not made yet | – | – | Pattern tiles, rail, strips |

## Components (Figma page "Components (cauliflower)")

All 32 are built from the variables above. Rights for all: own design and construction, except the Kit Button.

| Asset | Figma | Variants | Status |
|---|---|---|---|
| button (Relume Kit) | [Button](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=4179-8871) on "↳ Style Guide" | Kit set, re-pointed to the color scheme | final; Relume Kit licence check pending |
| icon | [10313:6758](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10313-6758) | 13 | final |
| tag | [10315:6707](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10315-6707) | 4 | final |
| label-tab | [10315:6713](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10315-6713) | 2 | final |
| date-box | [10315:6726](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10315-6726) | 4 | final |
| accent-tile | [10315:6739](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10315-6739) | 6 | final |
| _hover-lines (helper) | [10319:6699](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6699) | 1 | final |
| rail-item | [10319:6725](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6725) | 3 | final |
| tab-item | [10319:6742](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6742) | 2 | final |
| list-row | [10319:6803](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6803) | 6 | final |
| box-row | [10319:6842](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6842) | 4 | final |
| index-row | [10319:6869](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10319-6869) | 3 | final |
| group-heading | [10322:6751](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6751) | 2 | final |
| fact | [10322:6757](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6757) | 1 | final |
| card | [10322:6790](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6790) | 6 | final |
| callout | [10322:6800](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6800) | 3 | final |
| search-bar | [10322:6817](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6817) | 2 | final |
| pattern-tile | [10322:6838](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6838) | 5 | final (patterns inside are placeholders) |
| empty-state | [10322:6839](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10322-6839) | 1 | final |
| top-bar | [10326:6760](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6760) | 1 | final |
| rail | [10326:6768](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6768) | 1 | final |
| mobile-header | [10326:6862](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6862) | 2 | final |
| mobile-tab-bar | [10326:6863](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6863) | 1 | final |
| detail-header | [10326:6923](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6923) | 1 | final |
| facts-grid | [10326:6986](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6986) | 2 | final |
| detail-footer | [10326:6987](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10326-6987) | 1 | final |
| hero-cell | [10330:6968](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10330-6968) | 13 | final |
| footer | [10367:6958](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10367-6958) | 2 | final |
| section-header | [10376:6915](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10376-6915) | 2 | final |
| text-field | [10398:6928](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10398-6928) | 8 | final |
| checkbox | [10398:6937](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10398-6937) | 2 | final |
| form-message | [10398:6946](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10398-6946) | 1 | final |
| form-field | [10399:10348](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10399-10348) | 2 | final |

Variants and properties for each are in `docs/component-inventory.md`.

## Pages and boards

| Asset | Tool | Location | Status |
|---|---|---|---|
| Style guide | Figma | [Style guide (cauliflower)](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10379-6698) | final |
| Screen designs | Figma | [Design](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10333-6896) | final |
| Form wireframes | Figma | [Wireframes (cauliflower)](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10392-6698) | final |
| Drafts | Figma | [Drafts (scratch)](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10260-6698) | draft |
| Birthday card for Dad (front and inside, built from the components) | Figma | [DRAFT-birthday-card-2026-12-05](https://www.figma.com/design/mWdOYQmxgCDnootPoeSVUi/cauliflower?node-id=10436-7604) on Drafts (scratch) | draft |
| Sitemap v1, v2 and user flows | FigJam | "cauliflower: Sitemap v1" board, headwall's Team (link to add) | final |

## Animation (Rive)

| Asset | Rive file | Status | Rights | Used in |
|---|---|---|---|---|
| *(none yet)* | | | | |

Rive is on the Free plan: no Listeners (pointer input comes from the page through view-model properties), and exports carry a splash screen. A Free export is never `final`; ship either a Cadet export or a code rebuild (SVG + GSAP).

## Generated and sourced images

| Asset | Tool and model | Location | Status | Rights | Used in |
|---|---|---|---|---|---|
| `enkinerva-screens` (portfolio graphic, 1920×1280) | Figma (copies of the Design page and Style guide screens) | Figma page "Portfolio (enkinerva)" | draft | Roy's own design; image cells are still placeholders | Upwork profile, case study |
| `enkinerva-sitemap` (portfolio graphic, 1920×1280) | Figma, rebuilt from Sitemap v2 in FigJam | Figma page "Portfolio (enkinerva)" | final | Roy's own | Upwork profile, case study |
| `enkinerva-user-flows` (portfolio graphic, 1920×1280; flows 1, 4 and 5 from FigJam) | Figma, rebuilt from the FigJam flows | Figma page "Portfolio (enkinerva)" | final | Roy's own | Upwork profile, case study |
| `home-desktop`, `events-desktop`, `home-mobile` (README screenshots, 2026-12-15) | Playwright screenshots of enkinerva.vercel.app | `docs/images/` | final | Roy's own site; hero image cells are placeholders, events are test content | README |
| `roy-portrait` (About page portrait, 1153×865, metadata removed) | Photo supplied by Roy, already edited | `src/app/about/roy-portrait.jpg` | final | Supplied by Roy for the site (2026-12-29) | About page |
| `sutro-tower-fog` (hero Image 01, 720×880, greyscale) | Photo by Roy, cropped and prepared in code (sharp); the site draws the line halftone | `src/app/_images/` | final | Roy's own photo (supplied 2026-12-29), metadata removed | Home hero |
| `mission-street-night` (hero Image 02, 1072×771, greyscale) | Same | `src/app/_images/` | final | Roy's own photo (supplied 2026-12-29), metadata removed | Home hero |
| `el-rey-theatre`, `bridge-and-cranes`, `freeway-skyline-dusk`, `ocean-sunset` (1600×900, greyscale) | Photos by Roy, cropped and prepared in code (sharp); the site draws the line halftone | `src/app/_images/` | final | Roy's own photos (supplied 2026-12-30), metadata removed | Category opening pages: Events, Places, Companies, Resources |
| `mural-alley` (1600×900, greyscale) | Same | `src/app/_images/` | final | Roy's own photo, but it shows other artists' murals; Roy chose to use it (2026-12-30), artists not identified | Category opening page: Groups |
| `freeway-through-fence`, `corona-heights-sutro` (1600×900, greyscale) | Photos by Roy, cropped and prepared in code (sharp); the site draws the line halftone | `src/app/_images/` | final | Roy's own photos (supplied 2026-12-29 and 2026-12-30), metadata removed. The people in `corona-heights-sutro` are silhouettes | About page |
| Link preview (Sutro Tower, name tab) | Own photo, prepared with a script, drawn in the browser | `src/app/opengraph-image.png` | final | Own photo | Picture shown when a link to the site is shared |
| `sutro-intro` (layered PSD, 1850×1508: Tower cut-out, Fog, Plate with the tower removed, Black & White adjustment) | Photoshop: Select Subject and Content-Aware Fill, no generative features | `drafts/motion/sutro-intro/` | draft | Roy's own photo (the same Fleet Week 2022 shot as `sutro-tower-fog`) | Source for the After Effects intro, and for the site's intro layers (next row but one) |
| `sutro-intro` (After Effects project, 1440×900, 30 fps, 4 s), with `stripes-1440x900.png` (the site's line pattern, made by a script from the CSS formula) and `site-home-1440x900.png` (screenshot of the live home page) | After Effects; motion keyframed by Claude at Roy's request (2026-12-30), from Roy's concept. Renders: `sutro-intro-v1.mp4` (portrait start), `sutro-intro-v2.mp4` (full-screen start, 3 s), `sutro-intro-v3.mp4` (shorter, 2.3 s); H.264 40 Mbps | `drafts/motion/sutro-intro/` | draft | Roy's own photo and site | Motion reference for the intro, and a portfolio piece |
| `sutro-intro` layers: `sutro-plate.webp` (1850×1508, 53 KB), `sutro-tower.webp` (119×581, 14 KB), `sutro-fog.webp` (1850×1508, 78 KB), greyscale | Rendered from the After Effects scene one layer at a time, with the tone match (levels 40–222, gamma 1.35) baked in, by a script (sharp). Checked: stacked back together they match the After Effects frame (RMS 1.9 of 255) | `src/app/_images/intro/` | final | Roy's own photo; Photoshop edits without generative features | Home page intro (`src/lib/intro-runtime.ts`) |
| Other entry photo candidates (`golden-gate-cables`, `fortune-cleaners-night` and others, 1600×900, greyscale) | Photos by Roy, cropped and prepared in code (sharp); the site draws the line halftone | `drafts/images/entries/` | draft | Roy's own photos (supplied 2026-12-30), metadata removed. `fortune-cleaners-night` shows murals: check before it becomes final | For entry pages; none placed yet |
| Early `mural-alley` crop, and the line, dot and dither comparisons | Photo by Roy; treatments made in code (sharp) | `drafts/images/` | draft | Roy's own photo, but it shows other artists' murals: check before it becomes final | Mockup only |
| `sanity-studio-event` (README screenshot, 2026-12-15) | Playwright screenshot of enkinerva.sanity.studio, cropped to the editor | `docs/images/` | final | Roy's own content and schema, shown in Sanity's Studio UI | README |

Record the tool, the plan, and for Draw Things the model (e.g. FLUX.1 [dev] is non-commercial; FLUX.1 [schnell] and SDXL are permissive).
