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

/** Joins the parts that exist with " · ", the separator used across the design. */
export function joinMeta(...parts: Array<string | null | undefined>): string {
  return parts.filter(Boolean).join(" · ");
}
