# Plan: Resources collection

*2026-12-23. Status: Roy took all three recommendations. Steps 1 to 4 (schema, samples, list, page) done.*

## Goal

The fifth and last collection: tools to use and things to read, with Roy's own note where he has tested something. A Resource schema, a list column, and a page at `/resources/<slug>` built from Figma "Resources / Detail / Desktop" (10403:10269). Not limited to the Bay Area (`docs/scope.md`).

## Approach

- **Reuse the existing pattern:** collection shell, list header and search, group headings, facts grid, cards, Callout, More like this. No new components. The Callout gains the **Foreground** tone Figma uses for the field note.
- **`worksWith` reuses the Stack documents** made for Companies, so "Webflow" is one entry linked from both.
- **The list is grouped by kind**, with headings that fold, like Groups.

## Schema (for review)

Resource, following `docs/data-model.md`, plus what the Figma frame shows. **New** marks fields the data model doesn't have.

| Field | Type | Tab | Notes |
|---|---|---|---|
| `name`, `slug`, `summary`, `description`, `image` | shared | Content | |
| `kind` | list of seven, required | Content | Tool, Library or framework, Article or guide, Course, Newsletter, Podcast or video, Book |
| `detail` | string | Content | **New** (question 1). "12 min read", "Browser extension" in list rows |
| `testedNote` | text | Content | Roy's own note, shown in the Callout |
| `testedOn` | date | Content | **New** (question 1). "Tested Dec 2026". Required when there is a note |
| `resourceUrl` | url, required | Details | **New.** The resource itself: "Open resource" |
| `website` | shared | Details | Optional: the maker's site, "Website" and the footer's "Official site" |
| `pricing` | list: Free, Free tier, Paid, Open source | Details | |
| `angle` | shared | Details | |
| `author` | string | Details | Person or organization behind it |
| `authorNote` | string | Details | **New** (question 1). "Writes about design engineering" on the author card |
| `worksWith` | references to **Stack** | Details | |
| `worksWithNote` | string | Details | **New** (question 1). "Variables, CSS custom properties, Tailwind v4" on the stack card |
| `area`, `topics`, `featured` | shared | Details | `area` stays empty unless it's Bay Area-specific |
| `lastChecked`, `sourceNote` | shared | Internal | |

`resourceUrl` isn't a question because Figma has two buttons, and it follows the other types: events have `ticketUrl` and `website`, groups `joinUrl` and `website`.

## Questions for Roy (answered 2026-12-23: all three as recommended)

1. **Four small fields your Figma shows but the data model lacks:** `detail`, `testedOn`, `authorNote` and `worksWithNote`. *Recommended:* add all four, optional, with the line hidden when it's empty. Without the two notes, the author and stack cards only repeat what the facts grid already says. The cost is more to fill in per entry.
2. **Headings.** The data model has seven kinds, but your Figma puts tools and libraries under one heading. *Recommended:* keep the seven kinds, so each row and page says exactly what it is, and show six headings in this order: Articles and guides, Tools and libraries, Courses (your Figma order), then Newsletters, Podcasts and videos, Books.
3. **Sample content.** *Recommended:* nine made-up resources covering all seven kinds, using your Figma names where they fit, each summary starting "Sample resource." Field notes on samples also start "Sample note.", because a field note is a claim that you tested something. The alternative is to start with real resources: you'd choose them and write the notes, and I'd enter them.

Following Figma without asking:
- **List rows:** short kind and running number in the date box, `detail` · pricing as the meta, the first topic as the tag. Figma's article rows repeat the kind ("Article · 12 min read") and its tool rows show the price ("Browser extension · Free"); one pattern for every row, since the date box already names the kind.
- **Order within a heading:** featured first, then A–Z, as in Places.
- **Facts:** Kind (Deep Teal), Pricing, Author, Angle, Works with, Area, Tested ("Yes, Dec 2026"), Last checked (Peach). Area is the hatched empty tile in the Figma frame.
- **Buttons:** Open resource is Primary, Website Secondary.
- **Sections:** image, About, field note (Callout, after About), Where and who (works with, author, topics), More like this, footer.
- **More like this:** ranked by shared topics and stack, then A–Z, three at most, with pricing · angle as the meta. Kinds can mix, as in Figma.
- **Phones:** no Figma frame, so it follows the Groups and Places pages, with chips for the six headings.

"Newsletter" is too long for the list's date box, as "Nonprofit" was. A soft hyphen (a break point that only shows when it's needed) fixes it and keeps the word whole where it fits. Nonprofit gets the same fix, replacing the "Non-profit" spelling.

Not built (same as the other collections): the Filters button and Report a change.

## Steps

1. **Schema.** `resource.ts`; regenerate types. *Check:* Studio typechecks and validates. **Stop for Roy's review of the form.**
2. **Sample resources.** *Check:* queries return them; dataset validates. *Done 2026-12-24.* Two Figma names were left out because real things share them: Tokens Bridge (TokensBrücke is a Figma plugin for the same job) and Grid Inspector (a Firefox feature). Added: Tidemark Motion, The Thirteenth Column, The Unhurried Interface. Contrast Ledger is deliberately sparse, to check that empty lines are hidden.
3. **Resources list and `/resources`.** Kind headings, search (name, summary, detail, author, topics, works with), mobile chips, Resources enabled in the navigation. *Check:* tests for new helpers; screenshots. *Done 2026-12-24.* Search also matches the kind, so "newsletter" finds newsletters. Podcast or video is "Media" in the date box, since "Podcast" would be wrong on a video.
4. **Resource page.** Facts, buttons, field note, Where and who, More like this. *Check:* screenshots at 390 and 1440. *Done 2026-12-24.* The Callout's Foreground tone has no border, as in Figma. The stack and author cards aren't links (neither has a page), so the stack card drops Figma's arrow. An untested resource shows an empty Tested tile, not "No".
5. **Close out.** Data model, process log, README. Full checks.

## Checks (definition of done)

`npm run typecheck`, `npm test`, `npx eslint src`, `npm run tokens:check`, `npm run build`, and screenshots at 390 and 1440 wide with no console errors.
