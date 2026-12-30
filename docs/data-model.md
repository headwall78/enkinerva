# Data model

*Status: draft, 2026-12-02. Designed for Webflow CMS first and Sanity later; names are chosen to carry across both. See `docs/decisions/0001-content-model.md` for why the content is split this way.*

## Overview

```
Event ──venue──────────▶ Place ◀──usual place── Group
  ├──organizer──▶ Group
  └──organizer──▶ Company ──site stack──▶ Stack
                     └──signals (a fixed list of five)
Resource ──works with──▶ Stack

Event, Group, Place, Company, Resource ──topics──▶ Topic

Submission (private) ──entry──▶ Event, Group, Place, Company or Resource
```

- Five **content collections**: Event, Group, Place, Company, Resource (Pick comes later). An Event can link to the Place it happens at and the Group or Company that runs it.
- One shared **Topic** collection for tags that apply across types (Webflow, React, motion, accessibility…). It is the one filter that works across every content type.
- **Area** (which part of the Bay Area) is a fixed list, so it is an option field, not a collection.

## Shared fields (every content collection)

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `name` | Plain text (the Name field) | `string` | |
| `slug` | Slug | `slug` | URL of the item page |
| `summary` | Plain text, max ~160 chars | `string` | One line shown in lists |
| `description` | Rich text | Portable Text (`array` of blocks) | Shown on the item page and when a row is expanded |
| `area` | Option: SF, East Bay, Peninsula, South Bay, North Bay, Online | `string` with a list | Single choice |
| `topics` | Multi-reference → Topic | `array` of `reference` → `topic` | Cross-type filter |
| `website` | Link | `url` | |
| `image` | Image | `image` with `alt` | Alt text required |
| `featured` | Switch | `boolean` | Pin to the top of lists; also puts the entry in "Start here" on the page of every topic it has |
| `thanksTo` | – | `string` | Added 2026-12-29. Optional credit for whoever suggested or corrected the entry, typed in by Roy, only when they ticked "Mention me". Shown at the end of the page: "Last checked Dec 1, 2026 · Thanks to Ana" |
| `lastChecked` | Date | `date` | Shown publicly as "Checked Dec 2026"; drives a re-check reminder. Set by hand, not the system "updated" date (that changes on any edit). Sanity: `initialValue` is today. Webflow has no CMS defaults, so show `lastChecked` if set, else the built-in Created On (conditional visibility) |
| `sourceNote` | Plain text | `string` | Internal: where the information came from. Not shown on the site. |

## Event

One-off events, announced well in advance (conferences, design weeks, single evening talks). Which ones qualify: docs/scope.md. Reviewed about weekly.

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `kind` | Option: Conference, Design week or festival, Talk, Workshop, Hackathon, Exhibition | `string` list | Subcategory in the explorer tree |
| `angle` | Option: Design-leaning, Build-leaning, Both | `string` list | See `docs/scope.md`. Filterable. |
| `startDate` | Date (with time) | `datetime` | Lists sort by this |
| `endDate` | Date (with time) | `datetime` | Optional; multi-day events. Used to hide the event once it is over. |
| `timeNotAnnounced` | – | `boolean` | Added 2026-12-30, for events that publish their dates before their times. When on, the site shows only the dates, the calendar file is all-day, and the event stays listed until its last day is over in San Francisco |
| `cost` | Option: Free, Paid, Mixed | `string` list | The Cost fact shows only the option for now (Roy, 2026-12-06). A plain-text price line ("$350 · students $90") is parked for later. |
| `format` | Option: In person, Online, Hybrid | `string` list | |
| `ticketUrl` | Link | `url` | Registration or tickets |
| `venue` | Reference → Place | `reference` → `place` | Optional. Built 2026-12-22: when set, the Venue card links to the Place page |
| `venueText` | Plain text | `string` | Titled "Venue (text)". For venues not worth a Place entry; ignored when `venue` is set. Queries return `venueName` = the Place's name, else this |
| `organizerGroup` | Reference → Group | `reference` → `group` | Optional |
| `organizerCompany` | Reference → Company | `reference` → `company` | Optional. Two fields in Webflow because a reference points at one collection; in Sanity it is one `organizer` reference to either type (built 2026-12-23). The event page's "Organized by" card links to the group or company. |

**Past events:** Webflow collection lists can filter by date ("start date is in the future"), so finished events drop off the explorer without manual work and stay reachable on an archive list. In Next.js the same filter is part of the query.

## Group

Recurring meetups, talk series and communities.

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `kind` | Option: Meetup, Talk series, Workshop series, Online community, Conference | `string` list | Required. The list column is grouped by it |
| `angle` | Option: Design-leaning, Build-leaning, Both | `string` list | Same as Event (shared field) |
| `frequency` | Option: Weekly, Every other week, Monthly, Quarterly, Yearly, Irregular, Always on | `string` list | "Every other week" added 2026-12-19 (Roy's Figma uses it) |
| `cost` | Option: Free, Paid, Mixed | `string` list | Shared field |
| `format` | Option: In person, Online, Hybrid | `string` list | Shared field |
| `calendarFeedUrl` | Link | `url` (http, https, webcal) | Public `.ics` feed. The site reads the next meetup from it hourly, and "Subscribe to calendar" links to it (decision 0008). Empty if none |
| `joinUrl` | Link | `url` | Slack/Discord invite, Luma or Meetup page: the "Join the group" button |
| `usualPlaceText` | Plain text | `string` | Built 2026-12-19, now titled "Usually meets (text)". Fallback for places without a Place entry, as `venueText` is on Event; queries return `usualPlaceName` |
| `usualPlace` | Reference → Place | `reference` → `place` | Built 2026-12-22, titled "Usually meets". When set, the card links to the Place page |

**Built in Sanity on 2026-12-19** (`studio/schemaTypes/documents/group.ts`). Event gained `organizer`, a reference to a Group (Company joined it on 2026-12-23): one field in Sanity instead of Webflow's two.

## Place

Coworking, maker spaces, laptop-friendly cafés and venues.

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `kind` | Option: Coworking, Maker space, Café, Event venue, Library | `string` list | Subcategory in the explorer tree |
| `address` | Plain text | `string` | |
| `neighborhood` | Plain text | `string` | e.g. "SoMa", "Temescal" |
| `latitude` / `longitude` | Number / Number | `geopoint` | Webflow has no map field; two numbers it is. Sanity uses one `geopoint`. |
| `cost` | Option: Free, Day pass, Membership, Buy something | `string` list | |
| `laptopFriendly` | Switch | `boolean` | |
| `hostsEvents` | Switch | `boolean` | |
| `nearestTransit` | Plain text | `string` | e.g. "16th St Mission BART, 4 min walk" |

**Built in Sanity on 2026-12-22** (`studio/schemaTypes/documents/place.ts`) with the shared fields (`name`, `slug`, `summary`, `image`, `description`, `area`, `topics`, `website`, `featured`, `lastChecked`, `sourceNote`). `kind` is required; `location` is entered as two numbers, with a tip on copying them from Google Maps. The place page shows a map when `location` is set (decision 0009), and "More like this" lists the three nearest places by distance (GROQ `geo::distance`). Six sample places exist for building the pages; their summaries start "Sample place." and they are deleted before launch.

## Company

Bay Area companies where design engineering visibly happens. Listing rules are in `docs/scope.md` (stricter than other types, because a listing reads as an endorsement).

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `kind` | Option: Product company, Agency or studio, In-house team, Startup, Nonprofit | `string` list, required | Subcategory in the explorer tree. In-house team (a brand or marketing team inside a bigger company) added 2026-12-22, from Roy's Figma rows |
| `whyListed` | Plain text, required, max ~140 chars | `string` (required) | The curator's one-line reason. Shown prominently. |
| `signals` | Multi-reference → Signal | `array` of `string` from a fixed list | At least one required: Hires for these roles, Publishes talks or writing, Open-source design work, Notable site, Hosts or sponsors events. Filterable ("hiring design engineers"). In Sanity a plain list, not a reference (see Signal below). |
| `siteStack` | Multi-reference → Stack | `array` of `reference` → `stack` | Webflow, Next.js, Framer, Astro… Multi-select, so it needs its own small collection in Webflow (option fields allow only one value). |
| `size` | Option: 1–10, 11–50, 51–200, 201–1000, 1000+ | `string` list | |
| `workStyle` | Option: On site, Hybrid, Remote friendly | `string` list | |
| `careersUrl` | Link | `url` | Link out only; no job listings on this site |
| `siteNotes` | Plain text | `string` | One line on what's notable about their site |
| `neighborhood` | Plain text | `string` | Added 2026-12-22 from Roy's Figma list rows ("Product · SoMa, San Francisco") |

**Built in Sanity on 2026-12-23** (`studio/schemaTypes/documents/company.ts`, `stack.ts`) with the shared fields. The company page shows `whyListed` in a Callout, the signals as "N of 5", and "More like this" ranked by shared site stack and topics, then A–Z (Roy, 2026-12-22). Six made-up sample companies exist for building the pages; their summaries start "Sample company." and they are deleted before launch. Never list a real company as a sample: a listing reads as an endorsement.

## Taxonomy collections

| Collection | Fields | Used by |
|---|---|---|
| **Topic** | `name`, `slug`, `summary` (optional: the line under the name on its page), `color` (optional, not built) | Event, Group, Place, Company, Resource |
| **Stack** | `name`, `slug`, `website` | Company (`siteStack`), Resource (`worksWith`). Built 2026-12-23 |
| **Signal** | `name`, `slug`, `description` | Company (`signals`). A fixed list of five, kept as a collection only because Webflow option fields are single-choice. **Not a document type in Sanity** (2026-12-22): Sanity stores several values from a fixed list directly, so the five wordings live in the schema and there is nothing to manage. |

## Resource

Tools to use and things to read. Not limited to the Bay Area (see `docs/scope.md`).

| Field | Webflow type | Sanity type | Notes |
|---|---|---|---|
| `kind` | Option: Tool, Library or framework, Article or guide, Course, Newsletter, Podcast or video, Book | `string` list, required | Sets the list heading: seven kinds under six headings, since tools and libraries share one (Roy, 2026-12-23) |
| `angle` | Option: Design-leaning, Build-leaning, Both | `string` list | Same as Event and Group |
| `pricing` | Option: Free, Free tier, Paid, Open source | `string` list | |
| `author` | Plain text | `string` | Person or organization behind it |
| `worksWith` | Multi-reference → Stack | `array` of `reference` → `stack` | e.g. a library that works with Webflow or Next.js. Reuses the Stack collection. |
| `testedNote` | Plain text | `text`, titled "Field note" | Optional: Roy's own note from using it. Shown in a Callout |
| `testedOn` | Date | `date` | Added 2026-12-23. Required when there is a field note, because a tool changes after it was tested. Shown as "Tested: Yes, Dec 2026" |
| `resourceUrl` | Link | `url`, required | Added 2026-12-23. The resource itself ("Open resource"); the shared `website` is the maker's own site |
| `detail` | Plain text | `string` | Added 2026-12-23. A few words for list rows: "12 min read", "Browser extension" |
| `authorNote` | Plain text | `string` | Added 2026-12-23. One line on the author card |
| `worksWithNote` | Plain text | `string` | Added 2026-12-23. One line on the stack card |

The `area` shared field is optional here (most resources are online); leave it empty unless something is Bay Area-specific.

**Built in Sanity on 2026-12-23** (`studio/schemaTypes/documents/resource.ts`) with the shared fields; the five added fields come from Roy's Figma frame, and all but `resourceUrl` are optional, their line hidden when empty. "More like this" ranks by shared topics and `worksWith` tools, then A–Z, with kinds mixed. Nine made-up sample resources exist for building the pages; their summaries start "Sample resource.", their field notes "Sample note." (a field note claims Roy tested something), and they are deleted before launch.

## Submission

What visitors send through Suggest an entry and Report a change. Seen only in the Studio, never on the site, and not a content collection. Sanity only: it was never in Webflow. Why it works this way: [decision 0010](decisions/0010-visitor-submissions.md).

| Field | Sanity type | Used by | Notes |
|---|---|---|---|
| `status` | `string` list: New, Done, Not a fit | Both | The only field that can be edited |
| `form` | `string` list: Suggestion, Report | Both | |
| `submittedAt` | `datetime` | Both | |
| `kind` | `string` list: Event, Group, Place, Company, Resource | Both | |
| `name`, `link` | `string`, `url` | Suggestion | Required in the form |
| `startDate`, `endDate` | `date` | Suggestion, events only | Start is required in the form |
| `why` | `text` | Suggestion | Raw notes. Roy writes the line that goes on the site |
| `entry` | weak `reference` → any of the five | Report | Weak, so a report never blocks deleting its entry |
| `changed` | `array` of `string` | Report | The ticked boxes. Companies aren't offered "Date or time" or "Price"; resources aren't offered "Date or time" or "Place" |
| `correction`, `source` | `text`, `url` | Report | A report needs a ticked box or a correction |
| `senderName`, `senderEmail`, `mentionMe` | `string`, `string`, `boolean` | Both | Optional and private |

Every ID starts with `submission.`: the dot is what keeps the document private in a public dataset. Changes save straight away (`liveEdit`), and Create new and Duplicate are switched off.

**Built in Sanity on 2026-12-29** (`studio/schemaTypes/documents/submission.ts`).

## How lists are grouped in the explorer

Each collection is grouped the way its readers think about it, not all the same way. Headings appear only when a collection has more than about 12 entries and the groups are reasonably balanced; otherwise the list is flat, with the subcategory shown as a tag. Every subcategory is still a filter on the search page.

| Collection | Grouped by |
|---|---|
| Event | Time: This week, This month, Later (fallback: sorted by date with the month on each row) |
| Group | `kind`, always shown as headings, as in Roy's Figma (2026-12-19); within a kind, soonest next meetup first |
| Place | `area`, always shown as headings (built 2026-12-22): areas in schema order, featured first then A–Z, places with no area last under "Elsewhere". Phones get `kind` chips above the list |
| Company | None (A–Z), built 2026-12-23. Phones get `kind` chips above the list |
| Resource | `kind`, always shown as headings (built 2026-12-24): Articles and guides, Tools and libraries, Courses, Newsletters, Podcasts and videos, Books; featured first then A–Z. Phones get chips for the same headings |

## Search filters per collection

Each collection is searched and filtered on its own (decision 0002). Every list also has a quick text search, with the same rules as the site-wide one (decision 0002 amendment): `name`, `summary`, `kind` and `topics` for all five, plus `area`, the venue or usual place, `neighborhood`, `address`, `whyListed`, `siteStack`, `detail`, `author` and `worksWith` where a type has them.

| Collection | Filters |
|---|---|
| Event | Date range, `kind`, `angle`, `cost`, `format`, `area`, `topics` |
| Group | `kind`, `angle`, `frequency`, `cost`, `format`, `area`, `topics` |
| Place | `kind`, `area`, `cost`, `laptopFriendly`, `hostsEvents`, `topics` |
| Company | `kind`, `signals`, `siteStack`, `size`, `workStyle`, `area`, `topics` |
| Resource | `kind`, `angle`, `pricing`, `worksWith`, `topics` |

**Topic pages** (`/topics/<slug>`) list every entry with that topic, grouped by collection, for browsing across types (built 2026-12-29). Events are upcoming only, as in the Events list. "Start here" shows up to three `featured` entries, one from each collection before a second from any, and skips the event "Next up" already shows. Related topics are the ones that share the most entries. A topic with no entries is hidden from search engines.

## Later collections (not in version 1)

- **Pick:** `title`, `date`, `items` (references to any type), `note`. In Sanity this becomes one reference field across several types; in Webflow it needs one multi-reference field per type.

## Webflow limits to check during the build

- Option fields are single choice, so anything multi-select becomes a multi-reference to a small collection.
- Webflow caps how many reference fields a collection can have, and how many nested collection lists a page can hold. This model uses at most four reference fields per collection (Event: venue, organizerGroup, organizerCompany, topics; Company: siteStack, signals, topics); check the current numbers before adding more.
- CMS item limits depend on the site plan.

## Naming

- Field names are camelCase here because that is what Sanity and code use. In Webflow, the display name can be friendly ("Last checked"), but the field's slug should match (`last-checked` maps to `lastChecked`).
- The migration spec (`docs/migration-spec.md`, written at Stage 8) records the exact Webflow-to-Sanity mapping.
