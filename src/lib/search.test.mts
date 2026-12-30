import assert from "node:assert/strict";
import { test } from "node:test";
import {
  companyText,
  eventText,
  groupText,
  matches,
  nameMatchesFirst,
  placeText,
  resourceText,
  searchWords,
} from "./search.ts";

const finds = (text: Array<string | null | undefined>, query: string) => matches(text, searchWords(query));

const event = {
  name: "Motion Night",
  summary: "Short talks with live demos",
  kind: "design-week",
  area: "sf",
  venueName: "Fort Mason Center",
  topics: ["Prototyping"],
};
const group = {
  name: "Oakland Coders",
  summary: "Monthly show and tell",
  kind: "meetup",
  area: "east-bay",
  usualPlaceName: "Temescal Tables",
  topics: ["Motion"],
};
const place = {
  name: "Uptown Commons",
  summary: "Quiet desks",
  kind: "cafe",
  area: "peninsula",
  neighborhood: "Downtown",
  address: "12 Broadway",
  topics: ["Design systems"],
};
const company = {
  name: "Arbor Labs",
  summary: "Planning software for parks",
  whyListed: "Ships its component library in public",
  kind: "agency",
  area: "sf",
  neighborhood: "SoMa",
  stack: ["Next.js", "Astro"],
  topics: ["Motion"],
};
const resource = {
  name: "Interface Notes",
  summary: "One detail a week",
  detail: "Weekly email",
  author: "Imogen",
  kind: "newsletter",
  topics: ["Prototyping"],
  worksWith: ["Next.js"],
};

test("each type is found by everything the lists searched before, and by kind, area and topic", () => {
  const cases: Array<[Array<string | null | undefined>, string[]]> = [
    [eventText(event), ["motion night", "live demos", "design week", "san francisco", "sf", "fort mason", "prototyping"]],
    [groupText(group), ["oakland", "show and tell", "meetup", "east bay", "temescal", "motion"]],
    [placeText(place), ["uptown", "quiet", "café", "peninsula", "downtown", "broadway", "design systems"]],
    [
      companyText(company),
      ["arbor", "parks", "component library", "studio", "san francisco", "soma", "next.js", "astro", "motion"],
    ],
    [resourceText(resource), ["interface", "one detail", "email", "imogen", "newsletter", "prototyping", "next.js"]],
  ];
  for (const [text, queries] of cases) {
    for (const query of queries) assert.equal(finds(text, query), true, query);
    assert.equal(finds(text, "webflow"), false);
  }
});

test("every word has to match, but not in the same field or in order", () => {
  assert.equal(finds(groupText(group), "motion oakland"), true);
  assert.equal(finds(groupText(group), "oakland motion"), true);
  assert.equal(finds(groupText(group), "oakland webflow"), false);
});

test("a word never matches across the end of one field and the start of the next", () => {
  assert.equal(finds(["Open", "Studio"], "penst"), false);
});

test("capitals, extra spaces, accents and curly apostrophes don't matter", () => {
  assert.equal(finds(groupText(group), "  OAKLAND   Motion "), true);
  assert.equal(finds(placeText(place), "cafe"), true);
  assert.equal(finds(["Cafe Rosa"], "café"), true);
  assert.equal(finds(["Roy's notes"], "roy’s"), true);
});

test("a plural finds the singular", () => {
  assert.equal(finds(groupText(group), "meetups"), true);
  assert.equal(finds(["Online community"], "communities"), true);
  assert.equal(finds(["Prototyping"], "prototypes"), false);
});

test("words that only look plural are left alone", () => {
  assert.equal(finds(["CS degree"], "css"), false);
  assert.equal(finds(["Wireles"], "wireless"), false);
  assert.equal(finds(["Io"], "ios"), false);
});

test("an empty search matches everything; symbols are searched as typed", () => {
  assert.deepEqual(searchWords("   "), []);
  assert.equal(finds(eventText(event), ""), true);
  assert.equal(finds(eventText(event), ".*"), false);
  assert.equal(finds(["C++ (advanced)"], "c++ ("), true);
});

test("missing fields are skipped, not searched as the word null", () => {
  const bare = { name: null, summary: null, kind: null, area: null, venueName: null, topics: null };
  assert.equal(finds(eventText(bare), "null"), false);
  assert.equal(finds(eventText({ ...bare, topics: [null, "Motion"] }), "motion"), true);
  assert.equal(finds(eventText({ ...bare, topics: [null] }), "null"), false);
});

test("nameMatchesFirst: entries named for the search lead, otherwise the order stays", () => {
  const entries = [{ name: "Arbor" }, { name: "Motion Night" }, { name: null }, { name: "Web Motion" }];
  assert.deepEqual(
    nameMatchesFirst(entries, searchWords("motion")).map(({ name }) => name),
    ["Motion Night", "Web Motion", "Arbor", null],
  );
  assert.deepEqual(nameMatchesFirst(entries, []), entries);
});
