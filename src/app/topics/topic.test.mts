import assert from "node:assert/strict";
import { test } from "node:test";
import type { Guide } from "../../lib/guide.ts";
import { entriesLine, relatedTopics, startsOpen, topicEntries } from "./topic.ts";

// Only the fields these rules read; the real entries carry a few more.
const guide = {
  events: [
    { _id: "e1", name: "Interface Week", slug: "interface-week", kind: "conference", startDate: "2027-01-14T17:00:00.000Z", endDate: "2027-01-17T01:00:00.000Z", venueName: "Fort Mason", area: "sf", cost: "paid", featured: true, topicSlugs: ["systems", "motion"] },
    { _id: "e2", name: "Motion Night", slug: "motion-night", kind: "talk", startDate: "2027-01-22T02:30:00.000Z", endDate: null, venueName: null, area: "east-bay", cost: "free", featured: true, topicSlugs: ["motion"] },
  ],
  groups: [
    { _id: "g1", name: "Coders", slug: "coders", kind: "meetup", frequency: "monthly", usualPlaceName: "Rosa", area: "east-bay", cost: "free", featured: true, topicSlugs: ["motion"], next: { start: "2027-01-06", allDay: true } },
    { _id: "g2", name: "Circle", slug: "circle", kind: "online-community", frequency: "always-on", usualPlaceName: null, area: "online", cost: "free", featured: null, topicSlugs: ["motion", "proto"], next: null },
    { _id: "g3", name: "Hours", slug: "hours", kind: "talk-series", frequency: "quarterly", usualPlaceName: null, area: "sf", cost: "free", featured: true, topicSlugs: ["motion"], next: null },
  ],
  places: [
    { _id: "p1", name: "Rosa", slug: "rosa", kind: "event-venue", neighborhood: "Mission", area: "sf", cost: "day-pass", featured: null, topicSlugs: null },
  ],
  companies: [
    { _id: "c1", name: "Arbor", slug: "arbor", kind: "agency", neighborhood: "SoMa", area: "sf", stack: ["Webflow"], featured: true, topicSlugs: ["motion", null, "proto"] },
  ],
  resources: [
    { _id: "r1", name: "Notes", slug: "notes", kind: "newsletter", detail: "Weekly", pricing: "free", topics: ["Motion"], featured: true, topicSlugs: ["motion", "systems"] },
    { _id: "r2", name: "Only One", slug: "only-one", kind: "book", detail: null, pricing: "paid", topics: ["Solo"], featured: null, topicSlugs: ["solo"] },
  ],
} as unknown as Guide;

const topic = (slug: string) => ({ _id: slug, name: slug[0].toUpperCase() + slug.slice(1), slug, summary: null });
const names = (rows: { name: string | null }[]) => rows.map(({ name }) => name);

test("a topic's entries, grouped by all five collections, empty ones included", () => {
  const { groups, total } = topicEntries(guide, "motion");
  assert.deepEqual(
    groups.map(({ id, title, rows }) => [id, title, names(rows)]),
    [
      ["events", "Events", ["Interface Week", "Motion Night"]],
      ["groups", "Groups", ["Coders", "Circle", "Hours"]],
      ["places", "Places", []],
      ["companies", "Companies", ["Arbor"]],
      ["resources", "Resources", ["Notes"]],
    ],
  );
  assert.equal(total, 7);
});

test("list rows: the full kind, then when and where, without repeating the kind", () => {
  const { groups } = topicEntries(guide, "motion");
  const rows = groups.flatMap(({ rows }) => rows.map(({ kindName, listMeta, href }) => [kindName, listMeta, href]));
  assert.deepEqual(rows, [
    ["Conference", "Jan 14–16 · Fort Mason", "/events/interface-week"],
    ["Talk", "Jan 21 · East Bay", "/events/motion-night"],
    ["Meetup", "Monthly · next Jan 6", "/groups/coders"],
    ["Online community", "Always on · Online", "/groups/circle"],
    ["Talk series", "Quarterly · San Francisco", "/groups/hours"],
    ["Agency or studio", "SoMa, San Francisco · Webflow", "/companies/arbor"],
    ["Newsletter", "Weekly · Free", "/resources/notes"],
  ]);
});

test("next up is the soonest event, or nothing", () => {
  const { nextUp } = topicEntries(guide, "motion");
  assert.deepEqual(
    [nextUp?.name, nextUp?.dateTop, nextUp?.dateMain, nextUp?.meta],
    ["Interface Week", "Jan", "14", "Conference · Fort Mason · Paid"],
  );
  assert.equal(topicEntries(guide, "solo").nextUp, null);
});

test("start here: up to three featured, one from each collection first, without next up's event", () => {
  const { startHere } = topicEntries(guide, "motion");
  assert.deepEqual(
    startHere.map(({ dateTop, dateMain, name }) => [dateTop, dateMain, name]),
    [
      ["Event", "01", "Motion Night"],
      ["Group", "02", "Coders"],
      ["Company", "03", "Arbor"],
    ],
  );
});

test("start here is empty when nothing is featured", () => {
  assert.deepEqual(topicEntries(guide, "solo").startHere, []);
  assert.deepEqual(topicEntries(guide, "proto").startHere.map(({ name }) => name), ["Arbor"]);
});

test("rows on a topic page don't repeat a topic's name", () => {
  const notes = topicEntries(guide, "systems").startHere.find(({ name }) => name === "Notes");
  assert.equal(notes?.meta, "Weekly · Free");
});

test("a topic nothing uses has no entries, and doesn't break", () => {
  const { groups, total, nextUp, startHere } = topicEntries(guide, "nobody");
  assert.deepEqual([groups.length, total, nextUp, startHere], [5, 0, null, []]);
  assert.deepEqual(startsOpen(groups), []);
});

test("events and groups start open; without either, the first group with entries does", () => {
  assert.deepEqual(startsOpen(topicEntries(guide, "motion").groups), ["events", "groups"]);
  assert.deepEqual(startsOpen(topicEntries(guide, "proto").groups), ["groups"]);
  assert.deepEqual(startsOpen(topicEntries(guide, "solo").groups), ["resources"]);
});

test("related topics share entries: the most first, then A–Z, up to six, never itself", () => {
  const topics = ["solo", "systems", "proto", "motion"].map(topic);
  assert.deepEqual(names(relatedTopics(guide, topics, "motion")), ["Proto", "Systems"]);
  assert.deepEqual(names(relatedTopics(guide, topics, "solo")), []);

  const many = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const busy = {
    ...guide,
    events: [],
    groups: [],
    places: [],
    companies: [],
    resources: [
      { _id: "x", topicSlugs: many },
      { _id: "y", topicSlugs: ["a", "h"] },
    ],
  } as unknown as Guide;
  assert.deepEqual(names(relatedTopics(busy, many.map(topic), "a")), ["H", "B", "C", "D", "E", "F"]);
});

test("entriesLine: how many, and from how many collections", () => {
  const line = (slug: string) => entriesLine(topicEntries(guide, slug).groups);
  assert.equal(line("motion"), "7 entries across four collections.");
  assert.equal(line("solo"), "1 entry.");
  assert.equal(line("nobody"), "No entries yet.");
  const [events, ...rest] = topicEntries(guide, "motion").groups;
  assert.equal(entriesLine([events, ...rest.map((group) => ({ ...group, rows: events.rows }))]), "10 entries across all five collections.");
});
