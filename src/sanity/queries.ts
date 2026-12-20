import { defineQuery } from "next-sanity";

// Query names must be unique across the app: TypeGen names the result type after them
// (HOME_EVENTS_QUERY -> HOME_EVENTS_QUERY_RESULT in sanity.types.ts).

/**
 * Home page events: every event that hasn't ended since $since, soonest first, plus the
 * number still to come. An event without an end date counts as ended once it starts.
 */
export const HOME_EVENTS_QUERY = defineQuery(`{
  "events": *[_type == "event" && defined(slug.current) && coalesce(endDate, startDate) >= $since]
    | order(startDate asc) {
      _id,
      name,
      "slug": slug.current,
      startDate,
      endDate,
      venueText,
      area,
      cost,
      kind
    },
  "upcomingCount": count(*[_type == "event" && coalesce(endDate, startDate) >= $now])
}`);

/**
 * The events list (desktop list column, mobile list page): every event that hasn't ended,
 * soonest first. Summary is fetched for the list's search, which matches name and summary.
 */
export const EVENTS_LIST_QUERY = defineQuery(`
  *[_type == "event" && defined(slug.current) && coalesce(endDate, startDate) >= $now]
    | order(startDate asc) {
      _id,
      name,
      "slug": slug.current,
      summary,
      kind,
      startDate,
      venueText,
      area,
      angle,
      cost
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
    venueText,
    area,
    cost,
    angle,
    format,
    ticketUrl,
    website,
    lastChecked,
    description,
    image { alt, crop, hotspot, asset->{ _id, url, metadata { lqip } } },
    "topics": topics[]->{ _id, name, "slug": slug.current },
    "related": *[
      _type == "event" && _id != ^._id && defined(slug.current)
      && coalesce(endDate, startDate) >= $now
    ] | order(count((topics[]._ref)[@ in ^.^.topics[]._ref]) desc, startDate asc) [0...3] {
      _id,
      name,
      "slug": slug.current,
      startDate,
      venueText,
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
    usualPlaceText,
    area,
    angle,
    calendarFeedUrl
  }
`);
