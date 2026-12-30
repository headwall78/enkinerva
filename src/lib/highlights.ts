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
} from "./guide.ts";
import { collections } from "./nav.ts";
import { entryKinds, type EntryKind } from "./submission.ts";

/** Any entry in the shape the category pages and the home page need. */
export type GuideEntry = {
  id: string;
  href: string;
  name: string | null;
  summary: string | null;
  kind: string | null;
  featured: boolean | null;
  topicSlugs: Array<string | null> | null;
  text: EntryText;
};

type Listed = Omit<GuideEntry, "id" | "href" | "text"> & { _id: string; slug: string | null };

/** The whole guide by type of entry, each list in its collection's own order (events soonest first). */
export function guideEntries(guide: Guide): Record<EntryKind, GuideEntry[]> {
  const common = <T extends Listed>(type: EntryKind, entries: T[], textOf: (entry: T) => EntryText): GuideEntry[] =>
    entries.map((entry) => ({
      id: entry._id,
      href: `${collections[type].href}/${entry.slug}`,
      name: entry.name,
      summary: entry.summary,
      kind: entry.kind,
      featured: entry.featured,
      topicSlugs: entry.topicSlugs,
      text: textOf(entry),
    }));

  return {
    event: common("event", guide.events, eventEntry),
    group: common("group", guide.groups, groupEntry),
    place: common("place", guide.places, placeEntry),
    company: common("company", guide.companies, companyEntry),
    resource: common("resource", guide.resources, resourceEntry),
  };
}

/**
 * The same entries, the ones worth showing first: Featured in Sanity, then one of each kind before
 * a second of any, so three picks aren't three of the same thing.
 */
export function highlights<T extends Pick<GuideEntry, "kind" | "featured">>(entries: T[]): T[] {
  const seen = new Map<string | null, number>();
  const byFeatured = [...entries].sort((a, b) => Number(b.featured === true) - Number(a.featured === true));
  return byFeatured
    .map((entry) => {
      const turn = seen.get(entry.kind) ?? 0;
      seen.set(entry.kind, turn + 1);
      return { entry, turn: entry.featured ? -1 : turn };
    })
    .sort((a, b) => a.turn - b.turn)
    .map(({ entry }) => entry);
}

/**
 * One entry from each of the other collections, for the end of a category's page. Pages start with
 * the collection after their own and go one entry further down for each step, so every page opens
 * with something different and none repeats another's picks (until a collection runs out).
 */
export function alsoInTheGuide(entries: Record<EntryKind, GuideEntry[]>, current: EntryKind): EntryRow[] {
  const from = entryKinds.findIndex(({ value }) => value === current);
  return entryKinds
    .slice(1)
    .flatMap((_, step) => {
      const { value, label } = entryKinds[(from + step + 1) % entryKinds.length];
      // Events stay soonest first; the rest lead with their highlights.
      const list = value === "event" ? entries.event : highlights(entries[value]);
      return list.length > 0 ? [{ label, entry: list[step % list.length] }] : [];
    })
    .map(({ label, entry }, index) => ({
      id: entry.id,
      href: entry.href,
      name: entry.name,
      meta: entry.text.listMeta,
      dateTop: label,
      dateMain: position(index),
    }));
}
