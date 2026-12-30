import assert from "node:assert/strict";
import { test } from "node:test";
import { collections, searchHref, sections, sitePages, suggestHref, topicHref, topicLinks, utilities } from "./nav.ts";
import { entryKinds } from "./submission.ts";

test("a collection's suggest link picks a type the form offers", () => {
  assert.equal(suggestHref("group"), "/suggest?kind=group");
  for (const { value } of entryKinds) {
    const picked = new URL(suggestHref(value), "https://example.com").searchParams.get("kind");
    assert.equal(picked, value);
  }
});

test("every type of entry lives in one of the site's sections", () => {
  const inNav = sections.map(({ href }) => href);
  for (const { value } of entryKinds) assert.ok(inNav.includes(collections[value].href), value);
});

test("the footer has no dead ends", () => {
  for (const { label, href } of [...sections, ...sitePages]) assert.ok(href, label);
});

test("the mobile header has no dead ends", () => {
  for (const { label, href } of utilities) assert.ok(href, label);
});

test("searchHref carries the typed words safely, and is the plain page with none", () => {
  for (const typed of ["motion oakland", "c++ & 100% #1", "café"]) {
    assert.equal(new URL(searchHref(typed), "https://example.com").searchParams.get("q"), typed);
  }
  assert.equal(searchHref("  motion "), "/search?q=motion");
  assert.equal(searchHref("  "), "/search");
});

test("topicHref matches the address the Studio promises", () => {
  assert.equal(topicHref("design-systems"), "/topics/design-systems");
});

test("topicLinks opens each topic's page, and leaves out one without an address", () => {
  const topics = [
    { _id: "t1", name: "Motion", slug: "motion" },
    { _id: "t2", name: "Broken", slug: null },
  ];
  assert.deepEqual(topicLinks(topics), [{ id: "t1", text: "Motion", href: "/topics/motion" }]);
  assert.deepEqual(topicLinks(null), []);
});
