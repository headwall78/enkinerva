import assert from "node:assert/strict";
import { test } from "node:test";
import { eventToIcs } from "./ics.ts";

const base = {
  uid: "event-123@enkinerva",
  title: "Interface Week SF",
  start: "2026-12-12T17:00:00.000Z",
  stamp: new Date("2026-12-01T08:00:00.000Z"),
};

const lines = (ics: string) => ics.split("\r\n");

test("a calendar with one event, CRLF line endings, UTC times", () => {
  const ics = eventToIcs({ ...base, end: "2026-12-15T01:00:00.000Z" });
  const out = lines(ics);
  assert.equal(out[0], "BEGIN:VCALENDAR");
  assert.ok(out.includes("VERSION:2.0"));
  assert.ok(out.includes("BEGIN:VEVENT"));
  assert.ok(out.includes("UID:event-123@enkinerva"));
  assert.ok(out.includes("DTSTAMP:20261201T080000Z"));
  assert.ok(out.includes("DTSTART:20261212T170000Z"));
  assert.ok(out.includes("DTEND:20261215T010000Z"));
  assert.ok(out.includes("SUMMARY:Interface Week SF"));
  assert.equal(out.at(-2), "END:VCALENDAR");
  assert.equal(out.at(-1), "", "ends with a final CRLF");
});

test("no end date: no DTEND, so calendars show it at its start time", () => {
  const out = lines(eventToIcs(base));
  assert.ok(!out.some((line) => line.startsWith("DTEND")));
});

test("time not announced: whole days, so calendars don't show a made-up time", () => {
  const out = lines(eventToIcs({ ...base, allDay: { start: "2027-05-25", end: "2027-05-27" } }));
  assert.ok(out.includes("DTSTART;VALUE=DATE:20270525"));
  assert.ok(out.includes("DTEND;VALUE=DATE:20270528"), "DTEND is the day after the last day");
  assert.ok(!out.some((line) => /^DT(START|END):/.test(line)));
});

test("text is escaped and empty fields are left out", () => {
  const out = lines(
    eventToIcs({
      ...base,
      title: "Talks, drinks; demos",
      location: "Fort Mason, SF",
      description: "Line one\nLine two with a back\\slash",
      url: "https://enkinerva.vercel.app/events/interface-week-sf",
    }),
  );
  assert.ok(out.includes("SUMMARY:Talks\\, drinks\\; demos"));
  assert.ok(out.includes("LOCATION:Fort Mason\\, SF"));
  assert.ok(out.includes("DESCRIPTION:Line one\\nLine two with a back\\\\slash"));
  assert.ok(out.includes("URL:https://enkinerva.vercel.app/events/interface-week-sf"));
  assert.ok(!lines(eventToIcs(base)).some((line) => line.startsWith("LOCATION")));
});

test("long lines fold at 75 bytes with a leading space", () => {
  const out = lines(eventToIcs({ ...base, description: "x".repeat(200) }));
  const start = out.findIndex((line) => line.startsWith("DESCRIPTION:"));
  assert.equal(Buffer.byteLength(out[start]), 75);
  assert.ok(out[start + 1].startsWith(" "));
  const unfolded = out.slice(start).join("\r\n").replace(/\r\n /g, "").split("\r\n")[0];
  assert.equal(unfolded, `DESCRIPTION:${"x".repeat(200)}`);
});

test("folding never splits a multi-byte character", () => {
  const out = lines(eventToIcs({ ...base, description: "é".repeat(100) }));
  for (const line of out) {
    assert.ok(Buffer.byteLength(line) <= 75);
    assert.ok(!line.includes("�"));
  }
});
