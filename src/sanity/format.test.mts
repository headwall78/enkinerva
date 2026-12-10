import assert from "node:assert/strict";
import { test } from "node:test";
import {
  areaLabel,
  costLabel,
  dayOfMonth,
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
