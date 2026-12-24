# Plan: Companies collection

*2026-12-22. Status: Roy took all three recommendations (2026-12-22). Step 1 built; waiting for Roy's review of the form.*

## Goal

Companies works like Groups and Places: a Company schema, a list column, and a page at `/companies/<slug>` built from Figma "Companies / Detail / Desktop" (10403:9955). It is the strictest collection, because a listing reads as an endorsement (`docs/scope.md`): every company needs public evidence (at least one signal) and a one-line reason it's listed.

## Approach

- **Reuse the Groups and Places pattern:** collection shell, list header and search, facts grid, cards, More like this. The one new component is the **Callout** for "Why it's listed" (it exists in Figma, Deep Teal tone, but not yet in code).
- **The list is flat, A–Z**, as the data model says and the Figma list column shows (rows 01–06 in alphabetical order, no headings). Phones get kind chips above it, like Events and Places.
- **Events can be run by a company.** Event's `organizer` reference accepts a Group or a Company (the data model planned this; it's one field in Sanity). A company page then shows the events it hosts, as Figma's "Hosts or sponsors / Event" card.

## Schema (for review)

Company, following `docs/data-model.md`, plus what the Figma frame shows:

| Field | Type | Tab | Notes |
|---|---|---|---|
| `name`, `slug`, `summary`, `description`, `image` | shared | Content | |
| `kind` | list (question 1) | Content | Required |
| `whyListed` | string, required, up to 140 characters | Content | The Callout on the page |
| `neighborhood` | string | Content | **New, from Figma:** list rows read "Product · SoMa, San Francisco" |
| `signals` | multi-select of five fixed options | Details | At least one required |
| `siteStack` | references to **Stack** | Details | Webflow, Next.js, Framer… |
| `siteNotes` | string | Details | "Notable: scroll-driven case studies" on the stack card |
| `size` | list: 1–10, 11–50, 51–200, 201–1000, 1000+ | Details | |
| `workStyle` | list: On site, Hybrid, Remote friendly | Details | |
| `careersUrl` | url | Details | Link out only, no job listings |
| `area`, `topics`, `website`, `featured` | shared | Details | |
| `lastChecked`, `sourceNote` | shared | Internal | `sourceNote` holds the public evidence |

**Stack** is a new small document type (`name`, `slug`, `website`), so editors can add a tool without a code change. Resources will reuse it later (`worksWith`).

**Signals are a fixed list of options, not a document type** (Claude's call, a change from the data model). The data model made Signal a collection only because Webflow option fields allow one value. Sanity can store several values from a fixed list directly, so there's nothing to manage and the five wordings live in one place in code.

## Questions for Roy (answered 2026-12-22: all three as recommended)

1. **Company kinds.** Your Figma rows use Product, Studio and **In-house**; the data model has Product company, Agency or studio, Startup and Nonprofit, with no in-house. *Recommended:* five kinds (Product company, Agency or studio, **In-house team**, Startup, Nonprofit), with your short labels in the date boxes (Product, Studio, In-house, Startup, Nonprofit). In-house teams are the marketing and brand teams inside a bigger company, which is the role you're aiming at.
2. **Sample content.** *Recommended:* six made-up companies using your Figma names (Arbor Labs, Fieldnote Studio, Quarry & Pixel, Ridgeline Health, Small Batch, Tidepool Software), each summary starting "Sample company.", and never a real company, even as a sample, because a listing reads as an endorsement. Four sample stacks (Webflow, Next.js, Framer, Astro). One sample event (Motion on the Web Night) becomes hosted by a sample company, so the "Hosts or sponsors" card has something to show.
3. **More like this.** Your Figma mixes kinds (Studio, Product, Startup). *Recommended:* rank other companies by shared site stack and topics, then A–Z, three at most, so "more like this" means "builds the same way".

Following Figma without asking:
- **Facts** in this order: Kind (Deep Teal), Size, Work style, Area, Site stack, Signals ("3 of 5"), Careers ("Linked below" when there's a link), Last checked (Peach).
- **Buttons:** Careers is Primary when there's a careers link, Website Secondary.
- **Sections:** Why it's listed (Callout), image, About, Signals as tags with "3 of 5", Where and who (site stack card with the site note, hosted events, topics), More like this, footer.
- **List rows:** kind and number in the date box, kind · neighborhood, area as meta, the first stack item as the tag.

Not built (same as the other collections): the Filters button and Report a change, which stay as they are elsewhere.

## Steps

1. **Schema.** `company.ts`, `stack.ts`, Event `organizer` accepts companies; regenerate types. *Check:* Studio typechecks and validates. **Stop for Roy's review of the form.**
2. **Sample companies and stacks;** one sample event hosted by a company. *Check:* queries return them; dataset validates.
3. **Companies list and `/companies`.** A–Z rows, search (name, summary, why listed, neighborhood, stack), mobile kind chips, Companies enabled in the navigation. *Check:* tests for any new helpers; screenshots.
4. **Company page.** Facts, Callout, buttons, signals, Where and who, More like this. *Check:* screenshots at 390 and 1440.
5. **Organizer on event pages** shows a company when it hosts; the event page and This week still read right. *Check:* screenshots.
6. **Close out.** Data model (Company built; Signal as a list; `neighborhood`; In-house if chosen), process log, README. Full checks.

## Checks (definition of done)

`npm run typecheck`, `npm test`, `npx eslint src`, `npm run tokens:check`, `npm run build`, and screenshots at 390 and 1440 wide with no console errors.
