import { IndexRow, type IndexRowProps } from "./IndexRow";

/**
 * Hero index: the guide's contents, one Index row per content type. Desktop only in Figma;
 * the page decides whether to render it on mobile.
 * Figma: Hero cell, Cell=Index. Webflow: Hero > Hero index (`hero-index_component`).
 */
export type HeroIndexProps = {
  label?: string;
  rows: IndexRowProps[];
};

export function HeroIndex({ label = "Index", rows }: HeroIndexProps) {
  return (
    <nav
      aria-label={label}
      className="flex h-full flex-col bg-background-primary"
    >
      <p className="px-small pt-xxsmall pb-tiny shorter:py-xtiny font-heading text-label uppercase text-text-secondary">
        {label}
      </p>
      {rows.map((row) => (
        <IndexRow key={row.href + String(row.title)} {...row} fill />
      ))}
    </nav>
  );
}
