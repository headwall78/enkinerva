import type { ReactNode } from "react";

/**
 * Hero stat: one live figure (This month · 12 · events in the guide).
 * Figma: Hero cell, Cell=Stat. Webflow: Hero > Hero stat (`hero-stat_component`).
 */
export type HeroStatProps = {
  label: ReactNode;
  /** A live count, e.g. events this month */
  value: ReactNode;
  caption: ReactNode;
};

export function HeroStat({ label, value, caption }: HeroStatProps) {
  return (
    <div className="flex h-full flex-col justify-between gap-xxsmall bg-background-alternate p-xxsmall text-text-primary md:p-small">
      <p className="font-heading text-label uppercase">{label}</p>
      <div className="flex flex-col gap-xxtiny">
        <p className="font-heading text-h5 md:text-h2">{value}</p>
        <p className="font-body text-small">{caption}</p>
      </div>
    </div>
  );
}
