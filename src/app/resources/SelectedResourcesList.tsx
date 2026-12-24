"use client";

import { usePathname } from "next/navigation";
import { ResourcesList, type ResourcesListProps } from "./ResourcesList";

/**
 * The list column with the open resource selected. Reads the URL in this small wrapper so the
 * layout can show the plain list as its Suspense fallback (see SelectedEventsList).
 */
export function SelectedResourcesList(props: Omit<ResourcesListProps, "selectedSlug">) {
  const pathname = usePathname();
  const match = pathname.match(/^\/resources\/([^/]+)/);
  return <ResourcesList {...props} selectedSlug={match ? decodeURIComponent(match[1]) : null} />;
}
