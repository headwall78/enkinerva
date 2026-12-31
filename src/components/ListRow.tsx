import Link from "next/link";
import type { ReactNode } from "react";
import { Tag } from "./Tag";

/**
 * List row: one entry in a collection list.
 * Figma: Components (cauliflower) > List row (10319:6803), sizes Desktop and Mobile.
 *
 * - desktop (list column): date, name, meta (place · area) and the angle tag.
 * - mobile (list page): date, name, meta (kind · place · angle); no tag, the angle is in the meta.
 *
 * With `kind` the row has no date column: the kind is a green label over an H6 name, for a list that
 * mixes collections (Design > "Topic / Desktop", 10338:7829), the same at both sizes.
 *
 * States: selected (the entry open in the detail panel) gets the Foreground fill and the 6px
 * green bar, like the rail; hover is the cream inversion with the hatch lines, like Box row.
 * The date column is a fixed 3rem (48px in Figma), the same on both sizes; only this
 * component uses it, like the Date box widths.
 */
type CommonProps = {
  /** CMS: name */
  name: ReactNode;
  /** Desktop: place · area (events) or frequency · place (groups). Mobile: adds kind or angle. */
  meta: ReactNode;
  /** The entry's page */
  href: string;
  size?: "desktop" | "mobile";
  selected?: boolean;
};

type DatedProps = CommonProps & {
  /** Date box month ("Dec"): an event's start, a group's next meetup ("Next" when it has none), or "—" */
  dateTop: ReactNode;
  /** Date box day ("12"), "TBA" for a group with no next meetup, or "—" */
  dateMain: ReactNode;
  /** CMS: angle. Desktop only. */
  tag?: ReactNode;
  kind?: undefined;
};

type KindProps = CommonProps & {
  /** CMS: kind, in place of the date column: "Conference", "Meetup" */
  kind: string;
};

export type ListRowProps = DatedProps | KindProps;

export function ListRow(props: ListRowProps) {
  const { name, meta, href, size = "desktop", selected = false } = props;
  const padding = size === "desktop" ? "px-small py-xxsmall" : "p-xxsmall";
  return (
    <Link
      href={href}
      aria-current={selected ? "page" : undefined}
      className={`relative flex items-start gap-xxsmall border-b-default border-border-primary text-text-primary no-underline hover:bg-background-primary hover:pattern-hatch hover:theme-inverse ${padding} ${selected ? "bg-background-secondary" : ""}`}
    >
      {props.kind === undefined ? (
        <>
          <div className="flex w-[3rem] shrink-0 flex-col gap-xxtiny">
            <span className="font-heading text-label uppercase text-accent-primary">{props.dateTop}</span>
            <span className="font-heading text-h5">{props.dateMain}</span>
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-xxtiny">
            <span className="font-body text-regular font-(--font-weight--bold)">{name}</span>
            <span className="font-body text-small text-text-secondary">{meta}</span>
            {size === "desktop" && props.tag && <Tag text={props.tag} />}
          </div>
        </>
      ) : (
        <div className="flex min-w-0 flex-1 flex-col gap-xxtiny">
          <span className="font-heading text-label uppercase text-accent-primary">{props.kind}</span>
          <span className="font-heading text-h6 break-words">{name}</span>
          <span className="font-body text-small text-text-secondary">{meta}</span>
        </div>
      )}
      {selected && (
        <span
          aria-hidden="true"
          className="absolute top-0 -bottom-(--_sizes---border-width--default) left-0 w-[calc(var(--_sizes---border-width--default)*3)] bg-accent-primary"
        />
      )}
    </Link>
  );
}
