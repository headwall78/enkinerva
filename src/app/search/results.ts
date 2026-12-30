import {
  companyEntry,
  type EntryRow,
  type EntryText,
  eventEntry,
  groupEntry,
  type Guide,
  placeEntry,
  position,
  resourceEntry,
} from "../../lib/guide.ts";
import { collections } from "../../lib/nav.ts";
import { joinMeta } from "../../sanity/format.ts";
import {
  companyText,
  eventText,
  groupText,
  matches,
  nameMatchesFirst,
  placeText,
  resourceText,
  searchWords,
} from "../../lib/search.ts";
import type { EntryKind } from "../../lib/submission";
import type { TOPICS_QUERY_RESULT } from "../../sanity/sanity.types";

type Topic = TOPICS_QUERY_RESULT[number];

/** Results from one collection, as Box rows. */
export type ResultGroup = { kind: EntryKind; title: string; rows: EntryRow[] };

/**
 * Everything in the guide that matches, grouped by collection in the site's order; collections
 * with no match are left out. Entries named for the search come first in each. Nothing typed
 * gives nothing: the page shows topics to start from instead.
 */
export function searchGuide(guide: Guide, query: string): ResultGroup[] {
  const words = searchWords(query);
  if (words.length === 0) return [];

  function find<T extends { _id: string; name: string | null; slug: string | null }>(
    kind: EntryKind,
    entries: T[],
    textOf: (entry: T) => Parameters<typeof matches>[0],
    describe: (entry: T) => EntryText,
  ): ResultGroup {
    const found = nameMatchesFirst(
      entries.filter((entry) => matches(textOf(entry), words)),
      words,
    );
    const { label, href } = collections[kind];
    return {
      kind,
      title: label,
      rows: found.map((entry, index) => {
        const { date, kindShort, meta } = describe(entry);
        return {
          id: entry._id,
          href: `${href}/${entry.slug}`,
          name: entry.name,
          meta,
          dateTop: date?.top ?? kindShort,
          dateMain: date?.main ?? position(index),
        };
      }),
    };
  }

  return [
    find("event", guide.events, eventText, eventEntry),
    find("group", guide.groups, groupText, groupEntry),
    find("place", guide.places, placeText, placeEntry),
    find("company", guide.companies, companyText, companyEntry),
    // A resource's first topic says what it's about, as on its list row.
    find("resource", guide.resources, resourceText, (resource) => {
      const text = resourceEntry(resource);
      return { ...text, meta: joinMeta(text.meta, resource.topics?.[0]) };
    }),
  ].filter(({ rows }) => rows.length > 0);
}

/** The topics in use, the most used first, then A–Z: what the page offers before anything is typed. */
export function guideTopics(guide: Guide, topics: Topic[]): Topic[] {
  const counts = new Map<string | null, number>();
  for (const entry of Object.values(guide).flat()) {
    for (const slug of entry.topicSlugs ?? []) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  const uses = (topic: Topic) => counts.get(topic.slug) ?? 0;
  return topics
    .filter((topic) => uses(topic) > 0)
    .sort((a, b) => uses(b) - uses(a) || (a.name ?? "").localeCompare(b.name ?? "", "en"));
}

/** The line under the search field, which screen readers hear when it changes. */
export function resultsLine(found: number, query: string, total: number): string {
  const typed = query.trim();
  if (!typed) return `${total} entries, all five collections.`;
  return `${found} ${found === 1 ? "entry matches" : "entries match"} “${typed}”.`;
}
