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

/** Joins the parts that exist with " · ", the separator used across the design. */
export function joinMeta(...parts: Array<string | null | undefined>): string {
  return parts.filter(Boolean).join(" · ");
}
