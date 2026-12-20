import ICAL from "ical.js";
import { SITE_TIME_ZONE } from "../sanity/format.ts";

/**
 * The next meetup in a group's public calendar (.ics) feed.
 *
 * Group calendars are mostly repeating events ("second Thursday of the month") with skipped
 * dates (EXDATE), single dates moved or retitled (RECURRENCE-ID) and cancellations. ical.js
 * expands those rules, exceptions included (decision 0008). This file only picks the earliest
 * occurrence that hasn't ended yet. Pure: no fetching, so it can be tested with sample feeds.
 *
 * - Timed occurrences come back as UTC ISO strings, like Sanity datetimes, so the site's
 *   formatters show them in Bay Area time.
 * - All-day occurrences come back as calendar dates ("2027-01-08"), and count as upcoming
 *   until their last day is over in San Francisco.
 * - Times with no time zone ("floating"), or a time zone the feed doesn't define, are read as
 *   Bay Area time: every group listed here meets in the Bay Area or online from it.
 */
export type Meetup = {
  start: string;
  end?: string;
  allDay: boolean;
  title: string;
  location?: string;
};

/** How far ahead to look. A group with nothing in the next year has no "next meetup". */
const HORIZON_DAYS = 400;
/** Stops a pathological rule (every minute since 1970) from looping for long. */
const MAX_OCCURRENCES = 5000;

export function nextMeetup(ics: string, now: Date): Meetup | null {
  let calendar: ICAL.Component;
  try {
    const parsed: unknown = ICAL.parse(ics);
    // An empty or non-calendar text parses to something other than a VCALENDAR, without throwing.
    if (!Array.isArray(parsed) || parsed[0] !== "vcalendar") return null;
    calendar = new ICAL.Component(parsed);
  } catch {
    return null;
  }

  for (const zone of calendar.getAllSubcomponents("vtimezone")) {
    ICAL.TimezoneService.register(zone);
  }

  // A repeating event and its exceptions share a UID; exceptions carry RECURRENCE-ID.
  const masters = new Map<string, ICAL.Event>();
  const exceptions: ICAL.Event[] = [];
  for (const component of calendar.getAllSubcomponents("vevent")) {
    const item = new ICAL.Event(component);
    if (item.isRecurrenceException()) exceptions.push(item);
    else masters.set(item.uid, item);
  }
  for (const exception of exceptions) {
    const master = masters.get(exception.uid);
    if (master) master.relateException(exception);
    else masters.set(`${exception.uid}#${exception.recurrenceId}`, exception); // stray one-off
  }

  const horizon = now.getTime() + HORIZON_DAYS * 24 * 60 * 60 * 1000;
  // A holder object rather than a `let`, so TypeScript follows updates made inside consider().
  const found: { best: { at: number; meetup: Meetup } | null } = { best: null };

  const consider = (item: ICAL.Event, start: ICAL.Time, end: ICAL.Time | null) => {
    if (isCancelled(item)) return;
    const occurrence = toMeetup(item, start, end);
    if (!occurrence || occurrence.endsAt <= now.getTime()) return;
    if (!found.best || occurrence.startsAt < found.best.at) {
      found.best = { at: occurrence.startsAt, meetup: occurrence.meetup };
    }
  };

  for (const item of masters.values()) {
    if (isCancelled(item) || !item.startDate) continue;
    if (!item.isRecurring()) {
      consider(item, item.startDate, item.endDate ?? null);
      continue;
    }
    const occurrences = item.iterator();
    for (let i = 0, next = occurrences.next(); next && i < MAX_OCCURRENCES; i++, next = occurrences.next()) {
      const details = item.getOccurrenceDetails(next);
      const startsAt = instant(details.startDate);
      if (startsAt > horizon) break;
      if (found.best && startsAt > found.best.at) break;
      consider(details.item, details.startDate, details.endDate);
    }
  }

  return found.best?.meetup ?? null;
}

function isCancelled(item: ICAL.Event) {
  return String(item.component.getFirstPropertyValue("status") ?? "").toUpperCase() === "CANCELLED";
}

function toMeetup(item: ICAL.Event, start: ICAL.Time, end: ICAL.Time | null) {
  const title = (item.summary ?? "").trim();
  const location = item.location?.trim() || undefined;

  if (start.isDate) {
    // All-day: DTEND is the day after the last day (exclusive), or absent for one day.
    const startDay = calendarDay(start);
    const endDay = end ? calendarDay(end) : nextDay(startDay);
    return {
      startsAt: bayAreaMidnight(startDay),
      endsAt: bayAreaMidnight(endDay),
      meetup: { start: startDay, end: endDay, allDay: true, title, location },
    };
  }

  const startsAt = instant(start);
  const endsAt = end ? instant(end) : startsAt;
  return {
    startsAt,
    endsAt,
    meetup: {
      start: new Date(startsAt).toISOString(),
      end: end ? new Date(endsAt).toISOString() : undefined,
      allDay: false,
      title,
      location,
    },
  };
}

/** UTC milliseconds for a time, reading floating or undefined zones as Bay Area time. */
function instant(time: ICAL.Time): number {
  const tzid = time.zone?.tzid;
  const known = tzid === "UTC" || tzid === "Z" || (tzid && tzid !== "floating" && ICAL.TimezoneService.has(tzid));
  if (known) return time.toJSDate().getTime();
  return bayAreaToUtc(time.year, time.month, time.day, time.hour, time.minute, time.second);
}

function calendarDay(time: ICAL.Time) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${time.year}-${pad(time.month)}-${pad(time.day)}`;
}

function nextDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

function bayAreaMidnight(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return bayAreaToUtc(y, m, d, 0, 0, 0);
}

/** Wall-clock time in San Francisco to UTC milliseconds, across daylight saving changes. */
function bayAreaToUtc(year: number, month: number, day: number, hour: number, minute: number, second: number) {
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
