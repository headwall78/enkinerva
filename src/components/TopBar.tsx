import Link from "next/link";
/**
 * Top bar: desktop header on every page.
 * Figma: Components (cauliflower) > Top bar (10326:6760).
 *
 * Brand and status sit on solid tabs over the line pattern, so text never sits on lines.
 * Status is the site-level lastChecked. Hidden below md, where the Mobile header takes over.
 */
export type TopBarProps = {
  /** "Dec 1": the latest lastChecked of any entry */
  lastChecked?: string;
};

export function TopBar({ lastChecked }: TopBarProps) {
  return (
    <header className="hidden h-(--_sizes---shell--top-bar-height) items-center justify-between gap-small border-b-default border-border-primary bg-background-primary pattern-top-bar px-small md:flex">
      <Link
        href="/"
        className="flex min-w-0 items-center gap-xxsmall bg-background-primary px-tiny py-xxtiny no-underline"
      >
        <span className="font-heading text-h6 text-text-primary">enkinerva</span>
        <span className="truncate font-heading text-label uppercase text-accent-primary">
          Bay Area field guide / design engineering
        </span>
      </Link>
      <p className="flex shrink-0 items-center gap-xtiny bg-background-primary px-tiny py-xxtiny font-body text-small text-text-secondary">
        <span aria-hidden="true" className="size-xtiny rounded-full bg-accent-primary" />
        {lastChecked ? `Updated weekly · last checked ${lastChecked}` : "Updated weekly"}
      </p>
    </header>
  );
}
