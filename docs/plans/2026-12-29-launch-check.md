# Plan: Launch check

*2026-12-29. Status: approved by Roy on 2026-12-29, finished on 2026-12-30. What's left happens at launch: see the [launch-day list](../launch-day.md).*

## Goal

Search engines can find every real page, no page has an avoidable Lighthouse problem, and links inside the site open without reloading.

## What I found first

I ran Lighthouse on the live site before planning: eight pages (home, events list, an event, a place, a topic, search, suggest, about), on mobile and desktop.

| | Mobile | Desktop |
|---|---|---|
| Performance | 98–100, except the place page (72–99 over four runs) | 100 |
| Accessibility | 95–96 | 100 |
| Best practices | 100 | 100 |
| SEO | 100, except search (60) | 100, except search (60) |

Behind the lower scores:

| Problem | Where | Cause | Plan |
|---|---|---|---|
| Links too small to tap | Footer, every page on phones | Links are 14px tall and 22px apart; the minimum is 24px | Fix |
| Footer jumps while loading | Search, every mobile run (0.085). The place page, one run in four (0.322; over 0.1 is poor) | The loading version is shorter than the page, so the footer shows, then drops | Fix |
| Main thread busy for 2 seconds | Place page, one mobile run; the other three were 90–140ms | The map starting up | Measure again, no change planned |
| Search scores 60 for SEO | Search | It's hidden from search engines on purpose | Leave |

## Approach

**Links.** One small component, `SiteLink`, decides how each link opens, and everything uses it:

- a page on this site: Next's `Link`, no reload
- a file, such as `/events/…/calendar.ics`: a plain link, because `Link` would treat the download as a page
- another site: a new tab, as now
- `webcal:` and `#section`: a plain link, as now

`BoxRow` already has its own version of this rule. Sharing one means the next component can't get it wrong. Card and Button aren't the only ones that reload: Next up and "What is this?" on the home page, and "Report a change" on entry pages, do too, so they're included.

**One thing this would break:** "Suggest another" on the thank-you screen works today only because it reloads the page. Without a reload it links to the page you're already on, and the thank-you would stay. It will start a fresh form itself.

**Sitemap.** `/sitemap.xml`, built from Sanity with its own small query and cleared by the publish webhook like everything else. When you delete the samples, they leave the sitemap without a deploy.

- **In:** home, the five lists, About, Suggest, every entry, and topics with at least one entry.
- **Out:** search, the report forms and empty topics (already hidden from search engines), and ended events (already off the lists).
- Each entry and topic carries the date it last changed in Sanity. No priority or "how often" values, because Google ignores them.

**Lighthouse fixes.** On phones, each footer link becomes 24px tall, which makes the footer 14px taller. Pages with the rail or tab bar fill at least one screen, so the footer starts out of sight. The desktop layout already did this, so it's one line in `CollectionShell` rather than an edit to each page's loading version. The visible change: on phones, the footer on a short page like search now starts below the screen.

## Decided by Roy (2026-12-29)

1. **Search engines are told about the sitemap at launch,** once the samples are gone. That means building the sitemap now, then adding `robots.txt` (which points to it) and submitting it to Google Search Console as launch-day jobs. Doing it now would invite Google to list made-up events and companies. The site isn't hidden today, so Google could still find them on its own.
2. **Footer spacing on phones.** Link rows go from 22px to 24px apart. It's the smallest change that passes. Figma's footer would need the same change to match.

## Files

- **New:** `src/components/SiteLink.tsx`, `src/app/sitemap.ts`, `src/sanity/sitemap.ts`, `src/lib/sitemap-entries.ts` and its test.
- **Links:** `src/lib/external-link.ts` and its test, `Card`, `Button`, `BoxRow`, `HeroNextUp`, `HeroIntro`, `DetailFooter`, `SuggestForm`, `use-sending.ts`.
- **Sitemap:** `src/sanity/queries.ts`, plus the generated `sanity.types.ts`.
- **Lighthouse:** `SiteFooter`, `CollectionShell`.

## Steps

1. **Links.** First, because it's the riskiest. Tests for the rule come before the code: page, page with `?` or `#`, calendar file, other site, `webcal:`, `#section`. *Check in a production build:* each changed link opens without a reload; Add to calendar still downloads; other sites still open a new tab; "Suggest another" gives an empty form; Back returns to the same scroll position; after sending a report and going back to the entry, "Report a change" opens a fresh form. Forms are tested without adding submissions to Sanity. *Built 2026-12-29:* all of these hold.
2. **Sitemap.** Tests first: empty topics stay out and addresses are complete. The query itself leaves out ended events and anything without a slug. *Check:* `/sitemap.xml` is valid, every address in it answers 200 and none is hidden from search engines. *Built 2026-12-29:* 42 addresses, all good. No sample event has ended yet, so I ran the query as if it were 2100: all four events dropped out.
3. **Lighthouse fixes.** *Check:* footer links pass the tap-size test, and the footer doesn't jump on search or on any of the five entry pages, on a slowed connection. *Built 2026-12-29:* on a slow connection the live site jumped every time (0.08 on search, 0.27 to 0.31 on entry and topic pages); the new build doesn't move at all. Accessibility is 100 on all eight pages on mobile.
4. **Go live and measure again.** When you say so, I commit and push. Then the same eight pages, mobile and desktop, three runs each, using the middle score. *Target:* 100 for accessibility and best practices, 95 or more for performance, layout shift under 0.1, SEO 100 except search. If the place page still has slow runs, I bring you the numbers before touching the map. *Done 2026-12-30:* every target met on the live site, on the eight pages plus the groups opening page. The middle performance score is 100 everywhere except the place page on phones, which got 99 (92, 99, 99). Accessibility and best practices are 100, nothing shifts while loading, and SEO is 100 except search (60, on purpose). The map was left alone.
5. **Close out.** Process log, this plan, and a launch-day list: delete the samples, add `robots.txt`, submit the sitemap. *Done 2026-12-30.*

## Checks (definition of done)

`npm run typecheck`, `npm test`, `npm run build`, `npx eslint src`, `npm run tokens:check`, and a look at 390 and 1440 wide with no console errors.

## Found while testing

- On an unknown address (the 404 page), every link still reloads the page. That's how Next.js handles unknown addresses, and it was already so. On a missing entry's page they don't.
- On the Suggest thank-you screen, the footer's "Suggest an entry" does nothing, because it links to the page you're on. It was already so; "Suggest another" beside it works. Not fixed.

## Not in this plan

- Yours: real content, hero images, and the filter panel in Figma.
- Later: the Safari check in Xcode's Simulator, and deleting the samples.
- The form submission for a place named "test" (test.com) stays in Sanity until you say otherwise.
- Noticed, not included: pages have no preview image or card text for when a link is shared on LinkedIn or Slack. Worth its own small job, since the image is a design decision. *Done separately on 2026-12-30, with Sutro Tower.*
