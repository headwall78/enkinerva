import { defineQuery } from "next-sanity";

// Venues and usual places: `venueName` / `usualPlaceName` is the linked Place's name, or the
// plain-text fallback when there's no Place (decided in docs/plans/2026-12-19-places.md), so
// lists and cards never need to know which one it was. Detail pages also get the Place itself
// (`venue`, `usualPlace`) to link to it.

// Query names must be unique across the app: TypeGen names the result type after them
// (HOME_QUERY -> HOME_QUERY_RESULT in sanity.types.ts).

/**
 * The filter for events that aren't over. `$now` and `$today` come from upcomingParams
 * (src/lib/bay-time.ts). When the time isn't announced, the one typed in the Studio means
 * nothing, so the event stays until its last day is over in San Francisco.
 */
const EVENT_NOT_OVER = `coalesce(endDate, startDate) >= select(timeNotAnnounced == true => $today, $now)`;

/**
 * Home page: every event that hasn't ended, soonest first, plus the Index counts.
 * An event without an end date counts as ended once it starts. `counts` keys are the section ids
 * in src/lib/nav.ts, and each count uses the same filter as that section's list, so the number
 * always matches the page it links to.
 */
export const HOME_QUERY = defineQuery(`{
  "events": *[_type == "event" && defined(slug.current) && ${EVENT_NOT_OVER}]
    | order(startDate asc) {
      _id,
      name,
      "slug": slug.current,
      startDate,
      endDate,
      timeNotAnnounced,
      "venueName": coalesce(venue->name, venueText),
      area,
      cost,
      kind
    },
  "counts": {
    "events": count(*[_type == "event" && defined(slug.current) && ${EVENT_NOT_OVER}]),
    "groups": count(*[_type == "group" && defined(slug.current)]),
    "places": count(*[_type == "place" && defined(slug.current)]),
    "companies": count(*[_type == "company" && defined(slug.current)]),
    "resources": count(*[_type == "resource" && defined(slug.current)])
  }
}`);

/**
 * The events list (desktop list column, mobile list page): every event that hasn't ended,
 * soonest first. Summary is fetched for the list's search, which matches name and summary.
 */
export const EVENTS_LIST_QUERY = defineQuery(`
  *[_type == "event" && defined(slug.current) && ${EVENT_NOT_OVER}]
    | order(startDate asc) {
      _id,
      name,
      "slug": slug.current,
      summary,
      kind,
      startDate,
      endDate,
      "venueName": coalesce(venue->name, venueText),
      area,
      angle,
      cost,
      featured,
      "topics": topics[]->name,
      "topicSlugs": topics[]->slug.current
    }
`);

/** Every event slug, for generateStaticParams (prerenders each event page at build time). */
export const EVENT_SLUGS_QUERY = defineQuery(`
  *[_type == "event" && defined(slug.current)].slug.current
`);

/**
 * One event for its detail page, plus up to three "More like this" events: other events that
 * haven't ended, the ones sharing the most topics first, then soonest first.
 */
export const EVENT_DETAIL_QUERY = defineQuery(`
  *[_type == "event" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    startDate,
    endDate,
    timeNotAnnounced,
    "venueName": coalesce(venue->name, venueText),
    area,
    cost,
    angle,
    format,
    ticketUrl,
    website,
    lastChecked,
    thanksTo,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "venue": venue->{ name, "slug": slug.current, neighborhood, address },
    // A Group or a Company (one field, two types): _type says which page to link to, and each
    // brings its own meta line (a group's frequency and feed, a company's whyListed).
    "organizer": organizer->{ _type, name, "slug": slug.current, frequency, calendarFeedUrl, whyListed },
    "related": *[
      _type == "event" && _id != ^._id && defined(slug.current)
      && ${EVENT_NOT_OVER}
    ] | order(count((topics[]._ref)[@ in ^.^.topics[]._ref]) desc, startDate asc) [0...3] {
      _id,
      name,
      "slug": slug.current,
      startDate,
      "venueName": coalesce(venue->name, venueText),
      area,
      cost,
      kind
    }
  }
`);

/** The most recent lastChecked across every content type: the top bar's "last checked". */
export const SITE_LAST_CHECKED_QUERY = defineQuery(`
  *[defined(lastChecked)] | order(lastChecked desc)[0].lastChecked
`);

/**
 * Every group for the list column and the mobile list page. Grouped by kind and sorted by next
 * meetup in code (groupByKind), since the next meetup comes from each group's calendar feed.
 */
export const GROUPS_LIST_QUERY = defineQuery(`
  *[_type == "group" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    frequency,
    "usualPlaceName": coalesce(usualPlace->name, usualPlaceText),
    area,
    angle,
    cost,
    calendarFeedUrl,
    featured,
    "topics": topics[]->name,
    "topicSlugs": topics[]->slug.current
  }
`);

/**
 * One group for /groups/[slug]. `upcoming` is the next event it organizes (the "Upcoming / Event"
 * card); `related` ranks other groups by shared topics, then same kind, then A–Z ("More like
 * this"). Inside order(), a plain comparison reaches the group with ^; the topic count needs ^.^
 * because it sits inside one more filter.
 */
export const GROUP_DETAIL_QUERY = defineQuery(`
  *[_type == "group" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    frequency,
    "usualPlaceName": coalesce(usualPlace->name, usualPlaceText),
    area,
    angle,
    cost,
    format,
    joinUrl,
    calendarFeedUrl,
    website,
    lastChecked,
    thanksTo,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "usualPlace": usualPlace->{ name, "slug": slug.current, neighborhood },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "upcoming": *[
      _type == "event" && organizer._ref == ^._id && defined(slug.current)
      && ${EVENT_NOT_OVER}
    ] | order(startDate asc) [0] { _id, name, "slug": slug.current, startDate, endDate },
    "related": *[_type == "group" && _id != ^._id && defined(slug.current)]
      | order(count((topics[]._ref)[@ in ^.^.topics[]._ref]) desc, select(kind == ^.kind => 1, 0) desc, name asc)
      [0...3] { _id, name, "slug": slug.current, kind, frequency, "usualPlaceName": coalesce(usualPlace->name, usualPlaceText), area, cost }
  }
`);

/** Every group slug, for generateStaticParams. */
export const GROUP_SLUGS_QUERY = defineQuery(`
  *[_type == "group" && defined(slug.current)].slug.current
`);

/** Every place, for the list column and the mobile list page. */
export const PLACES_LIST_QUERY = defineQuery(`
  *[_type == "place" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    neighborhood,
    address,
    area,
    cost,
    featured,
    "topics": topics[]->name,
    "topicSlugs": topics[]->slug.current
  }
`);

export const PLACE_SLUGS_QUERY = defineQuery(`
  *[_type == "place" && defined(slug.current)].slug.current
`);

/**
 * One place for /places/[slug]. `events` are the upcoming events held there and `groups` the
 * groups that usually meet there (Figma "Events here", "Groups that meet here"). `related` is the
 * three nearest places (geo::distance, in metres); places without a location come after, A–Z.
 */
export const PLACE_DETAIL_QUERY = defineQuery(`
  *[_type == "place" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    neighborhood,
    address,
    location,
    area,
    cost,
    laptopFriendly,
    hostsEvents,
    nearestTransit,
    website,
    lastChecked,
    thanksTo,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "events": *[
      _type == "event" && venue._ref == ^._id && defined(slug.current)
      && ${EVENT_NOT_OVER}
    ] | order(startDate asc) [0...3] { _id, name, "slug": slug.current, startDate, endDate },
    "groups": *[_type == "group" && usualPlace._ref == ^._id && defined(slug.current)]
      | order(name asc) [0...3] { _id, name, "slug": slug.current, frequency, calendarFeedUrl },
    "related": *[_type == "place" && _id != ^._id && defined(slug.current)]
      | order(
          select(defined(location) && defined(^.location) => geo::distance(location, ^.location), 1e12) asc,
          name asc
        )
      [0...3] { _id, name, "slug": slug.current, kind, neighborhood, area, cost }
  }
`);

/**
 * Every company, for the list column and the mobile list page. `stack` is the site stack's tool
 * names in the editor's order: the first is the row's tag, and search looks at all of them.
 */
export const COMPANIES_LIST_QUERY = defineQuery(`
  *[_type == "company" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    summary,
    whyListed,
    kind,
    neighborhood,
    area,
    featured,
    "stack": siteStack[]->name,
    "topics": topics[]->name,
    "topicSlugs": topics[]->slug.current
  }
`);

/**
 * One company for /companies/[slug]. `events` are the upcoming events it organizes (Figma
 * "Hosts or sponsors / Event"). `related` ranks other companies by how many site stack tools and
 * topics they share, then A–Z ("More like this" means "builds the same way"; Roy, 2026-12-22).
 * As in GROUP_DETAIL_QUERY, the counts reach the company with ^.^ inside the extra filter; the
 * sum needs its brackets before desc, and coalesce keeps a missing list from making it null.
 */
export const COMPANY_DETAIL_QUERY = defineQuery(`
  *[_type == "company" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    whyListed,
    neighborhood,
    area,
    size,
    workStyle,
    signals,
    "stack": siteStack[]->name,
    siteNotes,
    careersUrl,
    website,
    lastChecked,
    thanksTo,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "events": *[
      _type == "event" && organizer._ref == ^._id && defined(slug.current)
      && ${EVENT_NOT_OVER}
    ] | order(startDate asc) [0...3] {
      _id, name, "slug": slug.current, startDate, endDate, "venueName": coalesce(venue->name, venueText)
    },
    "related": *[_type == "company" && _id != ^._id && defined(slug.current)]
      | order(
          (
            coalesce(count((siteStack[]._ref)[@ in ^.^.siteStack[]._ref]), 0)
            + coalesce(count((topics[]._ref)[@ in ^.^.topics[]._ref]), 0)
          ) desc,
          name asc
        )
      [0...3] { _id, name, "slug": slug.current, kind, neighborhood, area, size, workStyle }
  }
`);

/** Every company slug, for generateStaticParams. */
export const COMPANY_SLUGS_QUERY = defineQuery(`
  *[_type == "company" && defined(slug.current)].slug.current
`);

/**
 * Every resource, for the list column and the mobile list page. Grouped under six headings in
 * code (groupResources). Topic and stack names in the editor's order: the first topic is the
 * row's tag, and search looks at all of them.
 */
export const RESOURCES_LIST_QUERY = defineQuery(`
  *[_type == "resource" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    detail,
    pricing,
    author,
    featured,
    "topics": topics[]->name,
    "topicSlugs": topics[]->slug.current,
    "worksWith": worksWith[]->name
  }
`);

/**
 * One resource for /resources/[slug]. `related` ranks other resources by how many topics and
 * "works with" tools they share, then A–Z; kinds can mix ("More like this" in Figma). Counts and
 * brackets as in COMPANY_DETAIL_QUERY.
 */
export const RESOURCE_DETAIL_QUERY = defineQuery(`
  *[_type == "resource" && slug.current == $slug][0] {
    _id,
    name,
    "slug": slug.current,
    summary,
    kind,
    pricing,
    angle,
    area,
    author,
    authorNote,
    "worksWith": worksWith[]->name,
    worksWithNote,
    testedNote,
    testedOn,
    resourceUrl,
    website,
    lastChecked,
    thanksTo,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "related": *[_type == "resource" && _id != ^._id && defined(slug.current)]
      | order(
          (
            coalesce(count((topics[]._ref)[@ in ^.^.topics[]._ref]), 0)
            + coalesce(count((worksWith[]._ref)[@ in ^.^.worksWith[]._ref]), 0)
          ) desc,
          name asc
        )
      [0...3] { _id, name, "slug": slug.current, kind, pricing, angle }
  }
`);

/** Every resource slug, for generateStaticParams. */
export const RESOURCE_SLUGS_QUERY = defineQuery(`
  *[_type == "resource" && defined(slug.current)].slug.current
`);

// The entry a "Report a change" form is about, of any type: enough to name it and link to it.
export const REPORT_ENTRY_QUERY = defineQuery(`
  *[_type in ["event", "group", "place", "company", "resource"] && _type == $kind && slug.current == $slug][0] {
    _id,
    name,
    lastChecked
  }
`);

/**
 * Every topic, A–Z. A topic page finds its own here and its related topics among the rest; its
 * entries come from the five lists above, which carry `topicSlugs` for that.
 */
export const TOPICS_QUERY = defineQuery(`
  *[_type == "topic" && defined(slug.current)] | order(name asc) {
    _id,
    name,
    "slug": slug.current,
    summary
  }
`);

/**
 * Every entry and topic with a page, for /sitemap.xml. Ended events are left out, as in
 * EVENTS_LIST_QUERY. `topicSlugs` says which topics have something to show.
 */
export const SITEMAP_QUERY = defineQuery(`{
  "entries": *[
    _type in ["event", "group", "place", "company", "resource"] && defined(slug.current)
    && (_type != "event" || ${EVENT_NOT_OVER})
  ] | order(_type asc, slug.current asc) {
    _type,
    "slug": slug.current,
    _updatedAt,
    "topicSlugs": topics[]->slug.current
  },
  "topics": *[_type == "topic" && defined(slug.current)] | order(slug.current asc) {
    "slug": slug.current,
    _updatedAt
  }
}`);
