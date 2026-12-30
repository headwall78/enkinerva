import { cacheLife } from "next/cache";
import type { EntryKind } from "@/lib/submission";
import { sanityFetch } from "./live";
import { REPORT_ENTRY_QUERY } from "./queries";

/** The entry a report is about, or null when there's no such page. Cached like the entry's page. */
export async function getReportEntry(kind: EntryKind, slug: string) {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: REPORT_ENTRY_QUERY,
    params: { kind, slug },
    perspective: "published",
    stega: false,
  });
  return data;
}
