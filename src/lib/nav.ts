import type { NavItem } from "@/components/NavItem";

/**
 * The site's sections and pages, in one place: the rail, the footer and the mobile headers all
 * read this list. href null means "not built yet": the item still shows, marked Soon, but isn't a
 * link (Roy, 2026-12-09), so there are no dead links. Give it an href when the page ships.
 *
 * Events has no list page yet; until it does, it points to the home page's Coming up list,
 * the one place events are listed.
 */
export const EVENTS_HREF = "/#coming-up";

export const sections: NavItem[] = [
  { id: "events", label: "Events", href: EVENTS_HREF, icon: "calendar" },
  { id: "groups", label: "Groups", href: null, icon: "users" },
  { id: "places", label: "Places", href: null, icon: "map-pin" },
  { id: "companies", label: "Companies", href: null, icon: "building-2" },
  { id: "resources", label: "Resources", href: null, icon: "book-open" },
];

/** Rail bottom: Search, then About under it. */
export const utilities: NavItem[] = [
  { id: "search", label: "Search", href: null, icon: "search" },
  { id: "about", label: "About", href: null, icon: "info" },
];

/** Footer's second column. */
export const sitePages: NavItem[] = [
  { id: "about", label: "About", href: null },
  { id: "report", label: "Report a change", href: null },
  { id: "how-built", label: "How this was built", href: null },
];
