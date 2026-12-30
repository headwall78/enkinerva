/** True for web addresses on another site. This site's own links are always relative. */
export function isExternal(href: string | null | undefined): boolean {
  return /^https?:\/\//i.test(href ?? "");
}

/** Spread onto a link: other sites open in a new tab, everything else stays in this one. */
export function externalLinkProps(href: string | null | undefined): { target?: "_blank"; rel?: string } {
  return isExternal(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
}
