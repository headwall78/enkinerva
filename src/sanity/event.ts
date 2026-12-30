import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { sanityFetch } from "./live";
import { EVENT_DETAIL_QUERY, EVENT_SLUGS_QUERY, EVENTS_LIST_QUERY } from "./queries";

/**
 * One event for /events/[slug], or null when no published event has that slug.
 *
 * Cached like the home page: a publish in Sanity clears it (through
 * <SanityLive /> and the webhook), and cacheLife("hours") refreshes "More like this" as events end.
 */
export async function getEvent(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: EVENT_DETAIL_QUERY,
    params: { slug, ...upcomingParams(new Date()) },
    perspective: "published",
    stega: false,
  });
  return data;
}

/**
 * Slugs to prerender at build time (generateStaticParams). "use cache" because the live
 * sanityFetch tags its results for revalidation, and with `strict: true` it refuses to run
 * anywhere that can't hold those tags.
 */
export async function getEventSlugs() {
  "use cache";
  const { data } = await sanityFetch({
    query: EVENT_SLUGS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}

/**
 * Upcoming events for the list column and the mobile list page, soonest first.
 * Cached like the rest: a publish clears it, and cacheLife("hours") drops events as they end.
 */
export async function getEventsList() {
  "use cache";
  cacheLife("hours");

  // Returned with the events: "This week" is counted from the moment the list was fetched,
  // and a component outside the cache can't read the clock during prerendering.
  const params = upcomingParams(new Date());
  const { data } = await sanityFetch({
    query: EVENTS_LIST_QUERY,
    params,
    perspective: "published",
    stega: false,
  });
  return { events: data, now: params.now };
}
