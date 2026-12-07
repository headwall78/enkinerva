# 0004: How color is used

*Status: accepted by Roy, 2026-12-03.*

## Context

The palette now has two base colors (dark navy `#1F2E3A`, cream `#F7E1C6`) and six accents: Green, Red, Button red, Coral, Peach and Deep Teal. Two questions were open: whether accent colors carry meaning (status, or one color per content type), and what red means.

## Decision

1. **Color is styling, not a code.** Accents don't stand for content types or statuses. They are chosen for balance and rhythm across a page.
2. **Red means action.** The button red is used for the main action on a screen (usually one per view). Elsewhere red appears only in patterns and decoration, never as text or as a status color, so it doesn't compete with the buttons.
3. **Balance rule, roughly 70 / 20 / 10:**
   - about 70%: navy and cream (backgrounds, text, rules)
   - about 20%: supporting surfaces (Foreground, Deep Teal)
   - about 10%: loud accents (Peach, Green, red)
4. **One loud accent per cell,** and at most two color-blocked cells in view at once. Text on patterns sits on a solid tab.
5. **Deep Teal is the dark accent in `Inverse` mode** (Accent and Status Positive Text), because green fails contrast on cream. Deep Teal on cream is 8.74:1.

## Why

- Fixed meanings (a color per content type) would force color into places where it unbalances a layout, and would need a legend. Treating color as styling keeps the design flexible while the rules keep it from getting noisy.
- Giving red one job (action) makes the main button easy to find on a busy, patterned page, and it reads as intentional.
- A ratio is easy to check by eye on any screen and easy to explain to whoever maintains the site.

## Amendment, 2026-12-04: peach bands and Deep Teal boxes

*Accepted by Roy, 2026-12-04, after drafts on the scratch page.*

Accents still don't stand for content types. Two placements are now fixed by **position on the page**, so color appears "here and there" with a rule behind it:

1. **Peach band closes the page.** The last section of each long page, the one that sends the reader somewhere else (More like this, Related topics, Recently added, How this site was built), uses `Section header / Style=Band`: Peach bold lines with the title on a navy Label tab. One per page.
2. **Deep Teal only on boxes, and only occasionally.** Most boxes stay navy. Deep Teal goes on an existing box component (Card, Callout, a hero cell, a tile), at most one per screen, never as a full-section background: a section fill needs inner padding, which pushes its rows out of line with the sections around it (tried and dropped in the draft).
3. **Deep Teal areas have a cream border** (Border color, 2px, the same rule as everywhere else). Cells that already sit inside the grid's 2px rules (hero Stat cell, Teal fine tile) don't get a second one.

The "at most two color-blocked cells in view" limit from point 4 still applies; the band counts as one.

## Amendment, 2026-12-04: Coral removed; Peach is the lighter red

*Decided by Roy, 2026-12-04.*

- **Coral is removed** from the palette (`Color/Coral` variable deleted). It sat too close to Peach (1.23:1) to have a job of its own, and few warm tiles are planned. The Coral fine tile preset became **Peach fine** (same navy lines on Peach), which also recolored the footer tile.
- **Red and Peach are one warm family.** Red is for the main action; Peach, its lighter version, is for decoration: the closing band, patterns and small tiles. Peach never marks an action.
- The palette is now five accents: Foreground, Deep Teal, Peach, Green, Red.
- **Label colours.** Green marks *where you are or what kind of thing this is* (breadcrumbs, card and callout eyebrows, kinds, date tops, the top bar tagline). All other labels (section titles, group headings, data, counts, URLs, links) stay cream: peach group titles were tried and dropped because alternating green and peach labels clashed. On Deep Teal surfaces labels stay cream, because green small text there is about 4.4:1, under the 4.5:1 minimum.

## Amendment, 2026-12-06: green labels use Accent, System colours are pairs

*Error colours chosen by Roy; the rest proposed by Claude and approved by Roy, 2026-12-06.*

- **Green labels and markers use `Accent/primary`** (Green in Dark, Deep Teal in Inverse): eyebrows, breadcrumbs, date tops, the top bar tagline and status dot, active tags. They were bound to the old "Status Positive" variables, which only happened to be the same green. Their meaning is "where you are / what kind of thing this is", which is an accent, not a status.
- **System colours follow Client-First v3 pairs:** each `System/*-text` is the text colour on its `System/*-background`.
  - Success: Green background with Navy text (Dark), Deep Teal with Cream (Inverse).
  - Warning and error: Peach background with Navy text in both modes. **Red is no longer an error colour,** which keeps point 2 (red means action) true.
- Point 5 still holds (Deep Teal replaces green on cream); it now applies to `Accent/primary` and `System/success-background`.
