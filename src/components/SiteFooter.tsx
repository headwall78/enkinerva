import Link from "next/link";
import type { NavItem } from "./NavItem";

/**
 * Site footer: end of every page.
 * Figma: Components (cauliflower) > Footer, Size=Desktop / Mobile (10367:6958). Webflow
 * (planned): `footer_component`.
 *
 * Desktop: poster (wordmark on a tab over green lines) | links | Peach fine tile, then the base
 * row. Mobile: the poster spans the top, links and the tile share the middle row.
 * Cells sit on a Border/primary backing and the 2px gaps draw the rules, like the hero grid.
 *
 * Links run down the columns: 5 per column on desktop (sections, then site pages), 4 on mobile.
 * Pages that don't exist yet show "Soon" and aren't links.
 */
export type SiteFooterProps = {
  sections: NavItem[];
  sitePages: NavItem[];
};

function FooterLink({ item }: { item: NavItem }) {
  if (!item.href) {
    return (
      <li className="flex flex-wrap items-baseline gap-x-xtiny">
        <span className="whitespace-nowrap opacity-60">{item.label}</span>
        <span className="text-label-small text-accent-primary">Soon</span>
      </li>
    );
  }
  return (
    <li>
      {/* 24px tall on phones: the smallest comfortable tap (WCAG 2.5.8). */}
      <Link
        href={item.href}
        className="flex min-h-small w-fit items-center no-underline hover:underline lg:min-h-0"
      >
        {item.label}
      </Link>
    </li>
  );
}

export function SiteFooter({ sections, sitePages }: SiteFooterProps) {
  return (
    <footer className="flex flex-col gap-rule bg-border-primary pt-(--_sizes---border-width--default)">
      <div className="grid grid-cols-[1fr_20%] gap-rule lg:grid-cols-[1fr_auto_10%]">
        {/* Poster */}
        <div className="col-span-2 flex items-center justify-center bg-background-primary pattern-poster py-large lg:col-span-1">
          <p className="bg-background-primary px-xxsmall py-xxtiny font-heading text-h2 text-text-primary lg:px-small">
            enkinerva
          </p>
        </div>
        {/* Links */}
        <nav aria-label="Site" className="bg-background-primary p-xxsmall lg:p-small">
          <ul className="grid grid-flow-col grid-rows-4 gap-x-medium font-heading text-label uppercase text-text-primary lg:grid-rows-5 lg:gap-y-tiny">
            {[...sections, ...sitePages].map((item) => (
              <FooterLink key={`${item.id}-${item.label}`} item={item} />
            ))}
          </ul>
        </nav>
        {/* Accent tile, Peach fine: leftover space, no text */}
        <div aria-hidden="true" className="pattern-peach-fine" />
      </div>
      {/* Slim (Roy, 2026-12-29): the link's 24px tap height sets it. */}
      <div className="flex flex-wrap items-center justify-between gap-x-xtiny bg-background-primary px-xxsmall py-xxtiny font-heading text-label uppercase lg:px-small">
        <p className="text-text-secondary">© 2026 · A Bay Area field guide</p>
        <a href="#top" className="flex min-h-small items-center gap-xtiny text-text-primary no-underline hover:underline">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  );
}
