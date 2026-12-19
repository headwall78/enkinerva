import Link from "next/link";
import type { NavItem } from "./NavItem";
import { Icon } from "./Icon";

/**
 * Mobile tab bar: bottom navigation on list pages below md.
 * Figma: Components (cauliflower) > Mobile tab bar (10326:6863) and Tab item (10319:6742).
 *
 * Five sections, icon plus a one-word label. Selected: Foreground fill and a 4px green bar on
 * top (two border widths). No hover: it's a touch control. Sections without a page yet are
 * dimmed and not links, with "coming soon" for screen readers (the rail's Soon rule).
 *
 * Fixed to the bottom of the screen (Roy, 2026-12-19; it was sticky, which left it floating
 * above the footer on short lists). data-mobile-tab-bar pads the body by the bar's height
 * (globals.css), so the footer's last line still scrolls clear of it. The bottom padding is the
 * Figma 24px or the iPhone home indicator's safe area, whichever is larger (needs
 * viewport-fit=cover to report a value).
 */
export type MobileTabBarProps = {
  sections: NavItem[];
  /** id of the current collection */
  selected?: string;
};

export function MobileTabBar({ sections, selected }: MobileTabBarProps) {
  return (
    <nav
      aria-label="Sections"
      data-mobile-tab-bar=""
      className="fixed inset-x-0 bottom-0 z-10 border-t-default border-border-primary bg-background-primary pb-[max(var(--_layout---spacing--small),env(safe-area-inset-bottom))] md:hidden"
    >
      <ul className="flex">
        {sections.map((item) => {
          const isSelected = item.id === selected;
          const inner = (
            <>
              {item.icon && <Icon name={item.icon} />}
              <span>{item.label}</span>
            </>
          );
          const base =
            "relative flex flex-col items-center gap-xxtiny py-xtiny font-heading text-label-small uppercase text-text-primary no-underline";
          return (
            <li key={item.id} className="flex min-w-0 flex-1 flex-col">
              {item.href ? (
                <Link
                  href={item.href}
                  aria-current={isSelected ? "true" : undefined}
                  className={`${base} ${isSelected ? "bg-background-secondary" : ""}`}
                >
                  {inner}
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[calc(var(--_sizes---border-width--default)*2)] bg-accent-primary"
                    />
                  )}
                </Link>
              ) : (
                <span className={`${base} opacity-40`}>
                  {inner}
                  <span className="sr-only">, coming soon</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
