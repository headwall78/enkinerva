# 0012: The Sutro Tower intro is drawn by the browser, from an inline script

*Status: approved by Roy on 2026-12-30, as part of the intro plan (`docs/plans/2026-12-30-sutro-intro.md`): CSS and the Web Animations API, phones too, once per session. Built and checked the same day. The inline-script runtime replaced a first React version during the build, for the reason below.*

## Context

Roy designed an intro for the home page in After Effects: the hero photo drawn in as the site's line halftone, the tower building up out of the fog, then the picture shrinking into the Image 01 cell. It had to look the same in the browser, at any screen size, and end exactly on the real photo.

Options:

1. **Play the After Effects render as a video.** Exact, but a 1440 × 900 file is large, can't adapt to other screen shapes, and the lines would blur when scaled. The landing would only line up at one size.
2. **An animation library (GSAP).** Good tools, but about 25 KB of script for a handful of animations the browser can already run.
3. **CSS and the Web Animations API, built from the After Effects layers.** The browser draws the same halftone the site uses, from three image layers.

## Decision

Option 3.

- **Three layers from the After Effects scene** (plate with the tower removed, tower, fog; 145 KB in all), with the tone match baked in. The halftone is the site's own `halftone-lines` recipe, so the lines are always 6 px apart and the landing matches the hero.
- **The timings are the comp's keyframes** (`src/lib/intro-runtime.ts`), and the geometry is worked out from the real Image 01 cell in the browser (`src/lib/intro-geometry.ts`, tested), so it fits phones as well as desktops.
- **A script in `<head>` decides whether to play**, before the first paint: the home page only, once per browser session, never with reduced motion or for links to a spot on the page (`src/lib/intro-script.ts`, tested). Visitors who won't see it never download the layers.
- **The intro runs from an inline script at the top of `<body>`, not a React component.** The first version was a React component. Lighthouse showed it could only start once React had loaded the whole page, about 2.5 s on its simulated slow phone, so a slow phone would have shown navy and then skipped the intro. As plain JavaScript in the page it waits only for its own layers. The runtime and the geometry are written into the page as their own source text, a pattern Next.js documents and `next-themes` uses, so they stay ordinary TypeScript with tests.
- **It never holds the page hostage.** Any click, key, scroll or touch skips it. If the layers aren't ready 1.5 s after the page starts loading, it skips. If they fail, the page shows at once. If the script never runs, CSS uncovers the page after 4 s. Screen readers skip it.

## Why

- No library and no video: about 145 KB of images, only on the visits that play it, and about 2 KB of script (compressed).
- The browser draws real lines at the screen's own resolution, so it stays sharp on any display and matches the hero exactly when it lands.
- The parts that can be wrong are pure functions with tests: where it starts, where it lands, that the frame never shows a gap, and when it plays.

## Trade-off

- **The largest paint on the home page becomes the intro's picture on a first visit.** Lighthouse, simulated phone: LCP 1.2 s → 2.4 s (still "good", under 2.5 s), score 100 → 98. Desktop stays at 100. A slow phone in real use skips the intro at 1.5 s rather than wait for it.
- **Safari's engine draws the stripes differently** for every box size, so in Safari the last 150 ms crossfade onto the real photo shimmers slightly (in Chrome the two are near-identical). Fixing it would mean a second stripe layer just for the cell, which would put a faint rectangle on the full-screen picture.
- **The crop animation never ends on its own.** Chrome sometimes (about 1 visit in 15 in recordings) drops a `clip-path` for one frame when its animation ends, which flashed the uncropped picture over the page. So the crop holds its final position until the overlay is removed.
- **The fog drifts left, not right** as in After Effects, and settles where it is in the photo. Drifting right would have shown its cut edge on wide screens at the start, or jumped back at the handover.
- **About 2 KB more on every page**, compressed: the start script lives in the shared layout so it runs before anything paints, and simply stops on other pages.
