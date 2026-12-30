import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { nextMeetup, type Meetup } from "@/lib/next-meetup";
import { sanityFetch } from "./live";
import { GROUP_DETAIL_QUERY, GROUP_SLUGS_QUERY, GROUPS_LIST_QUERY } from "./queries";
import type { GROUPS_LIST_QUERY_RESULT } from "./sanity.types";

/** A group in the list, with its next meetup read from its calendar feed (null if none). */
export type GroupListItem = GROUPS_LIST_QUERY_RESULT[number] & { next: Meetup | null };

/**
 * The next meetup in a group's public calendar feed, or null when there's no upcoming date or
 * the feed can't be read (decision 0008).
 *
 * Cached per feed for an hour, so feeds are fetched at most hourly, not on every visit, and one
 * slow or broken feed can't hold up a page for long: the fetch gives up after eight seconds.
 * webcal:// is the same feed over https (it only tells calendar apps to subscribe).
 */
export async function getNextMeetup(feedUrl: string): Promise<Meetup | null> {
  "use cache";
  cacheLife("hours");

  try {
    const response = await fetch(feedUrl.replace(/^webcal:/i, "https:"), {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    return nextMeetup(await response.text(), new Date());
  } catch {
    return null;
  }
}

/**
 * Every group, each with its next meetup, for the list column and the mobile list page.
 * Cached like the events list: a publish in Sanity clears it, and cacheLife("hours") moves the
 * next meetups on as dates pass.
 */
export async function getGroupsList(): Promise<{ groups: GroupListItem[]; now: string }> {
  "use cache";
  cacheLife("hours");

  const now = new Date().toISOString();
  const { data } = await sanityFetch({
    query: GROUPS_LIST_QUERY,
    perspective: "published",
    stega: false,
  });
  const groups = await Promise.all(
    data.map(async (group) => ({
      ...group,
      next: group.calendarFeedUrl ? await getNextMeetup(group.calendarFeedUrl) : null,
    })),
  );
  return { groups, now };
}

/**
 * One group for /groups/[slug], or null when no published group has that slug. Cached like the
 * event page: a publish clears it, and cacheLife("hours") moves its upcoming event on.
 */
export async function getGroup(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: GROUP_DETAIL_QUERY,
    params: { slug, ...upcomingParams(new Date()) },
    perspective: "published",
    stega: false,
  });
  return data;
}

/** Slugs to prerender at build time. "use cache" for the same reason as getEventSlugs. */
export async function getGroupSlugs() {
  "use cache";
  const { data } = await sanityFetch({
    query: GROUP_SLUGS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
