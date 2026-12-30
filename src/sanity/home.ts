import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { countStartingWithin } from "./format";
import { sanityFetch } from "./live";
import { HOME_QUERY } from "./queries";

/**
 * Data for the home page: the next events, and how many entries each section has.
 *
 * Cached: publishing in Sanity clears this cache (through <SanityLive /> and the webhook).
 * cacheLife("hours") adds a time limit as well, because "next up" also changes when an
 * event simply ends, and no publish happens then.
 */
export async function getHome() {
  "use cache";
  cacheLife("hours");

  const now = new Date();
  const { data } = await sanityFetch({
    query: HOME_QUERY,
    params: upcomingParams(now),
    perspective: "published",
    stega: false,
  });

  return {
    nextUp: data.events[0] ?? null,
    upcoming: data.events.slice(0, 3),
    next30DaysCount: countStartingWithin(data.events, now, 30),
    counts: data.counts,
  };
}
