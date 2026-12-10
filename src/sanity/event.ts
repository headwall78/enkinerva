import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { EVENT_DETAIL_QUERY, EVENT_SLUGS_QUERY } from "./queries";

/**
 * One event for /events/[slug], or null when no published event has that slug.
 *
 * Cached like the home page: a publish in Sanity clears it straight away (through
 * <SanityLive />), and cacheLife("hours") refreshes "More like this" as events end.
 */
export async function getEvent(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: EVENT_DETAIL_QUERY,
    params: { slug, now: new Date().toISOString() },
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
