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
| Buttons | `#BD331C` | Primary button fill with cream `#F7E1C6` labels (4.53:1). Roy picked `#C3341D`; it was darkened one barely visible step so cream labels pass at any size (4.32:1 before). Open, deferred until designs exist: it is nearly identical to status red (1.08:1), so decide whether red means action, urgency or both. |
| Coral | `#F8865C` | From the original palette. Readable as text on the background (5.67:1). Role to be decided while prototyping. |
| Navy | `#293950` | From the original palette. A possible panel surface (1.19:1 against the background: subtle layering). |

Shades and tints of the two main colors are generated in Stage 2 and adjusted while prototyping.

Open: whether accents mean **status** (new / live, urgent / ending) or there is **a color per content type**.

## Typography

| Use | Font | Notes |
|---|---|---|
| Headings, and possibly interface text (rail labels, tags, buttons, counts) | **IBM Plex Mono**, SemiBold or Bold | Open source (Google Fonts); fine for Webflow and Next.js. Provisional: Roy may revisit after the first designs. |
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

## Not decided yet

- Shadows and depth (on a dark background, borders and surface shades do more work than shadows)
- Spacing feel
- Icons for the rail
