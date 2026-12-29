import type { NavItem } from "@/components/NavItem";

export type HomeIndexRow = { title: string; count: string; href: string };

/**
 * The home page Index: one row per section of the nav list, with its live count. A section with
 * no page yet, or no count, is left out: no dead links and no made-up numbers.
 */
export function homeIndexRows(
  sections: NavItem[],
  counts: Partial<Record<string, number>>,
): HomeIndexRow[] {
  return sections.flatMap(({ id, label, href }) => {
    const count = counts[id];
    return href === null || count === undefined
      ? []
      : [{ title: label, count: String(count), href }];
  });
}
