import type { ReactNode } from "react";

/**
 * Detail header: top of every detail page (events now; groups, places and the rest later).
 * Figma: Components (cauliflower) > Detail header (10326:6923).
 *
 * Breadcrumb = collection / kind, path = the page's own URL, title = name, summary = summary.
 * The summary is capped at 60ch: 720px in Figma, which is 60 characters of the 20px monospace
 * body face (each glyph is 0.6em wide). Measured in characters, the cap keeps the same line
 * length on mobile, where the type tokens shrink.
 */
export type DetailHeaderProps = {
  breadcrumb: ReactNode;
  path: string;
  title: ReactNode;
  summary?: ReactNode;
};

export function DetailHeader({ breadcrumb, path, title, summary }: DetailHeaderProps) {
  return (
    <header className="flex flex-col gap-medium">
      <div className="flex flex-wrap items-start justify-between gap-x-xxsmall gap-y-xxtiny font-heading text-label uppercase">
        <p className="text-accent-primary">{breadcrumb}</p>
        <p className="min-w-0 break-all text-text-secondary">{path}</p>
      </div>
      <div className="flex flex-col gap-xxsmall text-text-primary">
        <h1 className="font-heading text-h2 break-words">{title}</h1>
        {summary && <p className="max-w-[60ch] font-body text-large">{summary}</p>}
      </div>
    </header>
  );
}
