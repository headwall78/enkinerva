# Plan: Sutro Tower intro

*2026-12-30. Status: approved 2026-12-30: CSS + Web Animations, phones too, once per session. Built 2026-12-30, not yet committed. Changes from this plan, found while building: the intro runs from an inline script, not a React component (decision 0012); the fog drifts left and settles in place; the draw-in hides the scene with a black layer above the stripes, as in After Effects, because a mask on the scene alone left faint lines.*

## Goal

On the first visit to the home page, play the Sutro Tower intro designed in After Effects (`drafts/motion/sutro-intro/sutro-intro-v3.mp4`, 2.3 s). It ends exactly on the hero's Image 01 cell, then hands over to the real page.

## What it does (from the After Effects version)

| Time | What happens |
|---|---|
| 0–0.95 s | The line halftone draws in diagonally from the bottom-left, full screen. Lines start as hairlines and thicken as the photo brightens (0–0.9 s). |
| 0.35–0.85 s | The tower builds upward out of the fog. |
| 0–3 s | Fog drifts right, in front of the tower's base. |
| 1.0–1.75 s | The photo shrinks and moves into the Image 01 cell while the frame's edges close in from the screen edges to the cell. Easing `cubic-bezier(0.8, 0, 0.15, 1)`. The lines stay 6px apart. |
| 1.45–1.85 s | The navy behind it fades and the page appears. |
| 1.85–2.0 s | The intro fades out over the real cell (the two look the same, so only the label tab appears). |

## Approach

**CSS and the Web Animations API, no library (recommended).** The layers are the After Effects ones:

- A fixed overlay holds a `halftone-lines` stage the size of the screen. The stripes stay fixed, and only the photo inside moves, which is what keeps the lines 6px apart as it shrinks.
- The photo is three images exported from the PSD: the plate (tower removed), the tower cut-out and the fog. The tone match from After Effects is baked in, so the landing matches the hero photo.
- The draw-in is a moving gradient mask on the photo, not on the stripes. Where the photo is masked out, the stripes alone stay below the threshold and show navy. In the soft edge the lines come out thin, as in After Effects.
- The shrink is one `transform` (translate + scale around the hero crop's centre), and the frame is a `clip-path: inset()` animated with the same timing, so the two can't drift apart.
- The start and end are measured in the browser: the photo covers the screen at the start, and the end comes from the Image 01 cell's real position. It works at any window size, phones included.

Alternatives:
- **GSAP timeline:** nicer to write and scrub, but it adds a library (about 25 KB) for one animation that runs once.
- **Play the MP4:** simplest, but it's large, fixed at 1440×900 (it won't land on the cell at other sizes), the lines blur at other pixel densities, and iOS Low Power Mode blocks autoplay.

**A correction to what I said earlier:** I said the code version would download nothing. It needs the three layers (the tower and fog have to move separately), estimated at 250–350 KB in total as AVIF/WebP. They load only when the intro plays (first visit to the home page) and never on other pages or repeat visits.

## When it plays, and when it doesn't

- **Once per browser session,** on the home page only, on the first page load. Coming back to the home page from another page doesn't replay it.
- **Never** with `prefers-reduced-motion`, without JavaScript, or when the page opens already scrolled (a back navigation).
- **Skippable:** a click, key, scroll or touch finishes it at once (0.25 s fade).
- **Doesn't wait long:** if the layers haven't loaded within about 0.8 s, it's skipped rather than holding a navy screen.
- **No flash:** a small inline script in `<head>` decides before the first paint. The overlay is in the page from the start but hidden unless that script switched it on, so returning visitors never see it.
- **Accessibility:** the overlay is `aria-hidden` and takes no focus, and the page scroll is locked only while it plays.

## Files

- `src/lib/intro-geometry.ts` (new) + test: start and end scale and position, and the frame insets, from the window size and the cell's rectangle. Pure functions, unit-tested.
- `src/components/SutroIntro.tsx` (new, client): the overlay, the images, the animation, skip handling.
- `src/app/layout.tsx`: the `<head>` script, `<SutroIntro />` as the first thing in `<body>`, `suppressHydrationWarning` on `<html>` (the script adds a class before React loads).
- `src/components/HeroMedia.tsx`, `src/app/page.tsx`: a `data-intro-target` on the Image 01 cell, so the intro can find it.
- `src/app/globals.css`: the overlay styles and two `@property` declarations for the masks.
- `src/app/_images/intro/` (new): `sutro-plate`, `sutro-tower`, `sutro-fog`, exported from the PSD with the tone match applied.
- `docs/assets.md`, `docs/process-log.md`, and a decision note on why it's CSS and not video or GSAP.

## Steps

1. **Export the three layers** from the After Effects scene, with the tone match. Check: the three stacked back together look like the After Effects frame at 1.2 s.
2. **Geometry, test first.** Check: at 1440×900 the start scale is about 0.874 (covers the screen) and the end is 42.171% at 899.5, 292.13 (the After Effects values); a phone size lands on its cell; the tests fail first, then pass.
3. **The overlay and the play/skip rules,** with no animation yet. Check: shown on a first visit, not on a reload in the same session, not with reduced motion, not on other pages; no hydration warning.
4. **The animation.** Check: frames at the After Effects times next to the After Effects frames, at 1440×900 and 390×844, in Chrome and Safari (WebKit).
5. **Landing and handover.** Check: the last frame against the real page, with no jump, and the label appears.
6. **Full checks:** typecheck, tests, lint, build, console errors, and screenshots at both sizes with the intro on and off. Then a performance look: the intro shouldn't make the home page's Largest Contentful Paint much worse (Lighthouse before and after).

## Questions for Roy

1. **Approach:** CSS + Web Animations (recommended), or GSAP?
2. **Phones:** play it on phones too (recommended: it lands on the mosaic's Image 01 cell), or desktop only?
3. **How often:** once per session (recommended), or only ever once per browser (it would then need a way to replay, such as clicking the logo)?
