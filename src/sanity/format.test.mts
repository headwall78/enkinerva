import assert from "node:assert/strict";
import { test } from "node:test";
import {
  angleLabel,
  areaLabel,
  calendarDate,
  calendarDay,
  costLabel,
  dateRange,
  dayOfMonth,
  formatLabel,
  joinMeta,
  monthKey,
  monthShort,
  shortDate,
  timeOfDay,
} from "./format.ts";

// 2026-12-10 03:30 UTC is still the evening of Dec 9 in San Francisco.
const lateEvening = "2026-12-10T03:30:00.000Z";

test("dates show in Bay Area time, not UTC", () => {
  assert.equal(shortDate(lateEvening), "Dec 9");
  assert.equal(monthShort(lateEvening), "Dec");
  assert.equal(dayOfMonth(lateEvening), "09");
  assert.equal(timeOfDay(lateEvening), "7:30 pm");
});

test("month boundaries follow Bay Area time", () => {
  // 07:00 UTC on Jan 1 is 11 pm on Dec 31 in San Francisco.
  assert.equal(monthKey(new Date("2027-01-01T07:00:00.000Z")), "2026-12");
  assert.equal(monthKey(new Date("2027-01-01T09:00:00.000Z")), "2027-01");
});

test("labels map schema values and fall back to the raw value", () => {
  assert.equal(areaLabel("sf"), "San Francisco");
  assert.equal(areaLabel(null), undefined);
  assert.equal(costLabel("free"), "Free");
  assert.equal(costLabel("something-new"), "something-new");
});

test("joinMeta skips empty parts", () => {
  assert.equal(joinMeta("6:30 pm", undefined, "SoMa", null, "Free"), "6:30 pm · SoMa · Free");
  assert.equal(joinMeta(undefined, null), "");
});

test("dateRange collapses shared month and year", () => {
  // Dec 12 and Dec 14, evening in San Francisco (already the next day in UTC).
  const start = "2026-12-13T02:00:00.000Z";
  assert.equal(dateRange(start), "Dec 12, 2026");
  assert.equal(dateRange(start, "2026-12-15T02:00:00.000Z"), "Dec 12–14, 2026");
  assert.equal(dateRange(start, "2027-01-03T02:00:00.000Z"), "Dec 12, 2026 – Jan 2, 2027");
  assert.equal(dateRange("2026-11-30T18:00:00.000Z", "2026-12-02T18:00:00.000Z"), "Nov 30 – Dec 2, 2026");
  // Same-day end (a long evening) reads as one date.
  assert.equal(dateRange(start, "2026-12-13T05:00:00.000Z"), "Dec 12, 2026");
});

test("calendarDate reads a date-only value as that calendar day in any time zone", () => {
  assert.equal(calendarDate("2026-12-01"), "Dec 1, 2026");
  assert.equal(calendarDate(null), undefined);
});

test("angle and format labels", () => {
  assert.equal(angleLabel("design"), "Design-leaning");
  assert.equal(formatLabel("in-person"), "In person");
  assert.equal(formatLabel(undefined), undefined);
});

test("calendarDay drops the year, for the top bar status", () => {
  assert.equal(calendarDay("2026-12-01"), "Dec 1");
  assert.equal(calendarDay(undefined), undefined);
});
