import { collections } from "../../lib/nav.ts";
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
import type { CompanyListItem } from "../../sanity/company";
import {
  areaLabel,
  companyKindShort,
  costLabel,
  dayOfMonth,
  frequencyLabel,
  groupKindShort,
  joinMeta,
  kindLabel,
  locationLine,
  meetupDate,
  monthShort,
  placeCostLabel,
  placeKindShort,
  resourceKindShort,
  resourcePricingLabel,
} from "../../sanity/format.ts";
import type { GroupListItem } from "../../sanity/group";
import type { PlaceListItem } from "../../sanity/place";
import type { ResourceListItem } from "../../sanity/resource";
import type { EVENTS_LIST_QUERY_RESULT } from "../../sanity/sanity.types";

/** The five lists the collections already load; site-wide search looks through them all. */
export type Guide = {
  events: EVENTS_LIST_QUERY_RESULT;
  groups: GroupListItem[];
  places: PlaceListItem[];
  companies: CompanyListItem[];
  resources: ResourceListItem[];
};

/** One result, as a Box row. Meta order: docs/component-inventory.md, "Box row meta order". */
export type ResultRow = {
  id: string;
  href: string;
  name: string | null;
  meta: string;
  dateTop: string;
  dateMain: string;
};

export type ResultGroup = { kind: EntryKind; title: string; rows: ResultRow[] };

const position = (index: number) => String(index + 1).padStart(2, "0");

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
    show: (entry: T, index: number) => Pick<ResultRow, "meta" | "dateTop" | "dateMain">,
  ): ResultGroup {
    const found = nameMatchesFirst(
      entries.filter((entry) => matches(textOf(entry), words)),
      words,
    );
    const { label, href } = collections[kind];
    return {
      kind,
      title: label,
      rows: found.map((entry, index) => ({
        id: entry._id,
        href: `${href}/${entry.slug}`,
        name: entry.name,
        ...show(entry, index),
      })),
    };
  }

  return [
    find("event", guide.events, eventText, (event) => ({
      dateTop: event.startDate ? monthShort(event.startDate) : "—",
      dateMain: event.startDate ? dayOfMonth(event.startDate) : "—",
      meta: joinMeta(kindLabel(event.kind), event.venueName ?? areaLabel(event.area), costLabel(event.cost)),
    })),
    find("group", guide.groups, groupText, (group, index) => {
      const date = meetupDate(group.next);
      return {
        dateTop: group.next ? date.top : (groupKindShort(group.kind) ?? "Group"),
        dateMain: group.next ? date.main : position(index),
        meta: joinMeta(
          frequencyLabel(group.frequency),
          group.usualPlaceName ?? areaLabel(group.area),
          costLabel(group.cost),
        ),
      };
    }),
    find("place", guide.places, placeText, (place, index) => ({
      dateTop: placeKindShort(place.kind) ?? "Place",
      dateMain: position(index),
      meta: joinMeta(locationLine(place.neighborhood, place.area), placeCostLabel(place.cost)),
    })),
    find("company", guide.companies, companyText, (company, index) => ({
      dateTop: companyKindShort(company.kind) ?? "Company",
      dateMain: position(index),
      meta: joinMeta(locationLine(company.neighborhood, company.area), company.stack?.[0]),
    })),
    find("resource", guide.resources, resourceText, (resource, index) => ({
      dateTop: resourceKindShort(resource.kind) ?? "Resource",
      dateMain: position(index),
      meta: joinMeta(resource.detail, resourcePricingLabel(resource.pricing), resource.topics?.[0]),
    })),
  ].filter(({ rows }) => rows.length > 0);
}

/** Every topic an entry carries, the most used first, then A–Z. */
export function guideTopics(guide: Guide): string[] {
  const counts = new Map<string, number>();
  for (const entry of Object.values(guide).flat()) {
    for (const topic of entry.topics ?? []) if (topic) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }
  return [...counts].sort(([a, x], [b, y]) => y - x || a.localeCompare(b, "en")).map(([topic]) => topic);
}

/** The line under the search field, which screen readers hear when it changes. */
export function resultsLine(found: number, query: string, total: number): string {
  const typed = query.trim();
  if (!typed) return `${total} entries, all five collections.`;
  return `${found} ${found === 1 ? "entry matches" : "entries match"} “${typed}”.`;
}
