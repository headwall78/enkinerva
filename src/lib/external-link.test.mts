import assert from "node:assert/strict";
import { test } from "node:test";
import { externalLinkProps, isExternal, isSitePage } from "./external-link.ts";

test("links to other sites open in a new tab", () => {
  assert.deepEqual(externalLinkProps("https://example.com"), { target: "_blank", rel: "noopener noreferrer" });
  assert.equal(isExternal("http://example.com"), true);
  assert.equal(isExternal("HTTPS://example.com"), true);
});

test("pages and files on this site stay in the same tab", () => {
  assert.deepEqual(externalLinkProps("/events/a/calendar.ics"), {});
  assert.equal(isExternal("#who-runs-it"), false);
  assert.equal(isExternal(undefined), false);
});

test("links that open an app, not a page, don't leave an empty tab behind", () => {
  assert.equal(isExternal("webcal://example.com/feed.ics"), false);
  assert.equal(isExternal("mailto:hello@example.com"), false);
});

test("pages of this site open without a reload", () => {
  assert.equal(isSitePage("/"), true);
  assert.equal(isSitePage("/events/design-systems-day"), true);
  assert.equal(isSitePage("/suggest?kind=group"), true);
  assert.equal(isSitePage("/about#what-gets-listed"), true);
  // A dot after the path is part of a search or a section, not a file name.
  assert.equal(isSitePage("/search?q=next.js"), true);
});

test("files, sections and other addresses are plain links", () => {
  assert.equal(isSitePage("/events/design-systems-day/calendar.ics"), false);
  assert.equal(isSitePage("/events/design-systems-day/calendar.ics?download=1"), false);
  assert.equal(isSitePage("#top"), false);
  assert.equal(isSitePage("https://example.com/events"), false);
  assert.equal(isSitePage("//example.com"), false);
  assert.equal(isSitePage("webcal://example.com/feed.ics"), false);
  assert.equal(isSitePage("mailto:hello@example.com"), false);
  assert.equal(isSitePage(undefined), false);
});
