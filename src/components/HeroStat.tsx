import type { ReactNode } from "react";

/**
 * Hero stat: one live figure (Next 30 days · 12 · upcoming events).
 * Figma: Hero cell, Cell=Stat. Webflow: Hero > Hero stat (`hero-stat_component`).
 */
export type HeroStatProps = {
  label: ReactNode;
  /** A live count, e.g. events in the next 30 days */
  value: ReactNode;
  caption: ReactNode;
};

export function HeroStat({ label, value, caption }: HeroStatProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-xxsmall bg-background-alternate p-xxsmall text-text-primary lg:p-small">
      <p className="font-heading text-label uppercase">{label}</p>
      <div className="flex flex-col gap-xxtiny">
        <p className="font-heading text-h5 lg:text-h2">{value}</p>
        <p className="font-body text-small">{caption}</p>
      </div>
    </div>
  );
}
