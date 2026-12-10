import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { SITE_LAST_CHECKED_QUERY } from "./queries";

/** Site-level status for the top bar: the latest lastChecked of any entry. Cached for a day. */
export async function getSiteLastChecked() {
  "use cache";
  cacheLife("days");

  const { data } = await sanityFetch({
    query: SITE_LAST_CHECKED_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
