import Link from "next/link";
import { searchHref, suggestHref } from "@/lib/nav";
import type { EntryKind } from "@/lib/submission";
import { ArrowText } from "./Arrow";

/**
 * No matches: what a list shows when search (or a chip) leaves nothing: look in the other
 * collections, go back, or suggest what's missing. Figma: Design > "Empty / No search results /
 * Desktop" (10403:11015).
 * Written in the site's voice, never a bare "No results" (roy-design-taste).
 */
export type NoMatchesProps = {
  /** "Nothing matches “motion”." */
  heading: string;
  /** "Search looks at event names and summaries." */
  hint: string;
  onClear: () => void;
  /** In a collection's list, the words typed: "Search all collections" carries them over */
  searched?: string;
  /** What this list holds: the Suggest form opens with it picked. Left out for the whole guide. */
  kind?: EntryKind;
  /** Padding that matches the list's header */
  gutter: string;
};

const smallButton =
  "border-divider border-button-secondary-text bg-button-secondary-background px-xxsmall py-xtiny font-body text-regular text-button-secondary-text hover:bg-button-secondary-background-hover focus-visible:focus-ring";

export function NoMatches({ heading, hint, onClear, searched, kind, gutter }: NoMatchesProps) {
  return (
    <div className={`flex flex-col items-start gap-xxsmall ${gutter}`}>
      <p className="font-heading text-h6 wrap-anywhere text-text-primary">{heading}</p>
      <p className="font-body text-small text-text-secondary">{hint}</p>
      <div className="flex flex-wrap gap-xtiny">
        {searched?.trim() && (
          <Link href={searchHref(searched)} className={`${smallButton} no-underline`}>
            Search all collections
          </Link>
        )}
        <button type="button" onClick={onClear} className={`${smallButton} cursor-pointer`}>
          Clear{searched?.trim() ? <span className="sr-only"> search</span> : " search"}
        </button>
      </div>
      <Link
        href={suggestHref(kind)}
        className="font-heading text-label uppercase text-text-primary no-underline hover:underline"
      >
        <ArrowText>Know one we’re missing? Suggest an entry</ArrowText>
      </Link>
    </div>
  );
}
