import Link from "next/link";
import type { NavItem } from "./NavItem";
import { Icon } from "./Icon";

/**
 * Rail: desktop navigation down the left of collection and detail pages.
 * Figma: Components (cauliflower) > Rail (10326:6768) and Rail item (10319:6725).
 *
 * Sections at the top, About at the bottom, and the pattern panel with the vertical wordmark
 * filling the height between them. Search moved to the top bar (Roy, 2026-12-19).
 *
 * Scrolling: the rail is one screen tall (the window minus the top bar) and sticks under the
 * top bar while the page scrolls, so About is always in view. When the page reaches its end,
 * the rail scrolls away with it and the footer comes up. The column itself still runs the
 * full height of the page, so its right border never stops short.
 *
 * Rail item states:
 * - selected (current collection): Foreground fill and the 6px green bar; aria-current="true"
 *   (the current section, not necessarily the current page).
 * - hover: cream inversion (Inverse mode) with the hatch lines, like Box row hover.
 * - soon (no page yet): dimmed, "Soon" under the label, not a link.
 */
export type RailProps = {
  sections: NavItem[];
  utilities: NavItem[];
  /** id of the current collection */
  selected?: string;
};

function RailItem({ item, selected }: { item: NavItem; selected: boolean }) {
  const base =
    "relative flex flex-col items-center gap-xtiny border-b-default border-border-primary px-xtiny py-xxsmall font-heading text-label-small uppercase";

  if (!item.href) {
    return (
      <li className={`${base} text-text-secondary`}>
        {item.icon && <Icon name={item.icon} className="opacity-60" />}
        <span className="opacity-60">{item.label}</span>
        <span className="text-accent-primary">Soon</span>
      </li>
    );
  }

  return (
    <li className="contents">
      <Link
        href={item.href}
        aria-current={selected ? "true" : undefined}
        className={`${base} text-text-primary no-underline hover:bg-background-primary hover:pattern-hatch hover:theme-inverse ${selected ? "bg-background-secondary" : ""}`}
      >
        {item.icon && <Icon name={item.icon} />}
        <span>{item.label}</span>
        {/* Selected bar: 6px, three border widths. Runs over the item's bottom rule like Figma. */}
        {selected && (
          <span
            aria-hidden="true"
            className="absolute top-0 -bottom-(--_sizes---border-width--default) left-0 w-[calc(var(--_sizes---border-width--default)*3)] bg-accent-primary"
          />
        )}
      </Link>
    </li>
  );
}

export function Rail({ sections, utilities, selected }: RailProps) {
  return (
    <nav
      aria-label="Sections"
      className="hidden w-(--_sizes---shell--rail-width) shrink-0 border-r-default border-border-primary bg-background-primary lg:block"
    >
      {/* overflow-y-auto only matters on very short windows, where the items outgrow the rail. */}
      <div className="sticky top-(--_sizes---shell--top-bar-height) flex h-(--shell-pane-height) flex-col overflow-y-auto">
        <ul className="flex flex-col">
          {sections.map((item) => (
            <RailItem key={item.id} item={item} selected={item.id === selected} />
          ))}
        </ul>
        {/* Pattern panel: fills the leftover height; the wordmark sits on a solid tab. On short
            windows the panel is shorter than the wordmark, so only the lines show (globals.css,
            rail-panel), rather than a cropped word. The writing mode turns the padding too: px is
            the ends of the word, py its sides (Roy, 2026-12-29: narrower sides, longer ends). */}
        <div
          aria-hidden="true"
          className="rail-panel flex min-h-xlarge flex-1 items-center justify-center overflow-hidden pattern-rail"
        >
          <span className="rail-wordmark bg-background-primary px-tiny py-xxtiny font-heading text-h4 text-text-primary [writing-mode:vertical-rl]">
            enkinerva
          </span>
        </div>
        <ul className="flex flex-col border-t-default border-border-primary">
          {utilities.map((item) => (
            <RailItem key={item.id} item={item} selected={item.id === selected} />
          ))}
        </ul>
      </div>
    </nav>
  );
}
