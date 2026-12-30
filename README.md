# enkinerva

**A Bay Area field guide for people who design and build for the web:** events, groups, places, companies and resources, checked by hand every week.

I designed it in Figma and built it as a Next.js site, with Sanity for content and Vercel for hosting. I first tried a Webflow-first route with DevLink on a pilot, learned where it breaks, and changed course; Webflow still holds the design tokens. One design system runs through every tool, with the same names in each.

**[Live site](https://enkinerva.vercel.app)** (development in progress in Next.js on Vercel) · **[Figma file](https://www.figma.com/design/VQNFeSqzJuB0PZBmsSimPX/Enkinerva)** · **[Design decisions](docs/decisions/)**

![enkinerva home page on desktop: a grid of cells with heavy rules, navy and cream, with a red call to action](docs/images/home-desktop.png)

---

## At a glance

| | |
|---|---|
| **What** | A content site with a design system behind it: Figma → Next.js, with Webflow for tokens, Sanity for content, Vercel for hosting |
| **My role** | Product idea, creative direction and every visual decision; directing and reviewing an AI-assisted build |
| **Stack** | Figma · Webflow (Client-First) · Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Sanity · Vercel |
| **Live now** | Home page; events, groups, places, companies and resources, each with a list and detail pages; topic pages; site-wide search; About; forms to suggest an entry and report a change; desktop and mobile layouts |
| **Built** | December 2026, and ongoing |

## What to look at

| If you hire for… | Look here |
|---|---|
| **Building pages that match Figma** | Compare the [event page](https://enkinerva.vercel.app/events/design-systems-day) with its frame in the Figma file: spacing, type and colour come from the same variables, desktop and mobile |
| **Design systems and tokens** | [`tokens/tokens.json`](tokens/tokens.json) and the generator that turns it into CSS ([decision 0006](docs/decisions/0006-token-generator.md)) |
| **Webflow** | Client-First names, Webflow variables that match Figma one for one, and a component pilot (variants, props, DevLink export) that changed the build plan ([decision 0005](docs/decisions/0005-webflow-devlink-build.md)) |
| **CMS and content modelling** | [Editing content](#editing-content) below, the [content model](docs/data-model.md), the [Sanity schema](studio/schemaTypes/), and one collection per content type with shared topics ([decision 0001](docs/decisions/0001-content-model.md)) |
| **Working with AI tools** | The project brief Claude Code works from ([`CLAUDE.md`](CLAUDE.md)): Claude works in Figma, Webflow, Sanity and Vercel through MCP servers, with stages I approve one at a time |
| **QA and launch habits** | Type checks, linting, unit tests and a token-drift check before every commit; each page checked in the browser at desktop and mobile sizes |
| **Writing things down** | [Decision records](docs/decisions/), the [brief](docs/brief.md) and [scope](docs/scope.md), and a [process log](docs/process-log.md) of what changed and why |

## How the pieces connect

```mermaid
flowchart LR
  F[Figma<br/>variables, components, screens] -->|components and pages| N[Next.js + Tailwind v4]
  F -->|variables| W[Webflow<br/>variables, plus the component pilot]
  W -->|tokens.json, every mode| N
  S[Sanity<br/>content and schema] --> N
  N --> V[Vercel<br/>deploys on every push]
```

- **Figma is where design decisions are made.** Variables are layered: raw palette, then roles (`Background/primary`, `Text/secondary`), then component values (`Button Primary/*`). Designers pick roles, never raw colours.
- **The names match everywhere.** A Figma variable's code syntax is the CSS variable Webflow generates (`var(--_theme---background--primary)`), and Tailwind reads the same variables. A colour change is one edit in each tool, with no translating between naming schemes.
- **Components go straight from Figma to code.** Each page is built from its Figma frame in React and Tailwind, at desktop and mobile sizes.
- **Webflow holds the full set of tokens.** Its variables include line height, letter spacing and font weight, which Figma can't store as variables, plus a value for each breakpoint. `tokens.json` is read from them and checked against Figma.
- **Sanity holds the content.** Publishing in the Studio updates the live site in seconds, without a rebuild.

### Why not Webflow first?

The original plan was to build components in Webflow, export them once with DevLink, and convert the result to Tailwind. A pilot of four components did the full round trip and showed where that route breaks for this site:

- DevLink exported only each variable's default value, so mobile type and spacing were missing, and it exported six stale line heights.
- A variant on a parent component didn't reach the component nested inside it.
- Webflow's API mangled `var()` in background images, so the line patterns could only live in code.
- Webflow can't restyle a child when its parent is hovered, which the row hover design needs.

Those are structural limits, not one-off bugs, so I switched to building from Figma into code and kept Webflow for what it does well here: holding the tokens. The pilot's lessons are in the code: tokens generated for every breakpoint, highlights passed down as props, patterns as CSS utilities. The full reasoning is in the [amendment to decision 0005](docs/decisions/0005-webflow-devlink-build.md#amendment-2026-12-15-figma-straight-to-code-webflow-stays-a-pilot-and-the-token-source).

## Design

![Events list and an event page on desktop](docs/images/events-desktop.png)

<img src="docs/images/home-mobile.png" alt="Home page on a phone" width="300" align="right">

- **One lead reference, broken into traits.** The layout is a visible grid of cells with heavy rules; hover inverts a whole cell rather than underlining text; colour signals something rather than decorating.
- **Type with a job.** IBM Plex Mono for headings and interface labels, Courier Prime for reading. Both are open source and licensed for the web, and monospace suits a field guide that reads like a logbook.
- **Colour with rules.** Navy and cream carry about 70% of any screen, supporting surfaces 20%, loud accents 10%. Red means action and nothing else, so the main button is always easy to find ([decision 0004](docs/decisions/0004-color-usage.md)). Every text pairing's contrast ratio is recorded.
- **Two theme modes**, Dark and Inverse. Inverse powers the hover states, so one set of components covers both.
- **Around 30 components** in Figma, built from variables with their states as variants, plus a style guide made of panels bound to the same variables, so it can't drift from the design.

<br clear="right">

## Editing content

![An event open in Sanity Studio: name, slug, summary, kind, start and end dates, venue](docs/images/sanity-studio-event.png)

Content lives in Sanity, a headless CMS. Editors fill in structured fields and the site decides how they look.

- **One document type per kind of content** (Event, Group, Place, Company and Resource, plus Stack and Topic, which they share; see the [data model](docs/data-model.md)), with references between them: a topic is written once, linked from every entry that has it, and gets a page that gathers them all, an event names the group or company that organizes it and the place it happens at, a group names where it usually meets, and a company's site stack and the tools a resource works with are the same Stack entries. A plain-text field stays as a fallback for venues not worth their own entry.
- **Fields written for editors:** each one says what it does on the site ("Lists sort by this", "The event drops off the list once this has passed"), and the form is split into Content, Details and Internal tabs. Internal fields such as source notes never reach the site.
- **Publish without a deploy:** when an editor publishes, Sanity tells the site to clear its saved copy, so the change shows on the next visit a few seconds later. Pages people already have open update by themselves ([decision 0011](docs/decisions/0011-publish-webhook.md)).
- **Typed from the queries:** TypeGen reads the site's GROQ queries and writes TypeScript types, so the pages and the schema can't silently drift apart.
- **Suggestions and corrections arrive in the same place:** what visitors send through the two forms waits in the Studio, visible only to people signed in, and nothing goes on the site until I add it.
- **The schema is code** in [`studio/schemaTypes/`](studio/schemaTypes/), reviewed and versioned with the site.

## Engineering

- **Token pipeline:** `npm run tokens` generates `src/styles/tokens.css` (desktop, tablet and mobile values, and the Inverse mode) from one JSON file, with no dependencies. `npm run tokens:check` fails if anyone edits the CSS by hand.
- **Next.js 16 with Cache Components:** pages are prerendered and cached. Only the parts that depend on the current URL wait for it. A signed webhook from Sanity clears the cached content when an editor publishes, and Sanity's live API updates pages that are already open.
- **Typed content:** Sanity TypeGen writes TypeScript types from the GROQ queries themselves, so a schema change that breaks a page fails the type check.
- **Time zones handled deliberately:** events are grouped by week and month in Bay Area time, wherever the visitor is, with unit tests for edge cases such as Sunday 11pm and New Year's Eve.
- **Add to calendar:** each event has a standards-compliant `.ics` file (RFC 5545), prerendered with its page.
- **Next meetups from real calendars:** each group's public calendar feed is read on the server with ical.js, which handles repeating rules, skipped, moved and cancelled dates. The result is cached hourly, so visitors get the date in the first paint and a broken feed only hides one date ([decision 0008](docs/decisions/0008-calendar-feeds.md)). Tested with sample feeds, written before the code.
- **Maps that cost nothing until you need them:** place pages show the Figma map tile first, then load MapLibre and free OpenStreetMap tiles only when the map nears the screen, recoloured at runtime from the site's tokens by a small tested function. No other page downloads it, and if the map fails the tile and directions link remain ([decision 0009](docs/decisions/0009-place-map.md)). "More like this" on a place lists the nearest places, ranked by distance in the GROQ query.
- **Forms that keep people's details private:** Suggest an entry and Report a change are Server Actions that check every field on the server and save to Sanity as private documents, even though the dataset is public. Errors show together with links to each field, what was typed stays in the form, and both work if they're sent before the site's scripts load ([decision 0010](docs/decisions/0010-visitor-submissions.md)).
- **Search with one set of rules:** the site-wide search and the five list searches share one tested file, so they can't disagree about what matches. It runs in the browser on lists the page already has, with no search service, and the search is kept in the address so results can be shared and Back works ([decision 0002](docs/decisions/0002-search-per-collection.md)).
- **Topic pages that can't disagree with the lists:** each one filters the same five cached lists the collections use, so its counts always match theirs. The grouping, "Start here" and related-topic rules are small tested functions.
- **Accessibility built in:** semantic landmarks, `aria-current` and `aria-expanded` on navigation and collapsible groups, visible labels on the navigation icons, contrast ratios checked and recorded for both modes, and iPhone safe areas respected on mobile.
- **SEO basics:** a title and description on every page, event metadata pulled from the CMS, and clean URLs (`/events/<slug>`, `/groups/<slug>`, `/places/<slug>`, `/companies/<slug>`, `/resources/<slug>`, `/topics/<slug>`).

## Decisions, written down

Each structural choice has a short record: the context, what was decided, why, and the trade-off.

| # | Decision |
|---|---|
| [0001](docs/decisions/0001-content-model.md) | One collection per content type, with shared topics |
| [0002](docs/decisions/0002-search-per-collection.md) | Search and filter per collection, with a light site-wide search |
| [0003](docs/decisions/0003-token-structure.md) | Token structure: raw palette, then roles, with explicit scopes |
| [0004](docs/decisions/0004-color-usage.md) | How colour is used: a balance rule, and red means action |
| [0005](docs/decisions/0005-webflow-devlink-build.md) | Webflow first with DevLink, then, after the pilot, Figma straight to code |
| [0006](docs/decisions/0006-token-generator.md) | Code tokens from one JSON file and a small generator |
| [0007](docs/decisions/0007-standalone-studio.md) | Sanity Studio as its own app in the same repo |
| [0008](docs/decisions/0008-calendar-feeds.md) | A group's next meetup comes from its public calendar feed |
| [0009](docs/decisions/0009-place-map.md) | Place pages get a real map, loaded only when it's needed |
| [0010](docs/decisions/0010-visitor-submissions.md) | What visitors send is saved privately in Sanity |
| [0011](docs/decisions/0011-publish-webhook.md) | Publishing in Sanity clears the site's saved content |

## How this was built

<!-- DRAFT for Roy: Roy decides the final wording. Everything below must be something Roy would say if asked directly. -->

**Design.** The idea, creative direction, colours, fonts, patterns and the detailing are mine. Figma drafts started as rough skeletons; the look came through many rounds of my edits (hover inversion, rule weights, where the patterns go, which colours sit together). I built the token system and component structure with Claude's help, to my direction.

**Build.** The Webflow, Next.js, Sanity and Vercel work was substantially AI-assisted, using Claude Code connected to Figma, Webflow, Sanity and Vercel through MCP servers. I directed it with a written brief ([`CLAUDE.md`](CLAUDE.md)), gated stages and decision records. I reviewed each stage in the browser and in Figma before approving the next. Nothing counts as done until type checks, linting, tests and the build pass and both screen sizes have been checked.

That way of working is the point: deciding what good looks like, writing it down clearly enough for a tool to follow, and checking the result closely.

## Status and next steps

- **Live:** home page; events list (grouped by month on desktop, by week on mobile, with search and kind filters), event pages and Add to calendar; groups list (grouped by kind, with search), group pages, and each group's next meetup read from its own calendar feed; places list (grouped by area, with search and kind chips on mobile) and place pages with a map, directions, and the events and groups that meet there; companies list (A–Z, with search across site stacks) and company pages with why each is listed, its public signals and companies that build the same way; resources list (under six headings, with search across topics and tools) and resource pages with pricing, author, what each works with, and a dated field note where I've tested it; event and group pages link to their place, and event pages to the group or company that runs them; a This week panel with what's on and who's meeting; an About page with what gets listed and how entries are checked; forms to suggest an entry and to report a change to any entry; a site-wide search across all five collections, with shareable results; a page for each topic that gathers its entries from every collection, with featured picks, the next event and related topics, linked from every topic label.
- **Placeholders:** the two hero patterns marked "placeholder", and the sample events, groups, places, companies and resources currently in the CMS.
- **Next:** real content ([launch-day list](docs/launch-day.md)); filters; photos of the entries themselves; an animated transition from the home page into the guide.

## Run it locally

Needs Node 24 (see `.nvmrc`) and access to the Sanity project.

```bash
npm install
# create .env.local with the values below
npm run dev                  # http://localhost:3000
npm run studio               # Sanity Studio on http://localhost:3333
```

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | Sanity project ID (public) |
| `NEXT_PUBLIC_SANITY_DATASET` | Dataset name, `production` |
| `SANITY_API_READ_TOKEN` | Server-only read token, for live content updates |
| `SANITY_API_WRITE_TOKEN` | Server-only token with Editor access, for saving what visitors send. Needed only to send the forms |
| `SANITY_WEBHOOK_SECRET` | Server-only secret shared with the Sanity webhook, so published changes show in seconds. Needed only on the live site |

| Script | Does |
|---|---|
| `npm run typecheck` | TypeScript, no output files |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (Node's built-in test runner) |
| `npm run tokens` / `tokens:check` | Generate `tokens.css` / fail if it was hand-edited |
| `npm run build` | Production build |

## Repo map

```
src/app/          Pages and routes (App Router)
src/components/   UI components, styled only with tokens
src/sanity/       Queries, data fetching, date formatting and their tests
src/styles/       tokens.css (generated, never edited by hand)
tokens/           tokens.json, the code-side record of the design variables
scripts/          The token generator
studio/           Sanity Studio and the content schema
docs/             Brief, scope, content model, decisions, process log
```
