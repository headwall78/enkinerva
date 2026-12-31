import type { ReactNode } from "react";
import { Arrow } from "./Arrow";
import { SiteLink } from "./SiteLink";

/**
 * Hero next up: the landing hero cell for the next event.
 * Figma: Components (cauliflower) > Hero cell, Cell=Next up (split out, see decision 0005).
 * Webflow: Hero > Hero next up (`hero-next_component`).
 *
 * Mobile: a one-line strip (dot, NEXT UP · date, title, arrow).
 * Desktop (lg and up): the tall cell, filling its grid cell; the grid's 2px gaps draw the rules.
 * Same elements in both; only the layout changes.
 * The desktop cell takes the height the hero gives it and fits its text to that (`next-up` in
 * globals.css), so a long event name never makes the hero taller than the window.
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
    <SiteLink
      href={href}
      className="next-up flex items-center gap-xtiny bg-background-primary px-xxsmall py-tiny text-text-primary no-underline lg:h-full lg:flex-col lg:items-stretch lg:justify-between lg:gap-none lg:p-small shorter:py-xxsmall"
    >
      <div className="next-up-text flex min-w-0 flex-1 items-center gap-xtiny lg:flex-none lg:flex-col lg:items-stretch next-up-roomy:gap-tiny">
        <div className="flex shrink-0 items-center gap-xtiny font-heading text-label uppercase text-accent-primary">
          <span aria-hidden="true" className="size-xtiny shrink-0 rounded-full bg-accent-primary" />
          <span>Next up</span>
          <span aria-hidden="true" className="lg:hidden">
            ·
          </span>
        </div>
        <div className="shrink-0 font-heading text-label uppercase text-accent-primary lg:text-h4 lg:whitespace-nowrap lg:normal-case lg:text-text-primary next-up-big-date:text-h2">
          {date}
        </div>
        <div className="min-w-0 truncate font-heading text-h6 lg:line-clamp-(--title-lines) lg:whitespace-normal next-up-roomy:text-h5">
          {title}
        </div>
        <div className="hidden font-body text-small text-text-secondary lg:line-clamp-(--meta-lines)">{meta}</div>
      </div>
      <div className="flex shrink-0 items-center gap-xxtiny font-heading text-label uppercase">
        <span className="hidden lg:block">{linkText}</span>
        <Arrow />
      </div>
    </SiteLink>
  );
}
