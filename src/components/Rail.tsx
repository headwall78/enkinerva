import Link from "next/link";
import type { NavItem } from "./NavItem";
import { Icon } from "./Icon";

/**
 * Rail: desktop navigation down the left of collection and detail pages.
 * Figma: Components (cauliflower) > Rail (10326:6768) and Rail item (10319:6725).
 *
 * Sections at the top, Search and About at the bottom, and the pattern panel with the
 * vertical wordmark filling the height between them. It stretches with the page, like the
 * Figma frames, so Search and About sit at the end of the content.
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
      className="hidden w-(--_sizes---shell--rail-width) shrink-0 flex-col border-r-default border-border-primary bg-background-primary md:flex"
    >
      <ul className="flex flex-col">
        {sections.map((item) => (
          <RailItem key={item.id} item={item} selected={item.id === selected} />
        ))}
      </ul>
      {/* Pattern panel: fills the leftover height; the wordmark sits on a solid tab. */}
      <div
        aria-hidden="true"
        className="flex min-h-xlarge flex-1 items-center justify-center overflow-hidden pattern-rail"
      >
        <span className="bg-background-primary px-xtiny py-xxsmall font-heading text-h4 text-text-primary [writing-mode:vertical-rl]">
          enkinerva
        </span>
      </div>
      <ul className="flex flex-col border-t-default border-border-primary">
        {utilities.map((item) => (
          <RailItem key={item.id} item={item} selected={item.id === selected} />
        ))}
      </ul>
    </nav>
  );
}
