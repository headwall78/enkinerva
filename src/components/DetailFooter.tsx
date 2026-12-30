import { externalLinkProps } from "@/lib/external-link";
import { NewTabNote } from "./NewTabNote";

/**
 * Detail footer: end of every detail page.
 * Figma: Components (cauliflower) > Detail footer (10326:6987).
 *
 * Last checked = lastChecked. Official site links to website and is hidden when there is none.
 * Report a change will open the change form; that form doesn't exist yet, so the link is left
 * out until it does rather than pointing nowhere.
 */
export type DetailFooterProps = {
  /** Already formatted, e.g. "Dec 1, 2026" */
  lastChecked?: string;
  website?: string | null;
  reportHref?: string;
};

export function DetailFooter({ lastChecked, website, reportHref }: DetailFooterProps) {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-small gap-y-tiny border-t-default border-border-primary pt-small font-heading text-label uppercase">
      <p className="text-text-secondary">
        {lastChecked ? `Last checked ${lastChecked}` : "Not checked yet"}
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
