import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { RESOURCE_DETAIL_QUERY, RESOURCE_SLUGS_QUERY, RESOURCES_LIST_QUERY } from "./queries";
import type { RESOURCES_LIST_QUERY_RESULT } from "./sanity.types";

export type ResourceListItem = RESOURCES_LIST_QUERY_RESULT[number];

/**
 * Every resource, for the list column and the mobile list page. Cached like the other lists: a
 * publish in Sanity clears it, and cacheLife("hours") is only a backstop.
 */
export async function getResourcesList(): Promise<{ resources: ResourceListItem[] }> {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: RESOURCES_LIST_QUERY,
    perspective: "published",
    stega: false,
  });
  return { resources: data };
}

/**
 * One resource for /resources/[slug], or null when no published resource has that slug. Cached
 * like the other detail pages: a publish clears it.
 */
export async function getResource(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: RESOURCE_DETAIL_QUERY,
    params: { slug },
    perspective: "published",
    stega: false,
  });
  return data;
}

/** Slugs to prerender at build time. "use cache" for the same reason as getEventSlugs. */
export async function getResourceSlugs() {
  "use cache";
  const { data } = await sanityFetch({
    query: RESOURCE_SLUGS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
