import { cacheLife } from "next/cache";
import { monthKey } from "./format";
import { sanityFetch } from "./live";
import { HOME_EVENTS_QUERY } from "./queries";

const DAY = 24 * 60 * 60 * 1000;

/**
 * Event data for the home page.
 *
 * Cached: publishing in Sanity clears this cache straight away (through <SanityLive />).
 * cacheLife("hours") adds a time limit as well, because "next up" also changes when an
 * event simply ends, and no publish happens then.
 */
export async function getHomeEvents() {
  "use cache";
  cacheLife("hours");

  const now = new Date();
  const { data } = await sanityFetch({
    query: HOME_EVENTS_QUERY,
    // From 31 days back, so the whole current month can be counted.
    params: { since: new Date(now.getTime() - 31 * DAY).toISOString(), now: now.toISOString() },
    perspective: "published",
    stega: false,
  });

  const thisMonth = monthKey(now);
  const hasEnded = (event: (typeof data.events)[number]) =>
    new Date(event.endDate ?? event.startDate ?? 0) < now;

  const upcoming = data.events.filter((event) => !hasEnded(event));

  return {
    nextUp: upcoming[0] ?? null,
    upcoming: upcoming.slice(0, 5),
    thisMonthCount: data.events.filter(
      (event) => event.startDate && monthKey(new Date(event.startDate)) === thisMonth,
    ).length,
    upcomingCount: data.upcomingCount,
  };
}
