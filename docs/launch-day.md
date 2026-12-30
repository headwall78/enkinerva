# Launch-day list

*Written 2026-12-30. The site is already public, but every entry in it is a sample. "Launch" is the day the samples go and search engines are told about the site.*

The order matters. The samples go last before the announcement, because an empty guide looks worse than a sample one, and Google shouldn't be sent to made-up events and companies.

## Before launch day

- [ ] **Real entries, published in Sanity.** At least one in each of the five categories, so none opens empty. Aim for three or more upcoming events, because the home page shows the next three.
- [ ] **Each entry has a true "last checked" date.** The site says entries are checked by hand, weekly.
- [ ] **A few entries ticked Featured.** The home page and the topic pages pick from those first.
- [ ] **Topics on every entry.** Topics without entries are hidden from search engines.
- [ ] **Patterns 01 and 02 on the home page.** They still say "placeholder". Replace them, or take the word off.
- [ ] **One entry with a photo, checked on a phone and a desktop.** No entry has had one yet. Upload the plain photo; the site draws the lines.
- [ ] **Web address decided.** If the site gets its own domain, do that first (see the end). Changing it after Google knows the old one is more work.

## Launch day

1. [ ] **Back up Sanity.** Export the whole dataset first, because deleting is permanent. The file stays out of the repo: it includes people's form submissions.
2. [ ] **Delete the 31 samples:** 4 events, 6 groups, 6 places, 6 companies, 9 resources. Their IDs start with `event-test-` or contain `-sample-`, so a real entry can't be caught by mistake. Delete in that order: Sanity won't delete a place while an event or group still points to it.
3. [ ] **Keep** the five topics (Accessibility, Design systems, Motion, Prototyping, UX) and the four site stacks (Astro, Framer, Next.js, Webflow). Real entries will use them.
4. [ ] **Clear the leftovers, if Roy says so:** two unpublished test drafts (an event and a topic), the screenshot the draft event uses, and the "test" form submission.
5. [ ] **Look at the live site.** The publish webhook should clear the saved pages within seconds. Check the home page, all five lists, a topic and search, on a phone and a desktop. An old sample link should say "Off the map", and `/sitemap.xml` should list only real pages.
6. [ ] **Add `robots.txt`** (`src/app/robots.ts`): everything allowed, plus the address of the sitemap. Search and the report forms are *not* blocked there. They already tell Google not to list them, and Google has to be able to open a page to read that.
7. [ ] **Tell Google.** In Google Search Console, add the site, prove it's yours with the code Google gives you, and submit `sitemap.xml`. Roy does this part, since it needs their Google account. Pages can take days or weeks to show up.
8. [ ] **Update the README:** new screenshots, and take the samples and placeholders out of "Status and next steps".
9. [ ] **Measure once more:** Lighthouse on the live site, including a place with a photo, since that page is the heaviest.

## After launch, every week

- [ ] Read new submissions in the Studio. Nothing emails you when one arrives. The thank-you page promises a reply to anyone who left an email.
- [ ] Check the entries and update "last checked". Events that have ended leave the lists by themselves.

## If the site gets its own domain

- [ ] Add it in Vercel and deploy again. The sitemap, calendar files and link previews then use it by themselves.
- [ ] Add it to Sanity's allowed addresses (CORS origins), or open pages stop updating live.
- [ ] Change the address in Sanity's publish webhook (decision 0011).
- [ ] Update the links in the README and on GitHub.
