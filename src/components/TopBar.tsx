import Link from "next/link";
import { Icon } from "./Icon";
import type { NavItem } from "./NavItem";

/**
 * Top bar: desktop header on every page.
 * Figma: Components (cauliflower) > Top bar (10326:6760).
 *
 * Brand, status and Search sit on solid tabs over the line pattern, so text never sits on
 * lines. Status is the site-level lastChecked. Hidden below md, where the Mobile header takes
 * over.
 *
 * Stays at the top of the window while the page scrolls (Roy, 2026-12-19), so the rail and
 * list column can stick just under it at a full window's height, and Search is always in
 * reach. Search moved here from the rail; until its page exists it shows as Soon, like the
 * rail's unbuilt sections, and isn't a link.
 */
export type TopBarProps = {
  /** "Dec 1": the latest lastChecked of any entry */
  lastChecked?: string;
  search: NavItem;
};

const tab = "flex items-center gap-xtiny bg-background-primary px-tiny py-xxtiny";

function SearchTab({ item }: { item: NavItem }) {
  const label = "font-heading text-label uppercase";
  if (!item.href) {
    return (
      <span className={`${tab} ${label} text-text-secondary`}>
        {item.icon && <Icon name={item.icon} className="opacity-60" />}
        <span className="opacity-60">{item.label}</span>
        <span className="text-accent-primary">Soon</span>
      </span>
    );
  }
  return (
    <Link
      href={item.href}
      className={`${tab} ${label} text-text-primary no-underline hover:pattern-hatch hover:theme-inverse`}
    >
      {item.icon && <Icon name={item.icon} />}
      <span>{item.label}</span>
    </Link>
  );
}

export function TopBar({ lastChecked, search }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 hidden h-(--_sizes---shell--top-bar-height) items-center justify-between gap-small border-b-default border-border-primary bg-background-primary pattern-top-bar px-small md:flex">
      <Link
        href="/"
        className="flex min-w-0 items-center gap-xxsmall bg-background-primary px-tiny py-xxtiny no-underline"
      >
        <span className="font-heading text-h6 text-text-primary">enkinerva</span>
        <span className="truncate font-heading text-label uppercase text-accent-primary">
          Bay Area field guide / design engineering
        </span>
      </Link>
      <div className="flex shrink-0 items-center gap-xxsmall">
        <p className={`${tab} font-body text-small text-text-secondary`}>
          <span aria-hidden="true" className="size-xtiny rounded-full bg-accent-primary" />
          {lastChecked ? `Updated weekly · last checked ${lastChecked}` : "Updated weekly"}
        </p>
        <SearchTab item={search} />
      </div>
    </header>
  );
}
