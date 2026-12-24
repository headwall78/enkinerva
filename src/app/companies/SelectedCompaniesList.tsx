"use client";

import { usePathname } from "next/navigation";
import { CompaniesList, type CompaniesListProps } from "./CompaniesList";

/**
 * The list column with the open company selected. Reads the URL in this small wrapper so the
 * layout can show the plain list as its Suspense fallback (see SelectedEventsList).
 */
export function SelectedCompaniesList(props: Omit<CompaniesListProps, "selectedSlug">) {
  const pathname = usePathname();
  const match = pathname.match(/^\/companies\/([^/]+)/);
  return <CompaniesList {...props} selectedSlug={match ? decodeURIComponent(match[1]) : null} />;
}
