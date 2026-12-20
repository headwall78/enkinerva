"use client";

import { usePathname } from "next/navigation";
import { GroupsList, type GroupsListProps } from "./GroupsList";

/**
 * The list column with the open group selected. Reads the URL in this small wrapper so the
 * layout can show the plain list as its Suspense fallback (see SelectedEventsList).
 */
export function SelectedGroupsList(props: Omit<GroupsListProps, "selectedSlug">) {
  const pathname = usePathname();
  const match = pathname.match(/^\/groups\/([^/]+)/);
  return <GroupsList {...props} selectedSlug={match ? decodeURIComponent(match[1]) : null} />;
}
