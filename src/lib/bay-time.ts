import { SITE_TIME_ZONE } from "../sanity/format.ts";

// Calendar days and clock times in San Francisco, across daylight saving changes. Used for the
// groups' calendar feeds (next-meetup.ts) and for events whose time hasn't been announced.

/** "2027-05-27" to "2027-05-28" */
export function nextDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

/** The start of a calendar day in San Francisco, in UTC milliseconds. */
export function bayAreaMidnight(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return bayAreaToUtc(y, m, d, 0, 0, 0);
}

/** Wall-clock time in San Francisco to UTC milliseconds, across daylight saving changes. */
export function bayAreaToUtc(year: number, month: number, day: number, hour: number, minute: number, second: number) {
  const wall = Date.UTC(year, month - 1, day, hour, minute, second);
  // Two passes: the offset at the guessed instant can differ near a daylight saving change.
  let utc = wall - offsetAt(wall);
  utc = wall - offsetAt(utc);
  return utc;
}

const zoneParts = new Intl.DateTimeFormat("en-US", {
  timeZone: SITE_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "numeric",
  second: "numeric",
});

/** San Francisco's offset from UTC at an instant, in milliseconds (negative: behind UTC). */
function offsetAt(utcMs: number) {
  const parts = Object.fromEntries(
    zoneParts.formatToParts(new Date(utcMs)).map((part) => [part.type, Number(part.value)]),
  );
  const asIfUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asIfUtc - Math.floor(utcMs / 1000) * 1000;
}

const dayParts = new Intl.DateTimeFormat("en-US", {
  timeZone: SITE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "2027-05-25": the calendar day in San Francisco when it's this moment. */
export function bayDate(moment: string | Date): string {
  const parts = Object.fromEntries(
    dayParts.formatToParts(new Date(moment)).map((part) => [part.type, part.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

/**
 * The two times EVENT_NOT_OVER (src/sanity/queries.ts) needs: now, and when today began in San
 * Francisco. An event with no announced time is listed until its last day is over.
 */
export function upcomingParams(now: Date): { now: string; today: string } {
  return { now: now.toISOString(), today: new Date(bayAreaMidnight(bayDate(now))).toISOString() };
}
