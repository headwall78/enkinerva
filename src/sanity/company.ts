import { cacheLife } from "next/cache";
import { upcomingParams } from "@/lib/bay-time";
import { sanityFetch } from "./live";
import { COMPANIES_LIST_QUERY, COMPANY_DETAIL_QUERY, COMPANY_SLUGS_QUERY } from "./queries";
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

/**
 * One company for /companies/[slug], or null when no published company has that slug. Cached
 * like the other detail pages: a publish clears it, and cacheLife("hours") moves its hosted
 * events on.
 */
export async function getCompany(slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: COMPANY_DETAIL_QUERY,
    params: { slug, ...upcomingParams(new Date()) },
    perspective: "published",
    stega: false,
  });
  return data;
}

/** Slugs to prerender at build time. "use cache" for the same reason as getEventSlugs. */
export async function getCompanySlugs() {
  "use cache";
  const { data } = await sanityFetch({
    query: COMPANY_SLUGS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
