/** True for web addresses on another site. This site's own links are always relative. */
export function isExternal(href: string | null | undefined): boolean {
  return /^https?:\/\//i.test(href ?? "");
}

/** Spread onto a link: other sites open in a new tab, everything else stays in this one. */
export function externalLinkProps(href: string | null | undefined): { target?: "_blank"; rel?: string } {
  return isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}

/**
 * True for a page of this site, which opens without a reload. False for a file (an address ending
 * in an extension, like /events/a/calendar.ics): Next's Link would open the download as a page.
 */
export function isSitePage(href: string | null | undefined): href is string {
  if (!href || !/^\/(?!\/)/.test(href)) return false;
  const [path] = href.split(/[?#]/);
  return !/\.[a-z0-9]+$/i.test(path);
}
