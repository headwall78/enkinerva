import assert from "node:assert/strict";
import { test } from "node:test";
import {
  angleLabel,
  areaLabel,
  calendarDate,
  calendarDay,
  calendarMonth,
  companyKindLabel,
  companyKindShort,
  companySignalLabel,
  companySignalsCount,
  companySizeLabel,
  companyWorkStyleLabel,
  companyNumbers,
  costLabel,
  countStartingWithin,
  dateRange,
  dateSpan,
  dayOfMonth,
  eventTime,
  directionsUrl,
  formatLabel,
  frequencyLabel,
  groupByArea,
  groupByKind,
  groupKindLabel,
  groupKindShort,
  groupByMonth,
  groupByWhen,
  joinMeta,
  locationLine,
  meetupShortDate,
  meetupDate,
  meetingThisWeek,
  monthKey,
  monthShort,
  monthTitle,
  organizerLink,
  placeCostLabel,
  placeKindLabel,
  placeKindShort,
  placeNumbers,
  groupResources,
  resourceHeadingFor,
  resourceKindLabel,
  resourceKindShort,
  resourceNumbers,
  resourcePricingLabel,
  shortDate,
  timeOfDay,
  unlessSame,
  weekRange,
  yesNo,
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

test("countStartingWithin counts Bay Area days, the last one included", () => {
  const now = new Date("2026-12-29T20:00:00.000Z"); // Dec 29, noon in San Francisco
  const count = (...startDates: (string | null)[]) =>
    countStartingWithin(startDates.map((startDate) => ({ startDate })), now, 30);

  // Jan 28 is day 30, whatever the hour; 11:30 pm that day is already Jan 29 in UTC.
  assert.equal(count("2027-01-15T01:00:00.000Z", "2027-01-29T07:30:00.000Z"), 2);
  assert.equal(count("2027-01-29T09:00:00.000Z"), 0); // Jan 29, 1 am
  assert.equal(count("2026-12-28T17:00:00.000Z"), 1); // started yesterday, still on
  assert.equal(count(null), 0);
  assert.equal(count(), 0);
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

test("dateSpan is the range without its year", () => {
  const start = "2026-12-13T02:00:00.000Z"; // Dec 12 in San Francisco
  assert.equal(dateSpan(start), "Dec 12");
  assert.equal(dateSpan(start, null), "Dec 12");
  assert.equal(dateSpan(start, "2026-12-13T05:00:00.000Z"), "Dec 12");
  assert.equal(dateSpan(start, "2026-12-15T02:00:00.000Z"), "Dec 12–14");
  assert.equal(dateSpan("2026-12-30T18:00:00.000Z", "2027-01-02T18:00:00.000Z"), "Dec 30 – Jan 2");
});

test("meetupShortDate reads as text, all-day dates on their own day", () => {
  assert.equal(meetupShortDate({ start: "2027-01-08", allDay: true }), "Jan 8");
  assert.equal(meetupShortDate({ start: "2027-01-09T03:00:00.000Z", allDay: false }), "Jan 8");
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

// Wednesday Dec 9, 2026, 7 pm in San Francisco (03:00 UTC on the 10th).
const wednesdayEvening = new Date("2026-12-10T03:00:00.000Z");

const listEvents = [
  { name: "ongoing", startDate: "2026-12-08T17:00:00.000Z" },
  // Sunday Dec 13, 11 pm in SF, already Monday in UTC: still this week.
  { name: "sunday-late", startDate: "2026-12-14T07:00:00.000Z" },
  { name: "monday", startDate: "2026-12-14T18:00:00.000Z" },
  // Dec 31, 11 pm in SF is Jan 1 in UTC: still this month.
  { name: "new-years-eve", startDate: "2027-01-01T07:00:00.000Z" },
  { name: "january", startDate: "2027-01-22T02:30:00.000Z" },
];

test("mobile list groups: this week runs Monday to Sunday in Bay Area time", () => {
  const groups = groupByWhen(listEvents, wednesdayEvening);
  assert.deepEqual(
    groups.map((group) => [group.title, group.items.map((event) => event.name)]),
    [
      ["This week", ["ongoing", "sunday-late"]],
      ["This month", ["monday", "new-years-eve"]],
      ["Later", ["january"]],
    ],
  );
});

test("mobile list groups: empty groups are left out", () => {
  const groups = groupByWhen([listEvents[4]], wednesdayEvening);
  assert.deepEqual(groups.map((group) => group.title), ["Later"]);
});

test("desktop list groups: one per Bay Area month, in order", () => {
  const groups = groupByMonth(listEvents);
  assert.deepEqual(
    groups.map((group) => [group.title, group.items.length]),
    [
      ["December 2026", 4],
      ["January 2027", 1],
    ],
  );
  assert.equal(monthTitle("2027-01-22T02:30:00.000Z"), "January 2027");
});

test("joinMeta shows a repeated part once", () => {
  assert.equal(joinMeta("Online", "Online"), "Online");
  assert.equal(joinMeta("Talk", null, "Online", "Design-leaning"), "Talk · Online · Design-leaning");
});

test("weekRange is the Monday-to-Sunday week in Bay Area time", () => {
  assert.equal(weekRange(wednesdayEvening), "Dec 7–13");
  // Sunday Dec 13, 11 pm in SF (Monday in UTC) is still that week.
  assert.equal(weekRange(new Date("2026-12-14T07:00:00.000Z")), "Dec 7–13");
  assert.equal(weekRange(new Date("2026-12-30T20:00:00.000Z")), "Dec 28 – Jan 3");
});

test("unlessSame drops a line that only repeats the main one", () => {
  assert.equal(unlessSame(areaLabel("online"), "Online"), undefined);
  assert.equal(unlessSame(areaLabel("sf"), "Fort Mason"), "San Francisco");
  assert.equal(unlessSame(undefined, "Fort Mason"), undefined);
  assert.equal(unlessSame("San Francisco", null), "San Francisco");
});

test("group kind and frequency labels", () => {
  assert.equal(groupKindLabel("talk-series"), "Talk series");
  assert.equal(groupKindLabel("online-community"), "Online community");
  assert.equal(frequencyLabel("every-other-week"), "Every other week");
  assert.equal(frequencyLabel("always-on"), "Always on");
  assert.equal(frequencyLabel(null), undefined);
  // Short labels fit the Date box in "More like this".
  assert.equal(groupKindShort("online-community"), "Online");
  assert.equal(groupKindShort("talk-series"), "Talks");
});

test("groups are grouped by kind in a fixed order, soonest meetup first, undated last", () => {
  const g = (name: string, kind: string, start?: string, allDay = false) => ({
    name,
    kind,
    next: start ? { start, allDay } : null,
  });
  const groups = groupByKind([
    g("Zeta Slack", "online-community"),
    g("Late meetup", "meetup", "2027-01-20T02:00:00.000Z"),
    g("Talks", "talk-series", "2027-01-05T20:00:00.000Z"),
    g("Early meetup", "meetup", "2026-12-24T03:00:00.000Z"),
    g("Alpha Slack", "online-community"),
    g("Retreat", "online-community", "2027-01-09", true),
  ]);
  assert.deepEqual(
    groups.map((group) => [group.key, group.title, group.items.map((item) => item.name)]),
    [
      ["meetup", "Meetups", ["Early meetup", "Late meetup"]],
      ["talk-series", "Talk series", ["Talks"]],
      ["online-community", "Communities", ["Retreat", "Alpha Slack", "Zeta Slack"]],
    ],
  );
});

test("meetupDate shows a timed meetup in Bay Area time and an all-day one as its calendar date", () => {
  // 7pm Dec 23 in SF is 03:00 UTC on Dec 24.
  assert.deepEqual(meetupDate({ start: "2026-12-24T03:00:00.000Z", allDay: false }), { top: "Dec", main: "23" });
  // An all-day date must not slip to the day before in SF.
  assert.deepEqual(meetupDate({ start: "2027-01-08", allDay: true }), { top: "Jan", main: "08" });
  // No date in the feed (or no feed): "Next / TBA", so the list row doesn't look unfinished.
  assert.deepEqual(meetupDate(null), { top: "Next", main: "TBA" });
  assert.deepEqual(meetupDate(undefined), { top: "Next", main: "TBA" });
});

test("meetingThisWeek keeps groups whose next meetup is in this Bay Area week, soonest first", () => {
  const g = (name: string, start?: string, allDay = false) => ({ name, next: start ? { start, allDay } : null });
  const now = new Date("2026-12-22T20:00:00Z"); // Tue Dec 22, noon in SF; week is Dec 21-27
  const result = meetingThisWeek(
    [
      g("Sunday night", "2026-12-28T06:00:00.000Z"), // 10pm Sun Dec 27 in SF: still this week
      g("Wednesday", "2026-12-24T03:00:00.000Z"), // 7pm Wed Dec 23
      g("Next Monday", "2026-12-28T18:00:00.000Z"), // Mon Dec 28
      g("No feed"),
      g("All-day Saturday", "2026-12-26", true),
    ],
    now,
  );
  assert.deepEqual(
    result.map((group) => group.name),
    ["Wednesday", "All-day Saturday", "Sunday night"],
  );
});

test("meetupDate can show the weekday, for This week rows", () => {
  assert.deepEqual(meetupDate({ start: "2026-12-24T03:00:00.000Z", allDay: false }, "weekday"), {
    top: "Wed",
    main: "23",
  });
  assert.deepEqual(meetupDate({ start: "2026-12-26", allDay: true }, "weekday"), { top: "Sat", main: "26" });
});

const place = (_id: string, name: string, area: string | null, featured = false) => ({ _id, name, area, featured });

test("place labels: kind, short kind and the place cost list", () => {
  assert.equal(placeKindLabel("maker-space"), "Maker space");
  assert.equal(placeKindShort("event-venue"), "Venue");
  assert.equal(placeKindShort("coworking"), "Cowork");
  assert.equal(placeCostLabel("buy-something"), "Buy something");
  assert.equal(placeCostLabel(null), undefined);
});

test("groupByArea: areas in schema order, featured first then A–Z, no area last", () => {
  const groups = groupByArea([
    place("a", "Uptown Commons", "east-bay"),
    place("b", "Mission Makers", "sf"),
    place("c", "Civic Reading Room", "sf"),
    place("d", "Fort Mason Center", "sf", true),
    place("e", "Somewhere", null),
  ]);
  assert.deepEqual(
    groups.map((group) => [group.title, group.items.map((item) => item._id)]),
    [
      ["San Francisco", ["d", "c", "b"]],
      ["East Bay", ["a"]],
      ["Elsewhere", ["e"]],
    ],
  );
});

test("placeNumbers: counts down the grouped list, two digits", () => {
  const numbers = placeNumbers([
    place("a", "Uptown Commons", "east-bay"),
    place("b", "Mission Makers", "sf"),
    place("c", "Civic Reading Room", "sf"),
  ]);
  assert.deepEqual([...numbers], [["c", "01"], ["b", "02"], ["a", "03"]]);
});

test("directionsUrl: coordinates first, then name and address, else null", () => {
  assert.equal(
    directionsUrl({ name: "Fort Mason Center", address: "2 Marina Blvd", location: { lat: 37.8063, lng: -122.4318 } }),
    "https://www.google.com/maps/dir/?api=1&destination=37.8063%2C-122.4318",
  );
  assert.equal(
    directionsUrl({ name: "Uptown Commons", address: "Telegraph Ave, Oakland", location: null }),
    "https://www.google.com/maps/dir/?api=1&destination=Uptown%20Commons%2C%20Telegraph%20Ave%2C%20Oakland",
  );
  assert.equal(directionsUrl({ name: "Nowhere", address: null, location: null }), null);
});

test("yesNo: only says something when the switch was set", () => {
  assert.equal(yesNo(true), "Yes");
  assert.equal(yesNo(false), "No");
  assert.equal(yesNo(null), undefined);
});

const company = (_id: string, name: string, extra: Record<string, unknown> = {}) => ({
  _id,
  name,
  summary: null,
  whyListed: null,
  neighborhood: null,
  stack: null,
  ...extra,
});

test("company labels: kind and the short kind for the Date box", () => {
  assert.equal(companyKindLabel("agency"), "Agency or studio");
  assert.equal(companyKindLabel("in-house"), "In-house team");
  assert.equal(companyKindShort("agency"), "Studio");
  assert.equal(companyKindShort("product"), "Product");
  // A soft hyphen: whole where it fits, broken with a hyphen in the narrow box.
  assert.equal(companyKindShort("nonprofit"), "Non\u00ADprofit");
  assert.equal(companyKindShort(null), undefined);
});

test("companyNumbers: A–Z, ignoring case, two digits", () => {
  const numbers = companyNumbers([
    company("t", "Tidepool Software"),
    company("q", "quarry & Pixel"),
    company("a", "Arbor Labs"),
  ]);
  assert.deepEqual([...numbers], [["a", "01"], ["q", "02"], ["t", "03"]]);
});

test("locationLine: neighborhood, area, either alone, or nothing", () => {
  assert.equal(locationLine("SoMa", "sf"), "SoMa, San Francisco");
  assert.equal(locationLine(null, "east-bay"), "East Bay");
  assert.equal(locationLine("Mission", null), "Mission");
  assert.equal(locationLine(null, null), undefined);
  // A neighborhood that just repeats the area ("San Francisco" in SF) shows once, not twice.
  assert.equal(locationLine("San Francisco", "sf"), "San Francisco");
  assert.equal(locationLine(" san francisco ", "sf"), "San Francisco");
  assert.equal(locationLine("East Bay", "east-bay"), "East Bay");
});

test("company details: signal, size and work style labels; signals as N of 5", () => {
  assert.equal(companySignalLabel("hires"), "Hires for these roles");
  assert.equal(companySignalLabel("open-source"), "Open-source design work");
  assert.equal(companySizeLabel("1000-plus"), "1000+");
  assert.equal(companySizeLabel("11-50"), "11–50");
  assert.equal(companyWorkStyleLabel("remote-friendly"), "Remote friendly");
  assert.equal(companySignalsCount(["hires", "publishes", "notable-site"]), "3 of 5");
  assert.equal(companySignalsCount(null), undefined);
  assert.equal(companySignalsCount([]), undefined);
});

test("organizerLink: a group or a company page, and its collection name for the card", () => {
  assert.deepEqual(organizerLink({ _type: "group", slug: "sf-design-engineers" }), {
    href: "/groups/sf-design-engineers",
    collection: "Group",
  });
  assert.deepEqual(organizerLink({ _type: "company", slug: "fieldnote-studio" }), {
    href: "/companies/fieldnote-studio",
    collection: "Company",
  });
  assert.equal(organizerLink({ _type: "company", slug: null }), null);
  assert.equal(organizerLink(null), null);
});

const resource = (_id: string, name: string, kind: string, extra: Record<string, unknown> = {}) => ({
  _id,
  name,
  kind,
  featured: false,
  summary: null,
  detail: null,
  author: null,
  topics: null,
  worksWith: null,
  ...extra,
});

test("resource labels: kind, short kind for the Date box, pricing", () => {
  assert.equal(resourceKindLabel("library"), "Library or framework");
  assert.equal(resourceKindLabel("podcast-video"), "Podcast or video");
  assert.equal(resourceKindShort("article"), "Article");
  assert.equal(resourceKindShort("podcast-video"), "Media");
  assert.equal(resourceKindShort("newsletter"), "News\u00ADletter");
  assert.equal(resourceKindShort(null), undefined);
  assert.equal(resourcePricingLabel("free-tier"), "Free tier");
  assert.equal(resourcePricingLabel("open-source"), "Open source");
  assert.equal(resourcePricingLabel(null), undefined);
});

test("groupResources: six headings in order, tools and libraries together, featured first then A–Z", () => {
  const groups = groupResources([
    resource("b", "Unhurried", "book"),
    resource("l", "Tidemark", "library"),
    resource("t", "contrast ledger", "tool"),
    resource("a2", "Shipping", "article"),
    resource("a1", "Token Pipeline", "article", { featured: true }),
  ]);
  assert.deepEqual(
    groups.map((group) => [group.title, group.items.map((item) => item._id)]),
    [
      ["Articles and guides", ["a1", "a2"]],
      ["Tools and libraries", ["t", "l"]],
      ["Books", ["b"]],
    ],
  );
});

test("resourceHeadingFor: tools and libraries share a heading", () => {
  assert.equal(resourceHeadingFor("tool"), "tools");
  assert.equal(resourceHeadingFor("library"), "tools");
  assert.equal(resourceHeadingFor("podcast-video"), "podcasts");
  assert.equal(resourceHeadingFor(null), undefined);
});

test("resourceNumbers: counted down the whole grouped list", () => {
  const numbers = resourceNumbers([
    resource("c", "Course", "course"),
    resource("t", "Tool", "tool"),
    resource("a", "Article", "article"),
  ]);
  assert.deepEqual([...numbers], [["a", "01"], ["t", "02"], ["c", "03"]]);
});

test("calendarMonth: the month of a date field, which must not slip to the day before", () => {
  assert.equal(calendarMonth("2026-12-01"), "Dec 2026");
  assert.equal(calendarMonth("2027-01-31"), "Jan 2027");
  assert.equal(calendarMonth(null), undefined);
});

test("eventTime: the start time, or nothing when it hasn't been announced", () => {
  const startDate = "2027-02-18T02:00:00.000Z";
  assert.equal(eventTime({ startDate, timeNotAnnounced: null }), "6:00 pm");
  assert.equal(eventTime({ startDate, timeNotAnnounced: false }), "6:00 pm");
  assert.equal(eventTime({ startDate, timeNotAnnounced: true }), undefined);
  assert.equal(eventTime({ startDate: null, timeNotAnnounced: null }), undefined);
});
