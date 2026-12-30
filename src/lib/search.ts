import {
  areaLabel,
  companyKindLabel,
  groupKindLabel,
  kindLabel,
  placeKindLabel,
  resourceKindLabel,
} from "../sanity/format.ts";

/**
 * What counts as a match, for the search in each collection's list and the site-wide one, so the
 * two never disagree (Roy, 2026-12-29). Every word typed has to appear somewhere in an entry:
 * "motion oakland" finds an Oakland group about motion. A word can be part of a longer one, so
 * "flow" finds Webflow.
 *
 * Each type lists the fields it searches below. Everything runs in the browser, on lists that are
 * already loaded.
 */
type Text = string | null | undefined;
type Texts = Array<string | null> | null;

type Common = { name: string | null; summary: string | null; kind: string | null; topics: Texts };

// The label people see and the stored value, so "San Francisco" and "sf" both work.
const areaText = (area: string | null): Text[] => [areaLabel(area), area];

export function eventText(event: Common & { area: string | null; venueName: string | null }): Text[] {
  return [
    event.name,
    event.summary,
    kindLabel(event.kind),
    event.venueName,
    ...areaText(event.area),
    ...(event.topics ?? []),
  ];
}

export function groupText(group: Common & { area: string | null; usualPlaceName: string | null }): Text[] {
  return [
    group.name,
    group.summary,
    groupKindLabel(group.kind),
    group.usualPlaceName,
    ...areaText(group.area),
    ...(group.topics ?? []),
  ];
}

export function placeText(
  place: Common & { area: string | null; neighborhood: string | null; address: string | null },
): Text[] {
  return [
    place.name,
    place.summary,
    placeKindLabel(place.kind),
    place.neighborhood,
    place.address,
    ...areaText(place.area),
    ...(place.topics ?? []),
  ];
}

export function companyText(
  company: Common & { area: string | null; neighborhood: string | null; whyListed: string | null; stack: Texts },
): Text[] {
  return [
    company.name,
    company.summary,
    company.whyListed,
    companyKindLabel(company.kind),
    company.neighborhood,
    ...areaText(company.area),
    ...(company.stack ?? []),
    ...(company.topics ?? []),
  ];
}

export function resourceText(
  resource: Common & { detail: string | null; author: string | null; worksWith: Texts },
): Text[] {
  return [
    resource.name,
    resource.summary,
    resource.detail,
    resource.author,
    resourceKindLabel(resource.kind),
    ...(resource.topics ?? []),
    ...(resource.worksWith ?? []),
  ];
}

/** Lower case, without accents, and with straight apostrophes: phones type curly ones. */
function plain(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[‘’]/g, "'")
    .toLowerCase();
}

/** The words of a search. None when nothing is typed, which matches everything. */
export function searchWords(query: string): string[] {
  return plain(query).split(/\s+/).filter(Boolean);
}

/**
 * "meetups" also looks for "meetup", and "communities" for "community": list headings are plural,
 * the kinds on entries aren't. Short words and "-ss" are left alone (CSS, iOS, wireless).
 */
function singular(word: string): string {
  if (word.length < 5 || word.endsWith("ss")) return word;
  if (word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  return word.endsWith("s") ? word.slice(0, -1) : word;
}

/** Whether every word appears in at least one of an entry's texts. */
export function matches(texts: Text[], words: string[]): boolean {
  if (words.length === 0) return true;
  const fields = texts.filter((text) => text != null).map(plain);
  return words.every((word) => fields.some((field) => field.includes(word) || field.includes(singular(word))));
}

/**
 * Entries with every word in their name first, the rest after, each in the order they came. For
 * site-wide results; the lists keep their own order (by date, by kind, A–Z).
 */
export function nameMatchesFirst<T extends { name: string | null }>(entries: T[], words: string[]): T[] {
  const named = (entry: T) => matches([entry.name], words);
  return [...entries.filter(named), ...entries.filter((entry) => !named(entry))];
}
