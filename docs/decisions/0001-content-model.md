# 0001: Separate collections per content type, with shared taxonomies

*Status: accepted by Roy, 2026-12-02.*

## Context

The site lists several kinds of things (events, groups, places, companies, resources). The home explorer browses them by type, and the search page filters across all of them at once. Webflow CMS comes first and Sanity later.

Two options:

1. **One `Entry` collection** with a `type` field, and every field any type might need.
2. **One collection per type** (Event, Group, Place, Company, Resource), plus shared taxonomy collections (Topic, Stack).

## Decision

Option 2: one collection per type, with shared fields named identically across them, and a shared Topic collection for filtering across types.

## Why

- **Each type gets only the fields that make sense for it.** A single collection would show editors a calendar feed field on a café and a coordinates field on a company. Half-empty, type-dependent fields are confusing to fill in and to validate.
- **It matches how Sanity models content.** Separate document types with references are Sanity's normal pattern, and GROQ can still query across types (`*[_type in ["group","place","company"]]`). Moving to Sanity then becomes a mapping, not a redesign.
- **The explorer browses by type anyway.** Each icon in the explorer's rail opens one collection's list, so no combining is needed on the homepage.
- **Shared field names keep cross-type features simple.** `area`, `topics` and `lastChecked` mean the same thing everywhere, so the search page can filter on them across all types.

## Trade-off

*Update: resolved by decision 0002 (search per collection), which removes the need to combine lists. The original note is kept below for the record.*

The search page in Webflow has to combine several collection lists into one before filtering. Finsweet Attributes can combine lists; this needs confirming with the current version during the Webflow build. If it turns out to be unreliable, the fallback is a search page with a type switcher (one list at a time) until the Next.js version, where combining is trivial.
