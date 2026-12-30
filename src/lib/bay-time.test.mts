import assert from "node:assert/strict";
import { test } from "node:test";
import { bayDate, nextDay, upcomingParams } from "./bay-time.ts";

test("bayDate: the calendar day in San Francisco, not in UTC", () => {
  assert.equal(bayDate("2027-05-25T07:00:00.000Z"), "2027-05-25", "midnight, summer time");
  assert.equal(bayDate("2027-05-25T06:59:00.000Z"), "2027-05-24");
  assert.equal(bayDate("2027-01-15T07:59:00.000Z"), "2027-01-14", "winter is an hour further behind");
});

test("nextDay: across a month and a year", () => {
  assert.equal(nextDay("2027-05-27"), "2027-05-28");
  assert.equal(nextDay("2027-05-31"), "2027-06-01");
  assert.equal(nextDay("2027-12-31"), "2028-01-01");
});

test("upcomingParams: now, and when today began in San Francisco", () => {
  assert.deepEqual(upcomingParams(new Date("2027-05-28T05:30:00.000Z")), {
    now: "2027-05-28T05:30:00.000Z",
    today: "2027-05-27T07:00:00.000Z",
  });
  assert.equal(upcomingParams(new Date("2027-01-14T20:00:00.000Z")).today, "2027-01-14T08:00:00.000Z");
  // Clocks go forward on 2027-03-14 at 2 am: midnight that day is still winter time.
  assert.equal(upcomingParams(new Date("2027-03-14T20:00:00.000Z")).today, "2027-03-14T08:00:00.000Z");
});
