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
import { entryKinds, type EntryKind } from "../../lib/submission.ts";
import type { TOPICS_QUERY_RESULT } from "../../sanity/sanity.types";

export type Topic = TOPICS_QUERY_RESULT[number];

/** One entry in a topic, as a List row: the kind is the label, since the list mixes collections. */
export type TopicRow = { id: string; href: string; name: string | null; kindName: string; listMeta: string };

export type TopicGroup = { id: keyof Guide; title: string; rows: TopicRow[] };

const START_HERE_MAX = 3;
const RELATED_MAX = 6;

type Tagged = { topicSlugs: Array<string | null> | null };
type Listed = Tagged & { _id: string; name: string | null; slug: string | null; featured: boolean | null };

const has = (entry: Tagged, slug: string) => entry.topicSlugs?.includes(slug) ?? false;

/**
 * Everything in the guide with this topic. It filters the lists the collections show, so a count
 * here always agrees with its collection: ended events are already out, and a group's next meetup
 * is the one its own page shows.
 */
export function topicEntries(guide: Guide, slug: string) {
  function collect<T extends Listed>(id: keyof Guide, kind: EntryKind, entries: T[], textOf: (entry: T) => EntryText) {
    const { label, href } = collections[kind];
    return {
      id,
      kind,
      title: label,
      found: entries
        .filter((entry) => has(entry, slug))
        .map((entry) => ({
          id: entry._id,
          href: `${href}/${entry.slug}`,
          name: entry.name,
          featured: entry.featured === true,
          ...textOf(entry),
        })),
    };
  }

  const collected = [
    collect("events", "event", guide.events, eventEntry),
    collect("groups", "group", guide.groups, groupEntry),
    collect("places", "place", guide.places, placeEntry),
    collect("companies", "company", guide.companies, companyEntry),
    collect("resources", "resource", guide.resources, resourceEntry),
  ];

  // The events list is soonest first, so the first one is next.
  const soonest = collected[0].found[0];
  const nextUp: EntryRow | null = soonest
    ? {
        id: soonest.id,
        href: soonest.href,
        name: soonest.name,
        meta: soonest.meta,
        dateTop: soonest.date?.top ?? "—",
        dateMain: soonest.date?.main ?? "—",
      }
    : null;

  // Featured entries, one from each collection before a second from any, so three featured events
  // can't crowd out the rest. Next up already shows the soonest event.
  const startHere: EntryRow[] = collected
    .flatMap(({ kind, found }) =>
      found
        .filter(({ featured, id }) => featured && id !== soonest?.id)
        .map((entry, turn) => ({ entry, kind, turn })),
    )
    .sort((a, b) => a.turn - b.turn)
    .slice(0, START_HERE_MAX)
    .map(({ entry, kind }, index) => ({
      id: entry.id,
      href: entry.href,
      name: entry.name,
      meta: entry.meta,
      dateTop: entryKinds.find(({ value }) => value === kind)?.label ?? "",
      dateMain: position(index),
    }));

  const groups: TopicGroup[] = collected.map(({ id, title, found }) => ({
    id,
    title,
    rows: found.map(({ id, href, name, kindName, listMeta }) => ({ id, href, name, kindName, listMeta })),
  }));

  return { groups, total: groups.reduce((sum, { rows }) => sum + rows.length, 0), nextUp, startHere };
}

/** The groups open on arrival: Events and Groups (Figma), or the first one with entries. */
export function startsOpen(groups: TopicGroup[]): TopicGroup["id"][] {
  const filled = groups.filter(({ rows }) => rows.length > 0).map(({ id }) => id);
  const usual = filled.filter((id) => id === "events" || id === "groups");
  return usual.length > 0 ? usual : filled.slice(0, 1);
}

/** Topics that share entries with this one: the most shared first, then A–Z. */
export function relatedTopics(guide: Guide, topics: Topic[], slug: string): Topic[] {
  const entries: Tagged[] = Object.values(guide).flat();
  const here = entries.filter((entry) => has(entry, slug));
  return topics
    .filter((topic) => topic.slug !== slug)
    .map((topic) => ({ topic, shared: here.filter((entry) => has(entry, topic.slug ?? "")).length }))
    .filter(({ shared }) => shared > 0)
    .sort((a, b) => b.shared - a.shared || (a.topic.name ?? "").localeCompare(b.topic.name ?? "", "en"))
    .slice(0, RELATED_MAX)
    .map(({ topic }) => topic);
}

const numberWords = ["", "one", "two", "three", "four"];

/** The line under the topic's name: "14 entries across all five collections." */
export function entriesLine(groups: TopicGroup[]): string {
  const filled = groups.filter(({ rows }) => rows.length > 0);
  const total = filled.reduce((sum, { rows }) => sum + rows.length, 0);
  if (total === 0) return "No entries yet.";
  const count = `${total} ${total === 1 ? "entry" : "entries"}`;
  if (filled.length === 1) return `${count}.`;
  return `${count} across ${filled.length === groups.length ? "all five" : numberWords[filled.length]} collections.`;
}
