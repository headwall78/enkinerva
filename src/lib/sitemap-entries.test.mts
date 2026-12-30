import assert from "node:assert/strict";
import { test } from "node:test";
import { sitemapEntries } from "./sitemap-entries.ts";

const site = "https://example.com";
const entry = (_type: "event" | "place", slug: string, topicSlugs: string[] | null = null) => ({
  _type,
  slug,
  _updatedAt: "2026-12-20T10:00:00Z",
  topicSlugs,
});
const topic = (slug: string) => ({ slug, _updatedAt: "2026-12-21T10:00:00Z" });
const urls = (data: Parameters<typeof sitemapEntries>[1]) => sitemapEntries(site, data).map(({ url }) => url);

test("the site's own pages are listed, and the hidden search page isn't", () => {
  assert.deepEqual(urls({ entries: [], topics: [] }), [
    "https://example.com",
    "https://example.com/events",
    "https://example.com/groups",
    "https://example.com/places",
    "https://example.com/companies",
    "https://example.com/resources",
    "https://example.com/about",
    "https://example.com/suggest",
  ]);
});

test("an entry has its full address and the date it last changed", () => {
  const found = sitemapEntries(site, { entries: [entry("event", "web-night")], topics: [] }).at(-1);
  assert.deepEqual(found, {
    url: "https://example.com/events/web-night",
    lastModified: "2026-12-20T10:00:00Z",
  });
});

test("a topic is listed only when something in the guide has it", () => {
  const found = urls({
    entries: [entry("place", "library", ["motion"]), entry("place", "cafe", null)],
    topics: [topic("motion"), topic("empty")],
  });
  assert.ok(found.includes("https://example.com/topics/motion"));
  assert.ok(!found.includes("https://example.com/topics/empty"));
});
