import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { sanityFetch } from "./live";
import { SITEMAP_QUERY } from "./queries";

/**
 * What the sitemap lists from Sanity. Cached like the lists: a publish clears it, and
 * cacheLife("hours") drops events as they end.
 */
export async function getSitemapContent() {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: SITEMAP_QUERY,
    params: upcomingParams(new Date()),
    perspective: "published",
    stega: false,
  });
  return data;
}
