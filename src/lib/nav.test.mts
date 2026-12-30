import assert from "node:assert/strict";
import { test } from "node:test";
import { collections, sections, sitePages, suggestHref } from "./nav.ts";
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
