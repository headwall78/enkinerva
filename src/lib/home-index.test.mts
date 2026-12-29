import assert from "node:assert/strict";
import { test } from "node:test";
import { homeIndexRows } from "./home-index.ts";

const sections = [
  { id: "events", label: "Events", href: "/events" },
  { id: "groups", label: "Groups", href: "/groups" },
];

test("each section becomes a row with its own count and link, in nav order", () => {
  assert.deepEqual(homeIndexRows(sections, { groups: 6, events: 3 }), [
    { title: "Events", count: "3", href: "/events" },
    { title: "Groups", count: "6", href: "/groups" },
  ]);
});

test("an empty collection shows 0", () => {
  assert.equal(homeIndexRows(sections, { events: 0, groups: 6 })[0].count, "0");
});

test("a section without a page is left out, so the index has no dead links", () => {
  const unbuilt = [...sections, { id: "search", label: "Search", href: null }];
  assert.deepEqual(
    homeIndexRows(unbuilt, { events: 3, groups: 6, search: 1 }).map((row) => row.title),
    ["Events", "Groups"],
  );
});

test("a section nobody counts is left out rather than shown with a made-up number", () => {
  assert.deepEqual(
    homeIndexRows(sections, { events: 3 }).map((row) => row.title),
    ["Events"],
  );
});
