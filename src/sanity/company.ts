import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { COMPANIES_LIST_QUERY } from "./queries";
import type { COMPANIES_LIST_QUERY_RESULT } from "./sanity.types";

export type CompanyListItem = COMPANIES_LIST_QUERY_RESULT[number];

/**
 * Every company, for the list column and the mobile list page. Cached like the other lists: a
 * publish in Sanity clears it, and cacheLife("hours") is only a backstop.
 */
export async function getCompaniesList(): Promise<{ companies: CompanyListItem[] }> {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: COMPANIES_LIST_QUERY,
    perspective: "published",
    stega: false,
  });
  return { companies: data };
}
