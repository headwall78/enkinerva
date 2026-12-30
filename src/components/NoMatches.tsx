import Link from "next/link";
import { suggestHref } from "@/lib/nav";
import type { EntryKind } from "@/lib/submission";

/**
 * No matches: what a list shows when search (or a chip) leaves nothing, with a way back and a way
 * to suggest what's missing. Figma: Design > "Empty / No search results / Desktop", last line.
 * Written in the site's voice, never a bare "No results" (roy-design-taste).
 */
export type NoMatchesProps = {
  /** "Nothing matches “motion”." */
  heading: string;
  /** "Search looks at event names and summaries." */
  hint: string;
  onClear: () => void;
  /** What this list holds: the Suggest form opens with it picked. Left out for the whole guide. */
  kind?: EntryKind;
  /** Padding that matches the list's header */
  gutter: string;
};

export function NoMatches({ heading, hint, onClear, kind, gutter }: NoMatchesProps) {
  return (
    <div className={`flex flex-col items-start gap-xxsmall ${gutter}`}>
      <p className="font-heading text-h6 wrap-anywhere text-text-primary">{heading}</p>
      <p className="font-body text-small text-text-secondary">{hint}</p>
      <button
        type="button"
        onClick={onClear}
        className="cursor-pointer border-divider border-button-secondary-text bg-button-secondary-background px-xxsmall py-xtiny font-body text-regular text-button-secondary-text hover:bg-button-secondary-background-hover"
      >
        Clear search
      </button>
      <Link
        href={suggestHref(kind)}
        className="font-heading text-label uppercase text-text-primary no-underline hover:underline"
      >
        Know one we’re missing? Suggest an entry <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
