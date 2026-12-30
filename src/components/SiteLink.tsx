import Link from "next/link";
import type { ReactNode } from "react";
import { externalLinkProps, isSitePage } from "@/lib/external-link";
import { NewTabNote } from "./NewTabNote";

/**
 * A link that opens the right way for its address, so no component decides for itself:
 * - a page of this site: without a reload, so Back returns to the page as it was;
 * - a file (calendar.ics), a section (#top) or an app (webcal:): a plain link;
 * - another site: a new tab, and screen readers are told.
 */
export type SiteLinkProps = {
  href: string;
  className?: string;
  children: ReactNode;
  /** Runs when a page of this site opens in this tab. Client components only. */
  onNavigate?: () => void;
};

export function SiteLink({ href, className, children, onNavigate }: SiteLinkProps) {
  if (isSitePage(href)) {
    return (
      <Link href={href} className={className} onNavigate={onNavigate}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} {...externalLinkProps(href)} className={className}>
      {children}
      <NewTabNote href={href} />
    </a>
  );
}
