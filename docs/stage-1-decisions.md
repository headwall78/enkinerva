# Stage 1: design decisions

*Status: decided for a first round, 2026-12-02. Values marked provisional will be refined over a few rounds of prototyping; they live in Figma variables so a change updates everything.*

## Mode

**Dark first.** A light scheme may come later as a second color-scheme mode.

## Color (provisional)

| Role | Value | Notes |
|---|---|---|
| Main background | `#1F2E3A` | Shades of it for other surfaces (panels, cards, rail) and borders |
| Main text and light surfaces | `#F7E1C6` | 10.95:1 on the main background. Shades for secondary text and borders. |
| Green | `#00A276` | Small things: tags, status dots, alternate text. As small text it needs a lighter version (about `#00B987`) to pass contrast. |
| Red | `#BF291F` | Small things: tags, status dots. Not readable as text on the dark background (2.35:1); use as a fill with `#F7E1C6` text on it (4.66:1). |
| Buttons | `#BD331C` | Primary button fill with cream `#F7E1C6` labels (4.53:1). Roy picked `#C3341D`; it was darkened one barely visible step so cream labels pass at any size (4.32:1 before). Decided 2026-12-03: red means action (decision 0004). |
| ~~Coral~~ (removed 2026-12-04) | `#FFA17F` | Changed from `#F8865C` on 2026-12-02. 7.06:1 on the main background; dark navy text on it 7.06:1. Distinct from Peach (1.23:1 between them), so the two read as a light and a deeper version of one hue. Role still being decided. |
| Peach | `#F68962` | Added 2026-12-02 for alternate backgrounds and accents. 5.74:1 on the main background; dark navy text on it is 5.74:1. Coral was changed to `#FFA17F` so the two no longer clash. |
| Deep teal | `#13433A` | Added 2026-12-02 for alternate backgrounds and accents. Cream text on it 8.74:1; as text on cream 8.74:1. Close to the main background (1.25:1), so it separates surfaces subtly. |
| Navy | `#293950` | From the original palette. A possible panel surface (1.19:1 against the background: subtle layering). |

Shades and tints of the two main colors are generated in Stage 2 and adjusted while prototyping.

Decided 2026-12-03: accents carry no fixed meaning; red means action; colors follow a balance rule. See decision 0004.

## Typography

| Use | Font | Notes |
|---|---|---|
| Headings, and possibly interface text (rail labels, tags, buttons, counts) | **IBM Plex Mono**, SemiBold or Bold | Open source (Google Fonts); fine for Webflow and Next.js. Confirmed by Roy 2026-12-03, including Plex Mono Medium uppercase for small interface labels. |
| Body and reading text | **Courier Prime**, Regular | Open source, screen-optimized, on Google Fonts. Chosen over the system Courier / Courier New, which are not licensed for web use. |

Starting points: body 16–17px minimum, line height about 1.6, regular weight (light text on dark backgrounds looks thinner). Monospace text is wide: a 340px list column fits about 30–35 characters per line at 16px, so list rows are designed for two-line names.

Contrast between two monospace fonts comes from weight and role, not shape.

## Shape

**Sharp corners: radius 0** everywhere. The Kit's radius variables are already 0, so nothing changes there.

## Style guide direction (Stage 5, after the design settles)

- Eye-catching and creative, closer to an agency brand-guidelines document than a plain token sheet. Roy's reference: brand guidelines Noise 13 made for a client project.
- Built from **panels**, one per aspect of the design (color, type, buttons, patterns, and so on), with a consistent panel structure across them.
- Includes **patterns** Roy will create for the site (not made yet).
- Deferred until the palette and type have been through a few rounds of prototyping.

What the reference does that makes it work (observed from Roy's screenshot, 2026-12-02):

- **Every panel is the same shape and the same skeleton**: a landscape slide on one dark background, a small eyebrow label above a bold uppercase title in the top left, a short explanation in a narrow left column, and the specimen on the right. Thin rules split sub-areas. Because the frame never changes, the content can be loud.
- **One accent does all the shouting.** Yellow on black, used for the logo, type specimens and patterns; secondary colors appear only in their own panel.
- **The cover is the pattern**, shown large and cropped, not a logo on a blank page.
- **Patterns are documented as a system**: each in a two-color and a one-color version, with the swatches it uses shown underneath.
- **Type is shown in use**: full alphabet and numerals per face, then a real headline and paragraph set in the pair.
- **Presented as a board**: all the panels on one bright backdrop, so the whole system reads at a glance before any single panel is opened.

For this project the same skeleton fits: dark `#1F2E3A` panels, cream text, and one accent carrying the energy (which one is still open).

## Not decided yet

- Shadows and depth (on a dark background, borders and surface shades do more work than shadows)
- Spacing feel

## Decided 2026-12-03

- Icons: keep the current line icons (Lucide-style, drawn as placeholders in the drafts). Before the build, swap them for the matching icons from the open-source Lucide set, so they're consistent and licensed.
