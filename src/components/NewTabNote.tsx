import { isExternal } from "@/lib/external-link";

/** Tells screen readers a link opens a new tab. Goes last inside the link; shows nothing on screen. */
export function NewTabNote({ href }: { href: string | null | undefined }) {
  return isExternal(href) ? <span className="sr-only"> (opens in a new tab)</span> : null;
}
