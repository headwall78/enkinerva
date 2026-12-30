import type { ReactNode } from "react";

/**
 * Detail header: top of every detail page (events now; groups, places and the rest later).
 * Figma: Components (cauliflower) > Detail header (10326:6923).
 *
 * Breadcrumb = collection / kind, title = name, summary = summary. Figma also shows the page's
 * address in cream on the right; it repeated the breadcrumb, so it's gone (Roy, 2026-12-29).
 * The summary is capped at 60ch: 720px in Figma, which is 60 characters of the 20px monospace
 * body face (each glyph is 0.6em wide). Measured in characters, the cap keeps the same line
 * length on mobile, where the type tokens shrink.
 */
export type DetailHeaderProps = {
  breadcrumb: ReactNode;
  title: ReactNode;
  summary?: ReactNode;
};

export function DetailHeader({ breadcrumb, title, summary }: DetailHeaderProps) {
  return (
    <header className="flex flex-col gap-medium">
      <p className="font-heading text-label uppercase break-words text-accent-primary">{breadcrumb}</p>
      <div className="flex flex-col gap-xxsmall text-text-primary">
        <h1 className="font-heading text-h2 break-words">{title}</h1>
        {summary && <p className="max-w-[60ch] font-body text-large">{summary}</p>}
      </div>
    </header>
  );
}
