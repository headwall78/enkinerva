// Builds an iCalendar (.ics) file for one event (RFC 5545), the format Apple Calendar, Google
// Calendar and Outlook all import. Plain TypeScript, so `node --test` runs ics.test.mts
// directly.

import { nextDay } from "./bay-time.ts";

export type IcsEvent = {
  /** Stable and globally unique: calendars use it to update rather than duplicate the event */
  uid: string;
  title: string;
  /** ISO datetimes */
  start: string;
  /** Omitted: the event has a start time only (RFC 5545 allows a DTSTART-only event) */
  end?: string | null;
  /** Bay Area calendar days ("2027-05-25"), when the time isn't announced. Replaces start and end. */
  allDay?: { start: string; end: string };
  location?: string | null;
  description?: string | null;
  url?: string | null;
  /** When the file was generated (DTSTAMP). Passed in so output is testable. */
  stamp: Date;
};

/** 20261212T170000Z: UTC, so the calendar converts to the reader's own time zone. */
function utc(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** TEXT values escape backslash, semicolon, comma and newlines. */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/**
 * Lines longer than 75 bytes continue on the next line after a single space. Counted in UTF-8
 * bytes and split only between characters, so "é" is never cut in half.
 */
function fold(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let bytes = 0;
  for (const char of line) {
    const size = encoder.encode(char).length;
    // The first line holds 75 bytes; continuation lines hold 74 after their leading space.
    const limit = parts.length === 0 ? 75 : 74;
    if (bytes + size > limit) {
      parts.push(current);
      current = "";
      bytes = 0;
    }
    current += char;
    bytes += size;
  }
  parts.push(current);
  return parts.join("\r\n ");
}

/** All-day events end on the day after their last day (RFC 5545: DTEND is not included). */
function dates({ start, end, allDay }: IcsEvent): Array<string | null> {
  if (allDay) {
    const compact = (day: string) => day.replaceAll("-", "");
    return [
      `DTSTART;VALUE=DATE:${compact(allDay.start)}`,
      `DTEND;VALUE=DATE:${compact(nextDay(allDay.end))}`,
    ];
  }
  return [`DTSTART:${utc(new Date(start))}`, end ? `DTEND:${utc(new Date(end))}` : null];
}

export function eventToIcs(event: IcsEvent): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//enkinerva//Events//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${utc(event.stamp)}`,
    ...dates(event),
    `SUMMARY:${escapeText(event.title)}`,
    event.location ? `LOCATION:${escapeText(event.location)}` : null,
    event.description ? `DESCRIPTION:${escapeText(event.description)}` : null,
    event.url ? `URL:${event.url}` : null,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines
    .filter((line): line is string => line !== null)
    .map(fold)
    .join("\r\n")
    .concat("\r\n");
}
