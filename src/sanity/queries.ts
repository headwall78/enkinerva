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
