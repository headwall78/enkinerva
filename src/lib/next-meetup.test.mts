import assert from "node:assert/strict";
import { test } from "node:test";
import { nextMeetup } from "./next-meetup.ts";

// Pacific time, as Google and Luma feeds write it.
const LA = `BEGIN:VTIMEZONE
TZID:America/Los_Angeles
BEGIN:DAYLIGHT
TZOFFSETFROM:-0800
TZOFFSETTO:-0700
TZNAME:PDT
DTSTART:19700308T020000
RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=2SU
END:DAYLIGHT
BEGIN:STANDARD
TZOFFSETFROM:-0700
TZOFFSETTO:-0800
TZNAME:PST
DTSTART:19701101T020000
RRULE:FREQ=YEARLY;BYMONTH=11;BYDAY=1SU
END:STANDARD
END:VTIMEZONE`;

const feed = (...events: string[]) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//enkinerva//test//EN", LA, ...events, "END:VCALENDAR"].join("\r\n");

const event = (lines: string) => `BEGIN:VEVENT\n${lines.trim()}\nEND:VEVENT`.replace(/\n/g, "\r\n");

// Second Thursday of every month, 6:30-8:30pm Pacific, from Jan 2026.
const secondThursday = event(`
UID:sfde-monthly@example
SUMMARY:Monthly talks
LOCATION:Fort Mason
DTSTART;TZID=America/Los_Angeles:20260108T183000
DTEND;TZID=America/Los_Angeles:20260108T203000
RRULE:FREQ=MONTHLY;BYDAY=2TH
`);

const now = new Date("2026-12-19T20:00:00Z"); // Sat Dec 19, noon in SF

test("a monthly rule gives the next occurrence, in UTC", () => {
  // Second Thursday of Jan 2027 is Jan 14; 6:30pm PST is 02:30 UTC the next day.
  assert.deepEqual(nextMeetup(feed(secondThursday), now), {
    start: "2027-01-15T02:30:00.000Z",
    end: "2027-01-15T04:30:00.000Z",
    allDay: false,
    title: "Monthly talks",
    location: "Fort Mason",
  });
});

test("an occurrence later today still counts until it ends", () => {
  const thisMorning = new Date("2026-12-10T22:00:00Z"); // Dec 10 is a second Thursday; 2pm in SF
  assert.equal(nextMeetup(feed(secondThursday), thisMorning)?.start, "2026-12-11T02:30:00.000Z");
});

test("a weekly rule respects daylight saving", () => {
  const weekly = event(`
UID:weekly@example
SUMMARY:Open studio
DTSTART;TZID=America/Los_Angeles:20260301T100000
DTEND;TZID=America/Los_Angeles:20260301T120000
RRULE:FREQ=WEEKLY;BYDAY=SU
`);
  // In July (PDT) 10am is 17:00 UTC; in December (PST) it is 18:00 UTC.
  assert.equal(nextMeetup(feed(weekly), new Date("2026-07-01T00:00:00Z"))?.start, "2026-07-05T17:00:00.000Z");
  assert.equal(nextMeetup(feed(weekly), now)?.start, "2026-12-20T18:00:00.000Z");
});

test("a skipped date (EXDATE) moves on to the following occurrence", () => {
  const skipped = secondThursday.replace(
    "RRULE:FREQ=MONTHLY;BYDAY=2TH",
    "RRULE:FREQ=MONTHLY;BYDAY=2TH\r\nEXDATE;TZID=America/Los_Angeles:20270114T183000",
  );
  assert.equal(nextMeetup(feed(skipped), now)?.start, "2027-02-12T02:30:00.000Z");
});

test("a moved occurrence (RECURRENCE-ID) uses its new time and title", () => {
  const moved = event(`
UID:sfde-monthly@example
RECURRENCE-ID;TZID=America/Los_Angeles:20270114T183000
SUMMARY:Monthly talks (moved to Friday)
DTSTART;TZID=America/Los_Angeles:20270115T190000
DTEND;TZID=America/Los_Angeles:20270115T210000
`);
  const next = nextMeetup(feed(secondThursday, moved), now);
  assert.equal(next?.start, "2027-01-16T03:00:00.000Z");
  assert.equal(next?.title, "Monthly talks (moved to Friday)");
});

test("a cancelled occurrence is skipped", () => {
  const cancelled = event(`
UID:sfde-monthly@example
RECURRENCE-ID;TZID=America/Los_Angeles:20270114T183000
STATUS:CANCELLED
SUMMARY:Monthly talks
DTSTART;TZID=America/Los_Angeles:20270114T183000
DTEND;TZID=America/Los_Angeles:20270114T203000
`);
  assert.equal(nextMeetup(feed(secondThursday, cancelled), now)?.start, "2027-02-12T02:30:00.000Z");
});

test("the earliest of several events wins, across New Year", () => {
  const oneOff = event(`
UID:party@example
SUMMARY:New Year show and tell
DTSTART;TZID=America/Los_Angeles:20270105T180000
DTEND;TZID=America/Los_Angeles:20270105T200000
`);
  assert.equal(nextMeetup(feed(secondThursday, oneOff), now)?.title, "New Year show and tell");
});

test("an all-day event is a calendar date, upcoming through its day in SF", () => {
  const allDay = event(`
UID:retreat@example
SUMMARY:Winter retreat
DTSTART;VALUE=DATE:20261219
DTEND;VALUE=DATE:20261220
`);
  assert.deepEqual(nextMeetup(feed(allDay), now), {
    start: "2026-12-19",
    end: "2026-12-20",
    allDay: true,
    title: "Winter retreat",
    location: undefined,
  });
  // 1am on Dec 20 in SF: the retreat is over.
  assert.equal(nextMeetup(feed(allDay), new Date("2026-12-20T09:00:00Z")), null);
});

test("a time with no time zone is read as Bay Area time", () => {
  const floating = event(`
UID:floating@example
SUMMARY:Coffee
DTSTART:20270106T090000
DTEND:20270106T100000
`);
  assert.equal(nextMeetup(feed(floating), now)?.start, "2027-01-06T17:00:00.000Z");
});

test("nothing upcoming, or an unreadable feed, gives null", () => {
  const past = event(`
UID:old@example
SUMMARY:Old meetup
DTSTART;TZID=America/Los_Angeles:20250101T180000
DTEND;TZID=America/Los_Angeles:20250101T200000
`);
  assert.equal(nextMeetup(feed(past), now), null);
  assert.equal(nextMeetup("not a calendar", now), null);
  assert.equal(nextMeetup("", now), null);
});
