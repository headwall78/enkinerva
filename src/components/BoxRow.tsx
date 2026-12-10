import type { ReactNode } from "react";
import { DateBox } from "./DateBox";

/**
 * Box row: boxed link row (More like this, This week, Next up, Start here).
 * Figma: Components (cauliflower) > Box row. Webflow: Molecules > Box row (`box-row_component`).
 *
 * Meta order (what or when · where · cost) is in docs/component-inventory.md.
 * Stack rows with -2px top margin (`-mt-xxxtiny` is 2px) so borders merge into one rule.
 * Hover inverts the row (Theme mode Inverse); every Date box then turns Deep Teal in a cream frame.
 */
export type BoxRowProps = {
  /** Entry name */
  name: ReactNode;
  /** what or when · where · cost */
  meta: ReactNode;
  /** The entry's page */
  href: string;
  /** Date box top: month, weekday or kind */
  dateTop: ReactNode;
  /** Date box main: day number, or index when undated */
  dateMain: ReactNode;
  /** Peach Date box for the single next or featured item */
  highlight?: boolean;
};

export function BoxRow({ name, meta, href, dateTop, dateMain, highlight = false }: BoxRowProps) {
  return (
    <a
      href={href}
      className="group flex items-center border-default border-border-primary pr-xxsmall text-text-primary no-underline hover:bg-background-primary hover:theme-inverse md:pr-small"
    >
      <DateBox top={dateTop} main={dateMain} highlight={highlight} />
      <div className="flex min-w-0 flex-1 flex-col gap-xxtiny py-xxsmall pr-xtiny pl-xxsmall md:pl-small">
        <div className="font-heading text-h6">{name}</div>
        <div className="font-body text-small text-text-secondary">{meta}</div>
      </div>
      <div aria-hidden="true" className="shrink-0 font-heading text-label">
        →
      </div>
    </a>
  );
}
