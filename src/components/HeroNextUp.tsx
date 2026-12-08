import type { ReactNode } from "react";

/**
 * Hero next up: the landing hero cell for the next event.
 * Figma: Components (cauliflower) > Hero cell, Cell=Next up (split out, see decision 0005).
 * Webflow: Hero > Hero next up (`hero-next_component`).
 *
 * Mobile: a one-line strip (dot, NEXT UP · date, title, arrow).
 * Desktop (md and up): the tall cell, filling its grid cell; the grid's 2px gaps draw the rules.
 * Same elements in both; only the layout changes.
 */
export type HeroNextUpProps = {
  /** Event startDate, short (Dec 12) */
  date: ReactNode;
  /** Event name */
  title: ReactNode;
  /** Venue · area (desktop only) */
  meta: ReactNode;
  /** The event's page */
  href: string;
  /** Desktop only; the arrow is part of the component */
  linkText?: ReactNode;
};

export function HeroNextUp({ date, title, meta, href, linkText = "View event" }: HeroNextUpProps) {
  return (
    <a
      href={href}
      className="flex items-center gap-xtiny bg-background-primary px-xxsmall py-tiny text-text-primary no-underline md:h-full md:flex-col md:items-stretch md:justify-between md:gap-none md:p-small"
    >
      <div className="flex min-w-0 flex-1 items-center gap-xtiny md:flex-none md:flex-col md:items-stretch md:gap-tiny">
        <div className="flex shrink-0 items-center gap-xtiny font-heading text-label uppercase text-accent-primary">
          <span aria-hidden="true" className="size-xtiny shrink-0 rounded-full bg-accent-primary" />
          <span>Next up</span>
          <span aria-hidden="true" className="md:hidden">
            ·
          </span>
        </div>
        <div className="shrink-0 font-heading text-label uppercase text-accent-primary md:text-h2 md:normal-case md:text-text-primary">
          {date}
        </div>
        <div className="min-w-0 truncate font-heading text-h6 md:whitespace-normal md:text-h5">
          {title}
        </div>
        <div className="hidden font-body text-small text-text-secondary md:block">{meta}</div>
      </div>
      <div className="flex shrink-0 gap-xxtiny font-heading text-label uppercase">
        <span className="hidden md:block">{linkText}</span>
        <span aria-hidden="true">→</span>
      </div>
    </a>
  );
}
