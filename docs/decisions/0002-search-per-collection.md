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
