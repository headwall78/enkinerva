"use client";

/**
 * An inline script that runs while the page is being read, before React loads. On the client it
 * renders as inert text/plain, so React doesn't warn about rendering a <script> and nothing runs
 * twice. From Next.js's "Preventing flash before hydration" guide.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
