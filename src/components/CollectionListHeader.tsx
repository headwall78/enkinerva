import { Icon } from "./Icon";

/**
 * Collection list header: the top of a list column (desktop) or list page (mobile).
 * Figma: the header of "List column" (10334:6960) and of "Events / List / Mobile" (10340:8170).
 *
 * - column: "01 / Collection" eyebrow, H4 title with the count, a one-line description, search.
 *   An h2, since the page beside it has its own h1.
 * - page: H5 title with the count, then search. The h1 of the mobile list page.
 *
 * The search field narrows the list as you type; the parent list holds the query.
 */
export type CollectionListHeaderProps = {
  variant: "column" | "page";
  /** "01 / Collection" */
  eyebrow: string;
  title: string;
  /** "4 upcoming", "6 groups" */
  countLabel: string;
  /** Column only: "Big, well-announced events only. Reviewed weekly." */
  description: string;
  /** "Search events": the field's label and placeholder */
  searchLabel: string;
  query: string;
  onQueryChange: (value: string) => void;
  /** Leave the search out when the list is empty */
  showSearch: boolean;
};

export function CollectionListHeader({
  variant,
  eyebrow,
  title,
  countLabel,
  description,
  searchLabel,
  query,
  onQueryChange,
  showSearch,
}: CollectionListHeaderProps) {
  const isColumn = variant === "column";
  const Heading = isColumn ? "h2" : "h1";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  return (
    <header
      className={`flex flex-col gap-xxsmall ${gutter} ${isColumn ? "border-b-default border-border-primary" : ""}`}
    >
      {isColumn && <p className="font-heading text-label uppercase text-text-secondary">{eyebrow}</p>}
      <div className="flex items-center justify-between gap-xxsmall">
        <Heading className={`font-heading text-text-primary ${isColumn ? "text-h4" : "text-h5"}`}>
          {title}
        </Heading>
        <p className="font-heading text-label uppercase text-accent-primary">{countLabel}</p>
      </div>
      {isColumn && <p className="font-body text-small text-text-secondary">{description}</p>}
      {showSearch && (
        <label className="flex items-center gap-xtiny border-default border-border-primary px-xxsmall py-xtiny text-text-primary focus-within:border-accent-primary">
          <Icon name="search" />
          <span className="sr-only">{searchLabel}</span>
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={searchLabel}
            className="min-w-0 flex-1 bg-transparent font-body text-small text-text-primary outline-none placeholder:text-text-secondary"
          />
        </label>
      )}
    </header>
  );
}
