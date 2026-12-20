/**
 * No matches: what a list shows when search (or a chip) leaves nothing, with a way back.
 * Written in the site's voice, never a bare "No results" (roy-design-taste).
 */
export type NoMatchesProps = {
  /** "Nothing matches “motion”." */
  heading: string;
  /** "Search looks at event names and summaries." */
  hint: string;
  onClear: () => void;
  /** Padding that matches the list's header */
  gutter: string;
};

export function NoMatches({ heading, hint, onClear, gutter }: NoMatchesProps) {
  return (
    <div className={`flex flex-col items-start gap-xxsmall ${gutter}`}>
      <p className="font-heading text-h6 text-text-primary">{heading}</p>
      <p className="font-body text-small text-text-secondary">{hint}</p>
      <button
        type="button"
        onClick={onClear}
        className="cursor-pointer border-divider border-button-secondary-text bg-button-secondary-background px-xxsmall py-xtiny font-body text-regular text-button-secondary-text hover:bg-button-secondary-background-hover"
      >
        Clear search
      </button>
    </div>
  );
}
