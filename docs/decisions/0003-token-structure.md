# 0003: Token structure built on Relume's existing variables

*Status: accepted by Roy, 2026-12-02. Applied to the Figma Kit working copy in Stage 2.*

## Context

The Relume Figma Kit already has five variable collections, and its components are bound to them (mostly through the color scheme). Stage 1 set a dark-first palette (`#1F2E3A` background, `#F7E1C6` text, green and red for small accents), IBM Plex Mono and Courier Prime, and sharp corners. Values are provisional and will change over a few rounds of prototyping.

## Decision

1. **Reuse Relume's names; change their values.** The seven `Neutral` primitives became a ramp mixed between the two main colors (`#1F2E3A` → `#F7E1C6`). Because every Kit component already points at these names through the color scheme, the whole Kit recolors with no re-binding. `White` stays pure white.
2. **Two layers: primitives → color scheme roles.** Brand primitives were added (`Green`, `Green Text`, `Red`, `Coral`, `Navy`). The scheme's roles alias them: Background, Foreground, Text, Text Secondary, Border, Accent, Status Positive, Status Positive Text, Status Negative. The scheme's mode is named `Dark`, so a `Light` mode can be added later and switched per frame or section.
3. **Primitives are hidden from pickers** (empty scopes). Designers pick roles ("Background"), not raw colors. Existing bindings keep working.
4. **Every role has explicit scopes**: backgrounds in fill pickers, text roles in text and icon pickers, Border in stroke pickers.
5. **Fonts as variables**: `Font Family/Heading` (IBM Plex Mono), `Font Family/Body` (Courier Prime), `Font Style/Heading` (SemiBold), `Font Style/Body` (Regular). Text styles bind to them in Stage 3, so a font change is one edit.
6. **Spacing scale with Client First names** (`spacing-tiny` 2 … `spacing-xxhuge` 192), plus `spacing-xsmall-plus` (12) and `spacing-small-plus` (24) for a dense, editor-style interface. Same names in Webflow.
7. **Code syntax on every variable** (e.g. `var(--color-scheme-background)`, `var(--spacing-small)`), matching the names the CSS and Relume's React classes use (`bg-scheme-background`).

## Why

- Reusing names makes the restyle one or two edits instead of re-binding hundreds of components, and keeps the file compatible with Relume's structure and code.
- A primitive → role split is what lets provisional colors change safely: prototyping rounds adjust primitives, and every role that uses them follows.
- Hidden primitives and explicit scopes keep the color pickers short and steer manual work toward roles.
- Matching names across Figma, Webflow (Client First) and code removes a translation step in every later stage.

## Contrast (checked when set)

Text on Background 10.95:1, on Foreground 9.06:1. Text Secondary 7.89:1 and 6.53:1. Green as small text needs `Green Text` (5.49:1 on Background). Red is for fills only (2.35:1 as text); text on red is 4.66:1.

## Known follow-ups

- ~~Buttons bind directly to `Neutral Darkest` and `White`, so they render dark on dark.~~ Done in Stage 4 (2026-12-02): added `Color/Button` (`#BD331C`) and scheme roles `Button` and `Button Text`; all 56 Button variants (132 paints) now use scheme roles, with none left on the primitives. Primary is red with cream labels, Secondary is a cream outline, Tertiary and Link are cream text. `Alternate=True` is now the inverse for light surfaces (cream fill, dark text).
- The Button set's showcase frame on the Style Guide page still has a white background; restyle it in Stage 5.
- Button labels use `Text/Regular/Normal` (Courier Prime). Whether interface labels switch to IBM Plex Mono is Roy's call.
- The Relume placeholder logo is a dark image and disappears on the dark background. Replace it in the design stage.
- Text styles still use Relume's fonts until Stage 3.
- **Added 2026-12-02 (from the explorer draft):** a second color-scheme mode, `Inverse` (Background cream, Text and Border dark navy, Text Secondary `Neutral Dark`). Hover states switch a component to this mode, so every color inside flips at once; in code it becomes an inverted theme class. Accent and Status Positive Text map to dark navy in `Inverse` for now, because green fails contrast on cream; a dark green is still to be chosen.
- **Borders made prominent (2026-12-02):** in `Dark`, Border now aliases `Neutral Lighter` instead of `Neutral Dark`, and `Stroke/Border Width` is 2 instead of 1. This applies Kit-wide and follows the Initialized reference's heavy rules.
- **Peach and Deep Teal (2026-12-02):** primitives `Color/Peach` (`#F68962`) and `Color/Deep Teal` (`#13433A`), plus two scheme roles: `Background Alt` (Deep Teal in `Dark`, Peach in `Inverse`) and `Accent Alt` (Peach in `Dark`, Deep Teal in `Inverse`). The roles swap between modes so each stays readable against that mode's text. Deep Teal on cream (8.74:1) is a candidate for the still-open dark accent in `Inverse`.
- **Coral changed (2026-12-02):** `Color/Coral` is now `#FFA17F` (was `#F8865C`, which was nearly identical to Peach).
- **Inverse accent chosen (2026-12-03):** in `Inverse`, Accent and Status Positive Text now alias `Color/Deep Teal` (were `Neutral Darkest`).
- **Button spacing bound (2026-12-03, Stage 7b):** all 56 Button variants' padding and gap use Spacing tokens. Small buttons' 20px side padding has no token yet (open: snap to 16 or 24).
- **Type additions (2026-12-03):** `Text Sizes/Label`, `Label Small` and `Display` variables (Display has a Mobile value), with text styles `Label/Default`, `Label/Small` and `Heading/Display`. Code names follow the Kit: `--text-label`, `--text-display`.
- **Coral removed (2026-12-04):** `Color/Coral` was deleted; see decision 0004's second amendment.
