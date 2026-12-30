import type { CompanyListItem } from "../sanity/company";
import {
  areaLabel,
  companyKindLabel,
  companyKindShort,
  costLabel,
  dateSpan,
  dayOfMonth,
  frequencyLabel,
  groupKindLabel,
  groupKindShort,
  joinMeta,
  kindLabel,
  locationLine,
  meetupDate,
  meetupShortDate,
  monthShort,
  placeCostLabel,
  placeKindLabel,
  placeKindShort,
  resourceKindLabel,
  resourceKindShort,
  resourcePricingLabel,
} from "../sanity/format.ts";
import type { GroupListItem } from "../sanity/group";
import type { PlaceListItem } from "../sanity/place";
import type { ResourceListItem } from "../sanity/resource";
import type { EVENTS_LIST_QUERY_RESULT } from "../sanity/sanity.types";

type EventListItem = EVENTS_LIST_QUERY_RESULT[number];

/** The five lists the collections load. Search and the topic pages read the whole guide. */
export type Guide = {
  events: EventListItem[];
  groups: GroupListItem[];
  places: PlaceListItem[];
  companies: CompanyListItem[];
  resources: ResourceListItem[];
};

/** An entry as a Box row, ready for the component. */
export type EntryRow = {
  id: string;
  href: string;
  name: string | null;
  meta: string;
  dateTop: string;
  dateMain: string;
};

/**
 * How one entry reads on a page that mixes collections, so search and the topic pages describe it
 * in the same words.
 */
export type EntryText = {
  /** The kind in full, for a List row's label: "Online community" */
  kindName: string;
  /** The kind in one word, to fit a Date box without a date: "Online" */
  kindShort: string;
  /** Date box, when the entry has a date: an event's start, a group's next meetup */
  date: { top: string; main: string } | null;
  /** Box row meta. Order: docs/component-inventory.md, "Box row meta order" */
  meta: string;
  /** List row meta under the kind: when, then where */
  listMeta: string;
};

export function eventEntry(event: EventListItem): EntryText {
  const where = event.venueName ?? areaLabel(event.area);
  const kind = kindLabel(event.kind);
  return {
    kindName: kind ?? "Event",
    kindShort: kind ?? "Event",
    date: event.startDate ? { top: monthShort(event.startDate), main: dayOfMonth(event.startDate) } : null,
    meta: joinMeta(kind, where, costLabel(event.cost)),
    listMeta: joinMeta(event.startDate && dateSpan(event.startDate, event.endDate), where),
  };
}

export function groupEntry(group: GroupListItem): EntryText {
  const where = group.usualPlaceName ?? areaLabel(group.area);
  const often = frequencyLabel(group.frequency);
  return {
    kindName: groupKindLabel(group.kind) ?? "Group",
    kindShort: groupKindShort(group.kind) ?? "Group",
    date: group.next ? meetupDate(group.next) : null,
    meta: joinMeta(often, where, costLabel(group.cost)),
    listMeta: joinMeta(often, group.next ? `next ${meetupShortDate(group.next)}` : where),
  };
}

export function placeEntry(place: PlaceListItem): EntryText {
  const meta = joinMeta(locationLine(place.neighborhood, place.area), placeCostLabel(place.cost));
  return {
    kindName: placeKindLabel(place.kind) ?? "Place",
    kindShort: placeKindShort(place.kind) ?? "Place",
    date: null,
    meta,
    listMeta: meta,
  };
}

export function companyEntry(company: CompanyListItem): EntryText {
  const meta = joinMeta(locationLine(company.neighborhood, company.area), company.stack?.[0]);
  return {
    kindName: companyKindLabel(company.kind) ?? "Company",
    kindShort: companyKindShort(company.kind) ?? "Company",
    date: null,
    meta,
    listMeta: meta,
  };
}

export function resourceEntry(resource: ResourceListItem): EntryText {
  const meta = joinMeta(resource.detail, resourcePricingLabel(resource.pricing));
  return {
    kindName: resourceKindLabel(resource.kind) ?? "Resource",
    kindShort: resourceKindShort(resource.kind) ?? "Resource",
    date: null,
    meta,
    listMeta: meta,
  };
}

/** "01": an entry's place in its list, for a Date box without a date. */
export const position = (index: number) => String(index + 1).padStart(2, "0");
