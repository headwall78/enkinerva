import type { MetadataRoute } from "next";
import type { SITEMAP_QUERY_RESULT } from "../sanity/sanity.types";
import { ABOUT_HREF, collections, sections, SUGGEST_HREF, topicHref } from "./nav.ts";

/**
 * Every page a search engine should know. Search, the report forms and topics with no entries are
 * left out because those pages are hidden from search engines; the query leaves out ended events,
 * like the lists. No priority or changeFrequency: Google ignores both.
 */
export function sitemapEntries(siteUrl: string, { entries, topics }: SITEMAP_QUERY_RESULT): MetadataRoute.Sitemap {
  const pages = [...sections.flatMap(({ href }) => href ?? []), ABOUT_HREF, SUGGEST_HREF];
  const usedTopics = new Set(entries.flatMap(({ topicSlugs }) => topicSlugs ?? []));

  return [
    { url: siteUrl },
    ...pages.map((href) => ({ url: `${siteUrl}${href}` })),
    ...entries.map(({ _type, slug, _updatedAt }) => ({
      url: `${siteUrl}${collections[_type].href}/${slug}`,
      lastModified: _updatedAt,
    })),
    ...topics
      .filter(({ slug }) => usedTopics.has(slug))
      .map(({ slug, _updatedAt }) => ({ url: `${siteUrl}${topicHref(slug)}`, lastModified: _updatedAt })),
  ];
}
