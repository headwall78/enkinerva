import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Index row: one line of the hero Index (Events 12 →).
 * Figma: Hero cell > Index row. Webflow: Molecules > Index row (`index-row_component`).
 *
 * Hover lays a fine hatch over the row. Webflow uses Background/secondary instead until
 * patterns can be set there (see the pattern utilities in globals.css).
 */
export type IndexRowProps = {
  /** Content type name */
  title: ReactNode;
  /** Live count of that type */
  count: ReactNode;
  href: string;
};

export function IndexRow({ title, count, href }: IndexRowProps) {
  return (
    <Link
      href={href}
      className="flex items-center justify-between border-t-default border-border-primary px-small py-xxsmall text-text-primary no-underline hover:pattern-hatch"
    >
      <span className="font-heading text-h6">{title}</span>
      <span className="flex gap-xtiny font-heading text-label uppercase text-text-secondary">
        <span>{count}</span>
        <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}
