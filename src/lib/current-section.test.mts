import assert from "node:assert/strict";
import { test } from "node:test";
import { currentSection } from "./current-section.ts";

// Scroll positions at which each section's top reaches the reading line. The page can only
// scroll to 1000, so the last three never get there.
const tops = [200, 500, 850, 1200, 1400, 1500];

test("the first section is current before any scrolling", () => {
  assert.equal(currentSection(tops, 0, 1000), 0);
});

test("a section becomes current when its top reaches the reading line", () => {
  assert.equal(currentSection(tops, 499, 1000), 0);
  assert.equal(currentSection(tops, 500, 1000), 1);
});

test("the last sections each get a slice of the end, even ones that can't reach the line", () => {
  assert.equal(currentSection(tops, 819, 1000), 1);
  assert.equal(currentSection(tops, 820, 1000), 2);
  assert.equal(currentSection(tops, 879, 1000), 2);
  assert.equal(currentSection(tops, 880, 1000), 3);
  assert.equal(currentSection(tops, 940, 1000), 4);
  assert.equal(currentSection(tops, 1000, 1000), 5);
});

test("a section that reaches the line only as the page ends still gets its slice", () => {
  assert.equal(currentSection([0, 1000, 1200], 939, 1000), 0);
  assert.equal(currentSection([0, 1000, 1200], 940, 1000), 1);
  assert.equal(currentSection([0, 1000, 1200], 1000, 1000), 2);
});

test("a page with very little scroll still visits every section", () => {
  const seen = Array.from({ length: 91 }, (_, y) => currentSection([500, 600, 700], y, 90));
  assert.deepEqual([...new Set(seen)], [0, 1, 2]);
});

test("overscroll past the end keeps the last section, and before the start the first", () => {
  assert.equal(currentSection(tops, 1040, 1000), 5);
  assert.equal(currentSection(tops, -40, 1000), 0);
});

test("a page that fits in the window stays on the first section", () => {
  assert.equal(currentSection([100, 200, 300], 0, 0), 0);
});

test("fractions of a pixel, as browsers report when zoomed, don't hold a section back", () => {
  assert.equal(currentSection(tops, 499.6, 1000), 1);
  assert.equal(currentSection(tops, 999.5, 1000), 5);
});
