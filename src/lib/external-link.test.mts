import assert from "node:assert/strict";
import { test } from "node:test";
import { externalLinkProps, isExternal } from "./external-link.ts";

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
