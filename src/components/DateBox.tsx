import type { ReactNode } from "react";

/**
 * Date box: the left block of a Box row.
 * Figma: Components (cauliflower) > Date box. Webflow: Atoms > Date box (`date-box_component`).
 *
 * Widths (72px mobile, 112px desktop) are fixed values on purpose: only this component uses
 * them (Roy, 2026-12-07, see docs/token-mapping.md).
 */
export type DateBoxProps = {
  /** Month (startDate), weekday or kind */
  top: ReactNode;
  /** Day number, or index when undated */
  main: ReactNode;
  /** Peach fill for the single next or featured item in a list */
  highlight?: boolean;
};

export function DateBox({ top, main, highlight = false }: DateBoxProps) {
  return (
    <div
      className={`flex w-[4.5rem] shrink-0 flex-col items-center justify-center gap-xxxtiny self-stretch border-r-default py-tiny md:w-[7rem] md:py-xxsmall ${highlight ? "border-border-accent-alternate bg-accent-alternate frame-accent-alternate" : "border-border-primary"}`}
    >
      <div
        className={`font-heading text-label uppercase ${highlight ? "text-background-primary" : "text-accent-primary"}`}
      >
        {top}
      </div>
      <div
        className={`font-heading text-h5 md:text-h4 ${highlight ? "text-background-primary" : "text-text-primary"}`}
      >
        {main}
      </div>
    </div>
  );
}
