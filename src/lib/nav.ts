import type { NavItem } from "@/components/NavItem";
import type { EntryKind } from "./submission";

/**
 * The site's sections and pages, in one place: the rail, the footer and the mobile headers all
 * read this list. href null means "not built yet": the item still shows, marked Soon, but isn't a
 * link (Roy, 2026-12-09), so there are no dead links. Give it an href when the page ships.
 */
export const EVENTS_HREF = "/events";
export const GROUPS_HREF = "/groups";
export const PLACES_HREF = "/places";
export const COMPANIES_HREF = "/companies";
export const RESOURCES_HREF = "/resources";
export const ABOUT_HREF = "/about";
export const SUGGEST_HREF = "/suggest";
export const SEARCH_HREF = "/search";

/** The Suggest form, with this type already picked for links from its collection. */
export function suggestHref(kind?: EntryKind): string {
  return kind ? `${SUGGEST_HREF}?kind=${kind}` : SUGGEST_HREF;
}

/** The site-wide search, already searching for these words. */
export function searchHref(query: string): string {
  const typed = query.trim();
  return typed ? `${SEARCH_HREF}?q=${encodeURIComponent(typed)}` : SEARCH_HREF;
}

/** A topic's page. There's no page listing topics: the search page does that. */
export function topicHref(slug: string): string {
  return `/topics/${slug}`;
}

/** Topics as Tag links. Sanity requires a slug, so one without has no page to open and is left out. */
export function topicLinks(topics: { _id: string; name: string | null; slug: string | null }[] | null) {
  return (topics ?? []).flatMap(({ _id, name, slug }) =>
    slug ? [{ id: _id, text: name, href: topicHref(slug) }] : [],
  );
}

export const sections: NavItem[] = [
  { id: "events", label: "Events", href: EVENTS_HREF, icon: "calendar" },
  { id: "groups", label: "Groups", href: GROUPS_HREF, icon: "users" },
  { id: "places", label: "Places", href: PLACES_HREF, icon: "map-pin" },
  { id: "companies", label: "Companies", href: COMPANIES_HREF, icon: "building-2" },
  { id: "resources", label: "Resources", href: RESOURCES_HREF, icon: "book-open" },
];

/** Where each type of entry lives. */
export const collections: Record<EntryKind, { label: string; href: string }> = {
  event: { label: "Events", href: EVENTS_HREF },
  group: { label: "Groups", href: GROUPS_HREF },
  place: { label: "Places", href: PLACES_HREF },
  company: { label: "Companies", href: COMPANIES_HREF },
  resource: { label: "Resources", href: RESOURCES_HREF },
};

/** Site-wide search: in the desktop top bar and the mobile header. */
export const searchItem: NavItem = { id: "search", label: "Search", href: SEARCH_HREF, icon: "search" };

/** About: at the bottom of the desktop rail, and in the mobile header. */
export const aboutItem: NavItem = { id: "about", label: "About", href: ABOUT_HREF, icon: "info" };

/** Mobile header actions: Search, then About. */
export const utilities: NavItem[] = [searchItem, aboutItem];

/** Footer's second column. */
export const sitePages: NavItem[] = [
  { id: "about", label: "About", href: ABOUT_HREF },
  // Figma says "Report a change". A report is about one entry, so that link is on each entry's
  // page instead (Roy, 2026-12-29).
  { id: "suggest", label: "Suggest an entry", href: SUGGEST_HREF },
  { id: "how-built", label: "How this was built", href: `${ABOUT_HREF}#how-this-site-was-built` },
];
