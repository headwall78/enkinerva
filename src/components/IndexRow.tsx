import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "./Arrow";

/**
 * Index row: one line of the hero Index (Events 12 →) or of the About contents (01 What this is →).
 * Figma: Components (cauliflower) > Index row (10319:6869). Webflow: Molecules > Index row
 * (`index-row_component`).
 *
 * Hover lays a fine hatch over the row. Webflow uses Background/secondary instead until
 * patterns can be set there (see the pattern utilities in globals.css).
 * Selected (About contents: the section being read) gets the Foreground fill and the 6px green
 * bar, like List row.
 */
export type IndexRowProps = {
  /** "01": the About contents number their rows */
  number?: ReactNode;
  /** Content type or section name */
  title: ReactNode;
  /** Live count of that type */
  count?: ReactNode;
  href: string;
  selected?: boolean;
  /** Rows share the height of their column (the hero Index), instead of setting their own */
  fill?: boolean;
  onClick?: () => void;
};

export function IndexRow({ number, title, count, href, selected = false, fill = false, onClick }: IndexRowProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={selected ? "location" : undefined}
      className={`relative flex items-center justify-between gap-tiny border-t-default border-border-primary px-small text-text-primary no-underline hover:pattern-hatch ${fill ? "flex-1 py-xxtiny" : "py-xxsmall"} ${selected ? "bg-background-secondary" : ""}`}
    >
      <span className="flex items-center gap-tiny">
        {number && (
          <span className="font-heading text-label uppercase text-text-secondary">{number}</span>
        )}
        <span className="font-heading text-h6">{title}</span>
      </span>
      <span className="flex items-center gap-xtiny font-heading text-label uppercase text-text-secondary">
        {count !== undefined && <span>{count}</span>}
        <Arrow />
      </span>
      {selected && (
        <span
          aria-hidden="true"
          className="absolute -top-(--_sizes---border-width--default) bottom-0 left-0 w-[calc(var(--_sizes---border-width--default)*3)] bg-accent-primary"
        />
      )}
    </Link>
  );
}
