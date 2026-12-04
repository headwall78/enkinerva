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
   - about 10%: loud accents (Peach, Coral, Green, red)
4. **One loud accent per cell,** and at most two color-blocked cells in view at once. Text on patterns sits on a solid tab.
5. **Deep Teal is the dark accent in `Inverse` mode** (Accent and Status Positive Text), because green fails contrast on cream. Deep Teal on cream is 8.74:1.

## Why

- Fixed meanings (a color per content type) would force color into places where it unbalances a layout, and would need a legend. Treating color as styling keeps the design flexible while the rules keep it from getting noisy.
- Giving red one job (action) makes the main button easy to find on a busy, patterned page, and it reads as intentional.
- A ratio is easy to check by eye on any screen and easy to explain to whoever maintains the site.
