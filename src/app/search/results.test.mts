import assert from "node:assert/strict";
import { test } from "node:test";
import type { Guide } from "../../lib/guide.ts";
import { guideTopics, resultsLine, searchGuide } from "./results.ts";

// Only the fields the results read; the real entries carry a few more.
const guide = {
  events: [
    { _id: "e1", name: "Interface Week", slug: "interface-week", summary: "Talks on motion", kind: "conference", startDate: "2027-01-14T17:00:00.000Z", venueName: "Fort Mason", area: "sf", cost: "paid", topics: null },
    { _id: "e2", name: "Motion Night", slug: "motion-night", summary: "Demos", kind: "talk", startDate: "2027-01-22T02:30:00.000Z", venueName: null, area: "east-bay", cost: "free", topics: ["Motion"] },
  ],
  groups: [
    { _id: "g1", name: "Coders", slug: "coders", summary: null, kind: "meetup", frequency: "monthly", usualPlaceName: null, area: "east-bay", cost: "free", topics: ["Motion"], next: { start: "2027-01-06", allDay: true } },
    { _id: "g2", name: "Circle", slug: "circle", summary: null, kind: "online-community", frequency: "always-on", usualPlaceName: null, area: "online", cost: "free", topics: ["Motion", "Prototyping"], next: null },
  ],
  places: [
    { _id: "p1", name: "Rosa", slug: "rosa", summary: null, kind: "cafe", neighborhood: "Mission", address: null, area: "sf", cost: null, topics: null },
  ],
  companies: [
    { _id: "c1", name: "Arbor", slug: "arbor", summary: null, whyListed: null, kind: "agency", neighborhood: "SoMa", area: "sf", stack: ["Webflow"], topics: ["Prototyping"] },
  ],
  resources: [
    { _id: "r1", name: "Notes", slug: "notes", summary: null, kind: "newsletter", detail: "Weekly", pricing: "free", author: null, topics: ["Motion"], worksWith: null },
  ],
} as unknown as Guide;

test("results are grouped by collection, in the site's order, leaving out empty ones", () => {
  const groups = searchGuide(guide, "motion");
  assert.deepEqual(
    groups.map(({ title, rows }) => [title, rows.map(({ name }) => name)]),
    [
      ["Events", ["Motion Night", "Interface Week"]], // named for it first, then the rest
      ["Groups", ["Coders", "Circle"]],
      ["Resources", ["Notes"]],
    ],
  );
});

test("every row links to its entry's own page", () => {
  const hrefs = searchGuide(guide, "o").flatMap(({ rows }) => rows.map(({ href }) => href));
  for (const href of ["/events/motion-night", "/groups/coders", "/places/rosa", "/companies/arbor", "/resources/notes"]) {
    assert.ok(hrefs.includes(href), href);
  }
});

test("the date box shows a date, or the kind and a position when there isn't one", () => {
  const [events, groups, resources] = searchGuide(guide, "motion");
  assert.deepEqual([events.rows[0].dateTop, events.rows[0].dateMain], ["Jan", "21"]);
  assert.deepEqual([groups.rows[0].dateTop, groups.rows[0].dateMain], ["Jan", "06"]);
  assert.deepEqual([groups.rows[1].dateTop, groups.rows[1].dateMain], ["Online", "02"]);
  assert.equal(resources.rows[0].dateMain, "01");
});

test("nothing typed gives no results, not all of them", () => {
  assert.deepEqual(searchGuide(guide, ""), []);
  assert.deepEqual(searchGuide(guide, "   "), []);
  assert.deepEqual(searchGuide(guide, "zzz"), []);
});

test("guideTopics: every topic in use, the most used first, then A–Z", () => {
  assert.deepEqual(guideTopics(guide), ["Motion", "Prototyping"]);
});

test("resultsLine: one, several, none, and before anything is typed", () => {
  assert.equal(resultsLine(1, " motion ", 7), "1 entry matches “motion”.");
  assert.equal(resultsLine(12, "motion", 31), "12 entries match “motion”.");
  assert.equal(resultsLine(0, "zzz", 31), "0 entries match “zzz”.");
  assert.equal(resultsLine(0, "", 31), "31 entries, all five collections.");
});
