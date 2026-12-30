# Brief: cauliflower

*Working name. Status: draft, 2026-12-02.*

## One line

A Bay Area field guide for people who design and build for the web, whether that's your job, part of your job, or where you're heading: the events, groups, places and companies of design engineering.

Who counts and what gets listed is defined in [scope.md](scope.md).

## Why it exists

Information for this group is spread across meetup pages, Slack and Discord invites, company career pages and word of mouth. General tech-event calendars are crowded and mostly about startups and AI; nothing is organized around people who design *and* build. The site also documents how this part of the industry works in the Bay Area, as learned while building it.

## Audience

| | Primary: people who build | Secondary: people who hire |
|---|---|---|
| Who | Anyone moving toward the overlap of design and development, from either side: designers learning to build (as a job or not), developers learning to design, and people already working in the overlap under any of its titles | Design leads, founders, marketing-team leads, agency owners |
| How they arrive | Search, word of mouth, community links | Shared links, the newsletter (later), events |
| What they need | Fast browsing, accurate details, things to save or add to a calendar | Evidence of craft and judgment in the site itself |

Scope is deliberately narrow: design engineering in the Bay Area, not all of tech.

## Version 1 scope

**Content (about 60 entries at launch)**

- **Events:** one-off events (conferences, design weeks, single evening talks), announced well in advance. Online-only ones when they matter and connect to the Bay Area (docs/scope.md). Roy reviews them about weekly; past events hide automatically and move to an archive.
- **Groups:** recurring meetups, talk series, communities
- **Places:** coworking, maker spaces, laptop-friendly cafés, event venues
- **Companies:** Bay Area companies where design engineering visibly happens, each with a one-line reason it's listed, the public signals behind it, and how its site is built
- **Resources:** tools to use and things to read (libraries, articles, courses, newsletters), with Roy's own notes where he has tested something. Not limited to the Bay Area.

Later: **Picks** (a short, opinionated weekly list or newsletter).

**Pages**

| Page | Purpose |
|---|---|
| Home: explorer | Like an IDE: a narrow **icon rail** of categories (Events, Groups, Places, Companies, Resources, then About; Search moved to the top bar on 2026-12-19), a **list column** with collapsible headings where grouping helps (each collection groups its own way: see "How lists are grouped" in data-model.md), and a **detail panel** showing the selected entry. With nothing selected, the detail panel shows "This week": upcoming events and featured entries. Selecting an entry updates the URL to that entry's own page. For browsing. |
| Search (per collection) | Each collection is searched on its own (decision 0002): a quick search box and a Filters button at the top of the explorer's list column, with filters that fit that collection. An optional advanced page per collection (filter sidebar, list/table toggle, result count) is decided during design. For finding. |
| Site-wide search | Search in the top bar and the phone header opens `/search`: results from all five collections as you type, grouped by collection (built 2026-12-29, decision 0002 amendment) |
| Topic pages | `/topics/<slug>`: everything with that topic, grouped by collection, with featured entries ("Start here"), the next event and related topics. Opened from the topic labels on entries and the search page (built 2026-12-29) |
| Item pages | One template per collection (event, group, place, company, resource) |
| About / curated by | Who runs it, how entries are chosen (from scope.md), how to suggest one |
| Roles (soon after launch) | A glossary of the field's job titles, what each usually means, and how it varies between product companies, agencies and marketing teams |

**Interactive features**

- Explorer selection and search filters reflected in the URL, so views can be shared and the back button works
- Keyboard navigation in the explorer (arrow keys, Enter to expand)
- **Next meetup** widget: reads a group's public calendar feed and shows the next date, with "add to calendar". Built as a Webflow code component, later a React component.
- Optional: a small map of places
- A no-results state written in the site's voice

**Responsive layout** (matching Webflow's breakpoints):

| Width | Layout |
|---|---|
| Desktop (992px and up; the full three-part layout is designed for 1200px+) | Rail, list column, detail panel. The top bar stays put; the rail and list column stick under it at one window's height, and the list scrolls on its own. The detail panel scrolls the page, so at its end the rail and list move up with it and the footer appears (changed 2026-12-19, Roy: originally "panels scroll on their own; the page does not"). Search is in the top bar; the rail ends with About. |
| Tablet (≤991px) | Rail and list; the detail opens as a sheet sliding over the right side, with a close button |
| Mobile (≤767px, tightened at ≤478px) | Bottom tab bar with 5 tabs: Events, Groups, Places, Companies, Resources (icon plus a one-word label; 5 is the most phone guidelines recommend). The logo in the header opens "This week", the mobile home screen. Search and About move to the header. The list fills the screen, with subcategory chips that scroll sideways and headings that stay put while scrolling. Tapping an entry slides in a full-screen detail with a back arrow; the URL changes, so the phone's back gesture works, and going back keeps the list's scroll position. The page scrolls normally. The tab bar respects the iPhone safe area (`env(safe-area-inset-bottom)`). |

On mobile, "This week" becomes the home screen behind the logo, because there is no empty detail panel to show it in and a sixth tab would be too many.

**Rail labels:** icons always have visible short labels (or the rail widens on hover to show them); tooltips alone are not enough for touch and keyboard users. The rail is a tab list for screen readers, and arrow keys move between categories.

## Look and feel (direction only; Roy decides the palette and type)

- **Reference:** initialized.com. Borrow the principles, not the brand:
  - the layout as a visible grid of cells with heavy rules
  - fast, whole-cell hover states (about 0.25–0.3s ease) instead of underlines or shadows
  - a load-in where structure draws first and content fills in
  - color used as a reward or signal (their photos are greyscale until hovered)
- **Not borrowed:** their handwriting, photography, title-block wording or black-and-white palette. This site is in color.
- **Possible system:** each content type gets its own color, like transit lines on a map, and that color appears on hover and selection. A palette with a job, not decoration.
- **Mode:** the shell and home explorer are brand mode (personality); the search page leans product mode (clarity first).

## Not in scope

- One-off events that aren't announced well in advance
- All of tech, or a national directory
- A jobs board (companies link to their own career pages)
- User accounts

## Build path

1. Figma: tokens, styles, explorer and search designs (Relume sections where they fit)
2. Webflow: CMS, Finsweet Attributes for filters, the Next meetup code component. Publish to the webflow.io staging address as the first public version.
3. DevLink, Next.js, Sanity and Vercel: the code version of the same site.

## Success for version 1

- About 60 checked entries across the five collections
- Explorer and search work on desktop and mobile, with no accessibility blockers
- One live code component in production
- Published and shareable

## Open questions

- Final name
- Palette and type (Roy, in progress)
- Picks and newsletter: whether, and how often
- Realistic weekly hours for upkeep after launch (events: about weekly, committed)
- Rail icons: an existing icon set or custom-drawn
