import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";
import { sitemapEntries } from "@/lib/sitemap-entries";
import { getSitemapContent } from "@/sanity/sitemap";

// /sitemap.xml: the list of pages for search engines. robots.txt, which tells them where it is,
// waits until the sample entries are gone (Roy, 2026-12-29).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(siteUrl, await getSitemapContent());
}
