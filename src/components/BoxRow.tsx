import Link from "next/link";
import type { ReactNode } from "react";
import { externalLinkProps } from "@/lib/external-link";
import { DateBox } from "./DateBox";
import { NewTabNote } from "./NewTabNote";

/**
 * Box row: boxed link row (More like this, This week, Next up, Start here).
 * Figma: Components (cauliflower) > Box row. Webflow: Molecules > Box row (`box-row_component`).
 *
 * Meta order (what or when · where · cost) is in docs/component-inventory.md.
 * Stack rows with -2px top margin (`-mt-xxxtiny` is 2px) so borders merge into one rule.
 * Hover inverts the row (Theme mode Inverse); every Date box then turns Deep Teal in a cream frame.
 * The row's own outline turns Border/accent-alternate (cream in Inverse, like the Date box frame) and its background gets the
 * hatch lines used on Index row hover. `relative hover:z-1` lifts the hovered row above its
 * neighbours, whose overlapping borders would otherwise cover its top and bottom edges.
 *
 * A page of this site opens like the list rows, without reloading, so Back returns to the page as
 * it was (search results included). Other addresses (webcal:, other sites) are plain links.
 */
export type BoxRowProps = {
  /** Entry name */
  name: ReactNode;
  /** what or when · where · cost */
  meta: ReactNode;
  /** The entry's page; an address on another site opens in a new tab */
  href: string;
  /** Date box top: month, weekday or kind */
  dateTop: ReactNode;
  /** Date box main: day number, or index when undated */
  dateMain: ReactNode;
  /** Peach Date box for the single next or featured item */
  highlight?: boolean;
};

export function BoxRow({ name, meta, href, dateTop, dateMain, highlight = false }: BoxRowProps) {
  const Row = href.startsWith("/") ? Link : "a";
  return (
    <Row
      href={href}
      {...externalLinkProps(href)}
      className="group relative flex items-center border-default border-border-primary pr-xxsmall text-text-primary no-underline hover:z-1 hover:border-border-accent-alternate hover:bg-background-primary hover:pattern-hatch hover:theme-inverse lg:pr-small"
    >
      <DateBox top={dateTop} main={dateMain} highlight={highlight} />
      <div className="flex min-w-0 flex-1 flex-col gap-xxtiny py-xxsmall pr-xtiny pl-xxsmall lg:pl-small">
        <div className="font-heading text-h6">{name}</div>
        <div className="font-body text-small text-text-secondary">{meta}</div>
      </div>
      <div aria-hidden="true" className="shrink-0 font-heading text-label">
        →
      </div>
      <NewTabNote href={href} />
    </Row>
  );
}
