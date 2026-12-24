import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { RESOURCES_LIST_QUERY } from "./queries";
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
