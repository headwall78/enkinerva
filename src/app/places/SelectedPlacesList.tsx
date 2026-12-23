"use client";

import { usePathname } from "next/navigation";
import { PlacesList, type PlacesListProps } from "./PlacesList";

/**
 * The list column with the open place selected. Reads the URL in this small wrapper so the
 * layout can show the plain list as its Suspense fallback (see SelectedEventsList).
 */
export function SelectedPlacesList(props: Omit<PlacesListProps, "selectedSlug">) {
  const pathname = usePathname();
  const match = pathname.match(/^\/places\/([^/]+)/);
  return <PlacesList {...props} selectedSlug={match ? decodeURIComponent(match[1]) : null} />;
}
