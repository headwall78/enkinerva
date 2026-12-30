import { externalLinkProps } from "@/lib/external-link";
import { NewTabNote } from "./NewTabNote";

/**
 * Detail footer: end of every detail page.
 * Figma: Components (cauliflower) > Detail footer (10326:6987).
 *
 * Last checked = lastChecked. Thanks to = thanksTo, which Roy fills in when someone who suggested
 * or corrected the entry ticked "Mention me"; it isn't in Figma. Official site links to website and is hidden when there is none.
 * Report a change opens the form for this entry.
 */
export type DetailFooterProps = {
  /** Already formatted, e.g. "Dec 1, 2026" */
  lastChecked?: string;
  /** Who to credit, as they typed their name */
  thanksTo?: string | null;
  website?: string | null;
  reportHref?: string;
};

export function DetailFooter({ lastChecked, thanksTo, website, reportHref }: DetailFooterProps) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-small gap-y-tiny border-t-default border-border-primary pt-small font-heading text-label uppercase">
      <p className="min-w-0 break-words text-text-secondary">
        {lastChecked ? `Last checked ${lastChecked}` : "Not checked yet"}
        {thanksTo && ` · Thanks to ${thanksTo}`}
      </p>
      {(website || reportHref) && (
        <div className="flex flex-wrap gap-small text-text-primary">
          {website && (
            <a href={website} {...externalLinkProps(website)} className="no-underline hover:underline">
              Official site <span aria-hidden="true">↗</span>
              <NewTabNote href={website} />
            </a>
          )}
          {reportHref && (
            <a href={reportHref} className="no-underline hover:underline">
              Report a change <span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      )}
    </footer>
  );
}
