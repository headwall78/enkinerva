"use client";

import { usePathname } from "next/navigation";
import { EventsList, type EventsListProps } from "./EventsList";

/**
 * The list column with the open event selected. Reading the URL is kept in this small wrapper
 * so the layout can show the plain list (nothing selected) as its Suspense fallback: the layout
 * is one shell shared by every event page, and the URL is only known per request.
 */
export function SelectedEventsList(props: Omit<EventsListProps, "selectedSlug">) {
  const pathname = usePathname();
  const match = pathname.match(/^\/events\/([^/]+)/);
  return <EventsList {...props} selectedSlug={match ? decodeURIComponent(match[1]) : null} />;
}
