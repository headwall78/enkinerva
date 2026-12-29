// Display helpers for Sanity values. Plain TypeScript with no imports, so `node --test` can
// run format.test.mts directly.

// Every date on the site is shown in Bay Area time, wherever the server or visitor is.
export const SITE_TIME_ZONE = "America/Los_Angeles";

const areaLabels: Record<string, string> = {
  sf: "San Francisco",
  "east-bay": "East Bay",
  peninsula: "Peninsula",
  "south-bay": "South Bay",
  "north-bay": "North Bay",
  online: "Online",
};

const costLabels: Record<string, string> = { free: "Free", paid: "Paid", mixed: "Free + paid" };

const kindLabels: Record<string, string> = {
  conference: "Conference",
  "design-week": "Design week",
  talk: "Talk",
  workshop: "Workshop",
  hackathon: "Hackathon",
  exhibition: "Exhibition",
};

const angleLabels: Record<string, string> = {
  design: "Design-leaning",
  build: "Build-leaning",
  both: "Both",
};

const formatLabels: Record<string, string> = {
  "in-person": "In person",
  online: "Online",
  hybrid: "Hybrid",
};

export function angleLabel(value: string | null | undefined): string | undefined {
  return value ? (angleLabels[value] ?? value) : undefined;
}

export function formatLabel(value: string | null | undefined): string | undefined {
  return value ? (formatLabels[value] ?? value) : undefined;
}

export function areaLabel(value: string | null | undefined): string | undefined {
  return value ? (areaLabels[value] ?? value) : undefined;
}

/**
 * A secondary line that adds nothing when it repeats the main one: the venue card's area is
 * left out when it matches the venue, as with an online event ("Online" and "Online").
 */
export function unlessSame(value: string | undefined, main: string | null | undefined) {
  return value && value !== main ? value : undefined;
}

// Group values (studio/schemaTypes/documents/group.ts). Kept here so format.ts stays import-free.
// [value, label, list heading, short label for a Date box (Figma "More like this")]
const groupKinds: Array<[value: string, label: string, heading: string, short: string]> = [
  ["meetup", "Meetup", "Meetups", "Meetup"],
  ["talk-series", "Talk series", "Talk series", "Talks"],
  ["workshop-series", "Workshop series", "Workshop series", "Workshops"],
  ["online-community", "Online community", "Communities", "Online"],
  ["conference", "Conference", "Conferences", "Conference"],
];

const frequencyLabels: Record<string, string> = {
  weekly: "Weekly",
  "every-other-week": "Every other week",
  monthly: "Monthly",
  quarterly: "Quarterly",
  yearly: "Yearly",
  irregular: "Irregular",
  "always-on": "Always on",
};

export function groupKindLabel(value: string | null | undefined): string | undefined {
  return value ? (groupKinds.find(([kind]) => kind === value)?.[1] ?? value) : undefined;
}

/** One word for the kind, to fit a Date box: "Talks", "Online". */
export function groupKindShort(value: string | null | undefined): string | undefined {
  return value ? (groupKinds.find(([kind]) => kind === value)?.[3] ?? value) : undefined;
}

export function frequencyLabel(value: string | null | undefined): string | undefined {
  return value ? (frequencyLabels[value] ?? value) : undefined;
}

export function costLabel(value: string | null | undefined): string | undefined {
  return value ? (costLabels[value] ?? value) : undefined;
}

export function kindLabel(value: string | null | undefined): string | undefined {
  return value ? (kindLabels[value] ?? value) : undefined;
}

function part(date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-US", { timeZone: SITE_TIME_ZONE, ...options }).format(date);
}

/** "Dec 12": Hero next up */
export function shortDate(iso: string): string {
  return part(new Date(iso), { month: "short", day: "numeric" });
}

/** "Dec": Date box top */
export function monthShort(iso: string): string {
  return part(new Date(iso), { month: "short" });
}

/** "12": Date box main, zero-padded like the Figma design ("03") */
export function dayOfMonth(iso: string): string {
  return part(new Date(iso), { day: "2-digit" });
}

/** "6:30 pm": Box row meta */
export function timeOfDay(iso: string): string {
  return part(new Date(iso), { hour: "numeric", minute: "2-digit" }).toLowerCase();
}

/** "2026-12": the Bay Area calendar month a moment falls in */
export function monthKey(date: Date): string {
  const year = part(date, { year: "numeric" });
  const month = part(date, { month: "2-digit" });
  return `${year}-${month}`;
}

/**
 * "Dec 12–14, 2026": Facts grid Date. Drops whatever the two ends share, so the range reads
 * like the Figma design: same month "Dec 12–14, 2026", across months "Nov 30 – Dec 2, 2026",
 * across years "Dec 30, 2026 – Jan 2, 2027". An end on the start day is a single date.
 */
export function dateRange(startIso: string, endIso?: string | null): string {
  const start = new Date(startIso);
  const full = part(start, { month: "short", day: "numeric", year: "numeric" });
  if (!endIso) return full;

  const end = new Date(endIso);
  const get = (date: Date, options: Intl.DateTimeFormatOptions) => part(date, options);
  const sameYear = get(start, { year: "numeric" }) === get(end, { year: "numeric" });
  const sameMonth = sameYear && get(start, { month: "short" }) === get(end, { month: "short" });
  const sameDay = sameMonth && get(start, { day: "numeric" }) === get(end, { day: "numeric" });

  if (sameDay) return full;
  if (sameMonth) {
    return `${get(start, { month: "short", day: "numeric" })}–${get(end, { day: "numeric" })}, ${get(end, { year: "numeric" })}`;
  }
  if (sameYear) {
    return `${get(start, { month: "short", day: "numeric" })} – ${get(end, { month: "short", day: "numeric", year: "numeric" })}`;
  }
  return `${full} – ${get(end, { month: "short", day: "numeric", year: "numeric" })}`;
}

/**
 * "Dec 1, 2026": a Sanity `date` field (Last checked). A date-only value has no time zone,
 * and `new Date("2026-12-01")` is UTC midnight, which is Nov 30 in San Francisco. Formatting
 * it in UTC keeps the calendar day the editor picked.
 */
export function calendarDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

/** "Dec 1": a Sanity `date` field without the year (top bar status). UTC, as calendarDate. */
export function calendarDay(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(
    new Date(value),
  );
}

/** "Dec 2026": a Sanity `date` field to the month (a resource's Tested). UTC, as calendarDate. */
export function calendarMonth(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric" }).format(
    new Date(value),
  );
}

/** "December 2026": desktop list column group heading */
export function monthTitle(iso: string): string {
  return part(new Date(iso), { month: "long", year: "numeric" });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** The Bay Area calendar day a moment falls on, as a day count, so days can be compared. */
function bayDay(date: Date): number {
  const [year, month, day] = [
    part(date, { year: "numeric" }),
    part(date, { month: "numeric" }),
    part(date, { day: "numeric" }),
  ].map(Number);
  return Date.UTC(year, month - 1, day) / DAY_MS;
}

export type ListGroup<T> = { key: string; title: string; items: T[] };

type Dated = { startDate: string | null };

/**
 * Desktop list column: one group per month, in date order ("December 2026", "January 2027").
 * Expects events sorted by startDate.
 */
export function groupByMonth<T extends Dated>(events: T[]): ListGroup<T>[] {
  const groups: ListGroup<T>[] = [];
  for (const event of events) {
    if (!event.startDate) continue;
    const key = monthKey(new Date(event.startDate));
    const last = groups.at(-1);
    if (last?.key === key) last.items.push(event);
    else groups.push({ key, title: monthTitle(event.startDate), items: [event] });
  }
  return groups;
}

/** "Dec 7–13" or "Dec 28 – Jan 3": the Monday-to-Sunday Bay Area week a moment falls in. */
export function weekRange(now: Date): string {
  const today = bayDay(now);
  const monday = today - mondayIndex(today);
  const fmt = (day: number, options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(day * DAY_MS));
  const start = fmt(monday, { month: "short", day: "numeric" });
  const sameMonth = fmt(monday, { month: "short" }) === fmt(monday + 6, { month: "short" });
  return sameMonth
    ? `${start}–${fmt(monday + 6, { day: "numeric" })}`
    : `${start} – ${fmt(monday + 6, { month: "short", day: "numeric" })}`;
}

/**
 * How many events start within the next `days` Bay Area days, today and the last day included.
 * Expects events that haven't ended, so one that started earlier and is still on counts too.
 */
export function countStartingWithin(events: Dated[], now: Date, days: number): number {
  const lastDay = bayDay(now) + days;
  return events.filter(
    ({ startDate }) => startDate !== null && bayDay(new Date(startDate)) <= lastDay,
  ).length;
}

/** Days since Monday (Monday 0 … Sunday 6). 1970-01-01, day 0, was a Thursday. */
function mondayIndex(day: number): number {
  return (((day + 3) % 7) + 7) % 7;
}

/**
 * Mobile list: This week / This month / Later (docs/data-model.md, "How lists are grouped").
 * Weeks run Monday to Sunday in Bay Area time, so "This week" on a Tuesday is Mon–Sun around it.
 * An event that started earlier but is still on counts as this week. Empty groups are dropped.
 */
export function groupByWhen<T extends Dated>(events: T[], now: Date): ListGroup<T>[] {
  const today = bayDay(now);
  const weekEnd = today + (6 - mondayIndex(today));
  const thisMonth = monthKey(now);

  const groups: ListGroup<T>[] = [
    { key: "this-week", title: "This week", items: [] },
    { key: "this-month", title: "This month", items: [] },
    { key: "later", title: "Later", items: [] },
  ];
  for (const event of events) {
    if (!event.startDate) continue;
    const start = new Date(event.startDate);
    if (bayDay(start) <= weekEnd) groups[0].items.push(event);
    else if (monthKey(start) === thisMonth) groups[1].items.push(event);
    else groups[2].items.push(event);
  }
  return groups.filter((group) => group.items.length > 0);
}

/**
 * Joins the parts that exist with " · ", the separator used across the design. A repeated part
 * is shown once: an online event's venue and area are both "Online".
 */
export function joinMeta(...parts: Array<string | null | undefined>): string {
  return [...new Set(parts.filter(Boolean))].join(" · ");
}

type Kinded = { name: string | null; kind: string | null; next: { start: string; allDay: boolean } | null };

/** When a next meetup starts, for sorting: all-day dates count from the start of their day. */
function meetupTime(next: Kinded["next"]): number {
  if (!next) return Number.POSITIVE_INFINITY;
  // An all-day date starts at midnight in San Francisco (08:00 UTC in winter; an hour off in
  // summer, which never changes the order of two different days).
  return next.allDay ? Date.parse(`${next.start}T08:00:00Z`) : Date.parse(next.start);
}

/**
 * Groups in the list column, by kind (docs/data-model.md, "How lists are grouped"), in the
 * schema's order, with the soonest next meetup first in each kind and undated groups last, A–Z.
 * Kinds with no groups are left out.
 */
export function groupByKind<T extends Kinded>(groups: T[]): ListGroup<T>[] {
  return groupKinds
    .map(([kind, , heading]) => ({
      key: kind,
      title: heading,
      items: groups
        .filter((group) => group.kind === kind)
        .sort(
          (a, b) =>
            meetupTime(a.next) - meetupTime(b.next) || (a.name ?? "").localeCompare(b.name ?? ""),
        ),
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * The Date box for a group's next meetup: "Dec" / "23". A timed meetup is shown in Bay Area time;
 * an all-day one ("2027-01-08") is a calendar date, read as is so it can't slip a day.
 * No meetup: "—" / "—", as for an event without a date.
 */
export function meetupDate(
  next: { start: string; allDay: boolean } | null | undefined,
  top: "month" | "weekday" = "month",
) {
  if (!next) return { top: "—", main: "—" };
  const topOptions: Intl.DateTimeFormatOptions = top === "month" ? { month: "short" } : { weekday: "short" };
  if (!next.allDay) return { top: part(new Date(next.start), topOptions), main: dayOfMonth(next.start) };
  const utc = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "UTC", ...options }).format(new Date(next.start));
  return { top: utc(topOptions), main: utc({ day: "2-digit" }) };
}

/** The Bay Area day number of a next meetup; an all-day date is its own calendar day. */
function meetupDay(next: { start: string; allDay: boolean }): number {
  return next.allDay ? Date.parse(next.start) / DAY_MS : bayDay(new Date(next.start));
}

/**
 * Groups whose next meetup falls in this Monday-to-Sunday Bay Area week, soonest first: the
 * "Groups meeting" section of This week (Design > "This week / Desktop", 10338:8136).
 * Meetups already over are never here: the feed reader only returns ones that haven't ended.
 */
export function meetingThisWeek<T extends { next: { start: string; allDay: boolean } | null }>(
  groups: T[],
  now: Date,
): T[] {
  const today = bayDay(now);
  const weekEnd = today + (6 - mondayIndex(today));
  return groups
    .filter((group) => group.next && meetupDay(group.next) <= weekEnd)
    .sort((a, b) => meetupTime(a.next as Kinded["next"]) - meetupTime(b.next as Kinded["next"]));
}

// Place values (studio/schemaTypes/documents/place.ts).
// [value, label, short label for a Date box (Figma "Places / Detail / Desktop": "VENUE 01")]
const placeKinds: Array<[value: string, label: string, short: string]> = [
  ["coworking", "Coworking", "Cowork"],
  ["maker-space", "Maker space", "Maker"],
  ["cafe", "Café", "Café"],
  ["event-venue", "Event venue", "Venue"],
  ["library", "Library", "Library"],
];

const placeCostLabels: Record<string, string> = {
  free: "Free",
  "day-pass": "Day pass",
  membership: "Membership",
  "buy-something": "Buy something",
};

export function placeKindLabel(value: string | null | undefined): string | undefined {
  return value ? (placeKinds.find(([kind]) => kind === value)?.[1] ?? value) : undefined;
}

/** One word for the kind, to fit a Date box: "Venue", "Cowork". */
export function placeKindShort(value: string | null | undefined): string | undefined {
  return value ? (placeKinds.find(([kind]) => kind === value)?.[2] ?? value) : undefined;
}

/** Place kinds in the schema's order, for the mobile kind chips. */
export const placeKindValues = placeKinds.map(([value]) => value);

/** A place's cost ("Day pass"). Not costLabel: places have their own list. */
export function placeCostLabel(value: string | null | undefined): string | undefined {
  return value ? (placeCostLabels[value] ?? value) : undefined;
}

type Featured = { _id: string; name: string | null; featured: boolean | null };
type Placed = Featured & { area: string | null };

/** Sorts featured entries first, then A–Z. */
function featuredThenName(a: Featured, b: Featured): number {
  return Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || (a.name ?? "").localeCompare(b.name ?? "");
}

/** "01", "02"... for entries in the order given, by _id: the Date box number in undated lists. */
function runningNumbers(ordered: Array<{ _id: string }>): Map<string, string> {
  return new Map(ordered.map((item, index) => [item._id, String(index + 1).padStart(2, "0")]));
}

/**
 * Places in the list column, by area (docs/data-model.md, "How lists are grouped"), in the
 * schema's order (San Francisco, East Bay, Peninsula...). Featured places first in each area,
 * then A–Z. Places with no area come last under "Elsewhere"; empty areas are left out.
 */
export function groupByArea<T extends Placed>(places: T[]): ListGroup<T>[] {
  const known = Object.keys(areaLabels);
  return [
    ...known.map((area) => ({
      key: area,
      title: areaLabels[area],
      items: places.filter((place) => place.area === area).sort(featuredThenName),
    })),
    {
      key: "elsewhere",
      title: "Elsewhere",
      items: places.filter((place) => !place.area || !known.includes(place.area)).sort(featuredThenName),
    },
  ].filter((group) => group.items.length > 0);
}

/**
 * The running number in each place's Date box ("01"), counted down the whole list in the order
 * groupByArea shows it. Numbered from every place, not just the ones a search leaves, so a
 * place keeps its number while you search.
 */
export function placeNumbers<T extends Placed>(places: T[]): Map<string, string> {
  return runningNumbers(groupByArea(places).flatMap((group) => group.items));
}

/**
 * "Get directions": Google Maps directions to the place, which opens the maps app on phones.
 * The pin's coordinates when there are some (exact), otherwise the name and address.
 * Null when there's neither.
 */
export function directionsUrl(place: {
  name: string | null;
  address: string | null;
  location: { lat?: number; lng?: number } | null;
}): string | null {
  const { lat, lng } = place.location ?? {};
  const destination =
    typeof lat === "number" && typeof lng === "number"
      ? `${lat},${lng}`
      : place.address
        ? [place.name, place.address].filter(Boolean).join(", ")
        : null;
  return destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : null;
}

/** Yes / No for a switch; nothing when it was never set. */
export function yesNo(value: boolean | null | undefined): string | undefined {
  return value === true ? "Yes" : value === false ? "No" : undefined;
}

/**
 * Where something is, in one line: "SoMa, San Francisco" (Figma "Companies / Detail / Desktop"
 * list rows). Either part alone when the other is missing.
 */
export function locationLine(
  neighborhood: string | null | undefined,
  area: string | null | undefined,
): string | undefined {
  return [neighborhood, areaLabel(area)].filter(Boolean).join(", ") || undefined;
}

// Company values (studio/schemaTypes/documents/company.ts).
// [value, label, short label for a Date box (Figma "Companies / Detail / Desktop": "STUDIO 03")]
const companyKinds: Array<[value: string, label: string, short: string]> = [
  ["product", "Product company", "Product"],
  ["agency", "Agency or studio", "Studio"],
  ["in-house", "In-house team", "In-house"],
  ["startup", "Startup", "Startup"],
  // Soft hyphen (\u00AD): a break point that only shows when used. "Nonprofit" overflows the
  // list's 3rem box, so it breaks there and stays one word in the wider Date box.
  ["nonprofit", "Nonprofit", "Non\u00ADprofit"],
];

export function companyKindLabel(value: string | null | undefined): string | undefined {
  return value ? (companyKinds.find(([kind]) => kind === value)?.[1] ?? value) : undefined;
}

/** One word for the kind, to fit a Date box: "Studio", "In-house". */
export function companyKindShort(value: string | null | undefined): string | undefined {
  return value ? (companyKinds.find(([kind]) => kind === value)?.[2] ?? value) : undefined;
}

/** Company kinds in the schema's order, for the mobile kind chips. */
export const companyKindValues = companyKinds.map(([value]) => value);

type Named = { _id: string; name: string | null };

/**
 * The running number in each company's Date box ("01"): the list is flat and A–Z
 * (docs/data-model.md), ignoring case. Numbered from every company, not just the ones a search
 * leaves, so a company keeps its number while you search.
 */
export function companyNumbers<T extends Named>(companies: T[]): Map<string, string> {
  const ordered = [...companies].sort((a, b) =>
    (a.name ?? "").localeCompare(b.name ?? "", "en", { sensitivity: "base" }),
  );
  return runningNumbers(ordered);
}

type Searchable = {
  name: string | null;
  summary: string | null;
  whyListed: string | null;
  neighborhood: string | null;
  stack: Array<string | null> | null;
};

/**
 * Whether a company matches the list search: name, summary, why it's listed, neighborhood or any
 * site stack tool ("webflow" finds every Webflow company). `needle` is already lower case.
 */
export function companyMatches(company: Searchable, needle: string): boolean {
  if (!needle) return true;
  return [company.name, company.summary, company.whyListed, company.neighborhood, ...(company.stack ?? [])].some(
    (text) => text?.toLowerCase().includes(needle),
  );
}

// The five public signals, sizes and work styles (studio/schemaTypes/documents/company.ts).
const companySignals: Record<string, string> = {
  hires: "Hires for these roles",
  publishes: "Publishes talks or writing",
  "open-source": "Open-source design work",
  "notable-site": "Notable site",
  "hosts-events": "Hosts or sponsors events",
};

const companySizes: Record<string, string> = {
  "1-10": "1–10",
  "11-50": "11–50",
  "51-200": "51–200",
  "201-1000": "201–1000",
  "1000-plus": "1000+",
};

const companyWorkStyles: Record<string, string> = {
  "on-site": "On site",
  hybrid: "Hybrid",
  "remote-friendly": "Remote friendly",
};

export function companySignalLabel(value: string | null | undefined): string | undefined {
  return value ? (companySignals[value] ?? value) : undefined;
}

export function companySizeLabel(value: string | null | undefined): string | undefined {
  return value ? (companySizes[value] ?? value) : undefined;
}

export function companyWorkStyleLabel(value: string | null | undefined): string | undefined {
  return value ? (companyWorkStyles[value] ?? value) : undefined;
}

/** How many of the five signals a company shows: "3 of 5" (Figma Facts and Signals header). */
export function companySignalsCount(signals: string[] | null | undefined): string | undefined {
  return signals && signals.length > 0
    ? `${signals.length} of ${Object.keys(companySignals).length}`
    : undefined;
}

/**
 * Where an event's organizer links to: Event.organizer points at a Group or a Company (one field,
 * two types), so the page and the card's collection name depend on which. Null without a slug.
 */
export function organizerLink(
  organizer: { _type: string; slug: string | null } | null | undefined,
): { href: string; collection: string } | null {
  if (!organizer?.slug) return null;
  return organizer._type === "company"
    ? { href: `/companies/${organizer.slug}`, collection: "Company" }
    : { href: `/groups/${organizer.slug}`, collection: "Group" };
}

// Resource values (studio/schemaTypes/documents/resource.ts).
// [value, label, short label for a Date box (Figma "Resources / Detail / Desktop": "ARTICLE 01")]
const resourceKinds: Array<[value: string, label: string, short: string]> = [
  ["tool", "Tool", "Tool"],
  ["library", "Library or framework", "Library"],
  ["article", "Article or guide", "Article"],
  ["course", "Course", "Course"],
  // Soft hyphen, as in "Nonprofit".
  ["newsletter", "Newsletter", "News\u00ADletter"],
  // One kind for both, so not "Podcast": that would be wrong on a video.
  ["podcast-video", "Podcast or video", "Media"],
  ["book", "Book", "Book"],
];

// Seven kinds under six headings, in the order of Figma's list column (Roy, 2026-12-23): the
// kind says exactly what an entry is, the heading is where people look for it.
const resourceHeadings: Array<{ key: string; title: string; kinds: string[] }> = [
  { key: "articles", title: "Articles and guides", kinds: ["article"] },
  { key: "tools", title: "Tools and libraries", kinds: ["tool", "library"] },
  { key: "courses", title: "Courses", kinds: ["course"] },
  { key: "newsletters", title: "Newsletters", kinds: ["newsletter"] },
  { key: "podcasts", title: "Podcasts and videos", kinds: ["podcast-video"] },
  { key: "books", title: "Books", kinds: ["book"] },
];

const resourcePricing: Record<string, string> = {
  free: "Free",
  "free-tier": "Free tier",
  paid: "Paid",
  "open-source": "Open source",
};

export function resourceKindLabel(value: string | null | undefined): string | undefined {
  return value ? (resourceKinds.find(([kind]) => kind === value)?.[1] ?? value) : undefined;
}

/** One word for the kind, to fit a Date box: "Article", "Media". */
export function resourceKindShort(value: string | null | undefined): string | undefined {
  return value ? (resourceKinds.find(([kind]) => kind === value)?.[2] ?? value) : undefined;
}

export function resourcePricingLabel(value: string | null | undefined): string | undefined {
  return value ? (resourcePricing[value] ?? value) : undefined;
}

/** The key of the heading a kind sits under, for the mobile chips. */
export function resourceHeadingFor(kind: string | null | undefined): string | undefined {
  return kind ? resourceHeadings.find((heading) => heading.kinds.includes(kind))?.key : undefined;
}

type Resourced = Featured & { kind: string | null };

/**
 * Resources in the list, under the six headings: featured first, then A–Z. Headings with no
 * resources are left out.
 */
export function groupResources<T extends Resourced>(resources: T[]): ListGroup<T>[] {
  return resourceHeadings
    .map(({ key, title, kinds }) => ({
      key,
      title,
      items: resources.filter(({ kind }) => kind && kinds.includes(kind)).sort(featuredThenName),
    }))
    .filter((group) => group.items.length > 0);
}

/** The running number in each resource's Date box, down the whole list, as placeNumbers. */
export function resourceNumbers<T extends Resourced>(resources: T[]): Map<string, string> {
  return runningNumbers(groupResources(resources).flatMap((group) => group.items));
}

type SearchableResource = {
  name: string | null;
  summary: string | null;
  detail: string | null;
  author: string | null;
  kind: string | null;
  topics: Array<string | null> | null;
  worksWith: Array<string | null> | null;
};

/**
 * Whether a resource matches the list search: name, summary, detail, author, kind ("newsletter"),
 * any topic or anything it works with. `needle` is already lower case.
 */
export function resourceMatches(resource: SearchableResource, needle: string): boolean {
  if (!needle) return true;
  return [
    resource.name,
    resource.summary,
    resource.detail,
    resource.author,
    resourceKindLabel(resource.kind),
    ...(resource.topics ?? []),
    ...(resource.worksWith ?? []),
  ].some((text) => text?.toLowerCase().includes(needle));
}
