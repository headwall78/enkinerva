import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { sanityFetch } from "./live";
import { PLACE_DETAIL_QUERY, PLACE_SLUGS_QUERY, PLACES_LIST_QUERY } from "./queries";
import type { PLACES_LIST_QUERY_RESULT } from "./sanity.types";

export type PlaceListItem = PLACES_LIST_QUERY_RESULT[number];

/**
 * Every place, for the list column and the mobile list page. Cached like the other lists: a
 * publish in Sanity clears it. cacheLife("hours") only as a backstop; places don't move on with
 * time the way events and meetups do.
 */
export async function getPlacesList(): Promise<{ places: PlaceListItem[] }> {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: PLACES_LIST_QUERY,
    perspective: "published",
    stega: false,
  });
  return { places: data };
}

/**
 * One place for /places/[slug], or null when no published place has that slug. Cached like the
 * other detail pages: a publish clears it, and cacheLife("hours") moves its upcoming events on.
 */
export async function getPlace(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: PLACE_DETAIL_QUERY,
    params: { slug, ...upcomingParams(new Date()) },
    perspective: "published",
    stega: false,
  });
  return data;
}

/** Slugs to prerender at build time. "use cache" for the same reason as getEventSlugs. */
export async function getPlaceSlugs() {
  "use cache";
  const { data } = await sanityFetch({
    query: PLACE_SLUGS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
