# 0002: Search and filter per collection, with a light site-wide search

*Status: accepted by Roy, 2026-12-02.*

## Context

Decision 0001 split content into one collection per type. The original plan had a single search page filtering all collections at once, which in Webflow means combining five collection lists into one (via Finsweet Attributes) and offering only filters that every type shares.

## Decision

- **Each collection has its own search and filters**, with filters that fit its fields (Events by date and format, Places by area and laptop-friendliness, Companies by signals and stack, and so on). The full filter list per collection is in `data-model.md`.
- In the explorer, the **top of the list column** has a quick search box (narrows the current list as you type) and a **Filters** button that opens that collection's filters above the list.
- An **advanced search page per collection** (filter sidebar, list/table toggle, result count) is optional; decide during design whether the explorer's filters are enough.
- **Site-wide search** stays light: the rail's search icon uses Webflow's built-in site search (it indexes published pages, including CMS item pages) in the Webflow version, and a grouped custom search in the Next.js version.
- **Topic pages** (e.g. `/topics/webflow`) list everything with that topic, grouped by type. This covers cross-collection browsing without a combined search.

## Why

- Filters can match each collection's content instead of a lowest-common-denominator set.
- It removes the riskiest part of the Webflow build (combining lists), which decision 0001 named as its trade-off.
- It matches the explorer: you're already in a collection, so search applies to it.
- Topic pages and the site-wide search cover the searches that span collections ("everything about Webflow"), and topic pages are also good for search engines.

## Trade-off

Webflow's built-in site search returns plain results (title and snippet), not grouped or filtered. That's acceptable for version 1; the Next.js version can replace it.

## Amendment, 2026-12-29: how search works in the Next.js version

*Roy took all three recommendations in the [search plan](../plans/2026-12-29-search.md). The original decision above is kept as the record of the plan.*

- **Site-wide search is a page, `/search?q=…`,** opened from the top bar and the phone header. The search is in the address, so results can be shared and Back returns to them. An overlay would have opened faster but couldn't be shared, and would have needed its own handling for focus, Back and small phones.
- **Results are grouped by collection,** using the parts of the Figma "Topic / Desktop" page, across the full width beside the rail. Figma has no search page.
- **One set of matching rules for every search** (`src/lib/search.ts`). Each list had its own, from two fields to seven. Now every word typed has to match somewhere: name, summary, kind, place, area, topics or tools. Accents don't matter, and a plural finds the singular. An entry can't be found in one search and missed by the other.
- **It runs in the browser,** on the lists each page already loads and caches. The whole guide was 31 entries, about 3 KB compressed, when this was built, so results are instant and there's no search service to run or pay for.
- **An empty search in a list leads on:** "Search all collections" carries the typed words over.
- **Results pages are hidden from search engines,** since they only repeat the entries.

### When to revisit

- **Several hundred entries:** the lists get too big to send with the page. Move the matching to the server; the page and its address stay the same.
- **Not built:** filters, the past-events archive (search covers upcoming events only), typo matching and highlighted words.

### Worth remembering

- Safari blocks a page that changes its address too often, so the address waits for a 0.3-second pause in typing.
- An address change that lands while a link is opening cancels the link. Any press on the page therefore saves the address first.

## Amendment, 2026-12-29: topic pages

*Roy took all three recommendations in the [topics plan](../plans/2026-12-29-topics.md).*

- **Each topic has a page, `/topics/<slug>`,** built from the Figma "Topic / Desktop" frame. Topic labels on every entry and the topics on the search page link to it. Those search-page buttons used to run a search, which matches words; a topic page lists what was tagged.
- **It filters the same five lists the collections load,** rather than asking Sanity a separate question. A separate query would be shorter but could count differently: ended events have to stay out, and a group's next meetup comes from its calendar, not Sanity.
- **"Start here" uses the Featured tick,** so it is always someone's pick, never filled in automatically.

**Trade-off:** Featured is one tick per entry, so an entry is featured in all of its topics at once. If that gets in the way once there is real content, give each topic its own list, picked and ordered in the Studio.
