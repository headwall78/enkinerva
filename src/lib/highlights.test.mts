import assert from "node:assert/strict";
import { test } from "node:test";
import { alsoInTheGuide, guideEntries, highlights } from "./highlights.ts";
import type { Guide } from "./guide.ts";
import { entryKinds } from "./submission.ts";

const pick = (name: string, kind: string, featured = false) => ({ name, kind, featured });
const names = (list: { name: string | null }[]) => list.map(({ name }) => name);

test("featured entries come first, then one of each kind before a second of any", () => {
  const list = [pick("a", "tool"), pick("b", "tool"), pick("c", "book"), pick("d", "course", true), pick("e", "course")];
  assert.deepEqual(names(highlights(list)), ["d", "a", "c", "b", "e"]);
});

test("highlights keeps every entry and leaves the list it was given alone", () => {
  const list = [pick("a", "tool"), pick("b", "book", true)];
  assert.equal(highlights(list).length, 2);
  assert.deepEqual(names(list), ["a", "b"]);
});

// Six of everything, so each page can show a different one.
const entries = (type: string) =>
  Array.from({ length: 6 }, (_, i) => ({ _id: `${type}-${i}`, slug: `${type}-${i}`, name: `${type} ${i}`, kind: null, featured: false, summary: null, topicSlugs: [] }));
const guide = {
  events: entries("event"),
  groups: entries("group"),
  places: entries("place"),
  companies: entries("company"),
  resources: entries("resource"),
} as unknown as Guide;

test("a category's page shows one entry from each of the other four", () => {
  for (const { value } of entryKinds) {
    const labels = alsoInTheGuide(guideEntries(guide), value).map(({ dateTop }) => dateTop);
    const others = entryKinds.filter((kind) => kind.value !== value).map(({ label }) => label);
    assert.deepEqual([...labels].sort(), [...others].sort());
  }
});

test("no two category pages show the same entry, or open with the same collection", () => {
  const pages = entryKinds.map(({ value }) => alsoInTheGuide(guideEntries(guide), value));
  const ids = pages.flat().map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(new Set(pages.map(([first]) => first.dateTop)).size, pages.length);
});

test("an empty collection is skipped, and a short one starts over", () => {
  const small = { ...guide, events: [], groups: guide.groups.slice(0, 1) };
  const rows = alsoInTheGuide(guideEntries(small), "place");
  assert.deepEqual(rows.map(({ dateTop }) => dateTop), ["Company", "Resource", "Group"]);
  assert.deepEqual(rows.map(({ dateMain }) => dateMain), ["01", "02", "03"]);
  assert.equal(rows[2].id, "group-0");
});
