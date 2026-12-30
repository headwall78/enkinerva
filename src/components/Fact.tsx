import type { ReactNode } from "react";

/**
 * Fact: one data-model field in the Facts grid (label above, value below).
 * Figma: Components (cauliflower) > Fact, Content=Filled / Empty (10489:10357).
 *
 * Empty (no value): the cell keeps its size and shows the Hairline accent tile instead of a
 * blank or a dash (Roy, 2026-12-06), so the grid stays even. The label and a dash are still
 * laid out, invisibly, so an empty cell is exactly as tall as a filled one; screen readers get
 * "Not listed" instead.
 *
 * Tones are the two colour blocks the design allows in the grid: Deep Teal (Date) and Peach
 * (Last checked). An empty cell always shows the tile, whatever its tone.
 *
 * Renders a <div> holding a <dt>/<dd> pair, so place it inside a <dl> (FactsGrid does).
 */
export type FactProps = {
  label: ReactNode;
  /** Empty string, null or undefined shows the Empty state */
  value?: ReactNode;
  tone?: "default" | "alternate" | "peach";
};

const toneClasses = {
  default: "bg-background-primary",
  alternate: "bg-background-alternate",
  peach: "bg-accent-alternate text-background-primary",
} as const;

export function Fact({ label, value, tone = "default" }: FactProps) {
  const isEmpty = value === undefined || value === null || value === "";

  if (isEmpty) {
    return (
      <div className="relative flex flex-col gap-xtiny bg-background-primary px-small py-xxsmall">
        <dt className="sr-only">{label}</dt>
        <dd className="sr-only">Not listed</dd>
        <div aria-hidden="true" className="invisible flex flex-col gap-xtiny">
          <span className="font-heading text-label uppercase">{label}</span>
          <span className="font-body text-regular">—</span>
        </div>
        <div aria-hidden="true" className="absolute inset-0 pattern-hairline" />
      </div>
    );
  }

  return (
    <div className={`flex min-w-0 flex-col gap-xtiny px-small py-xxsmall ${toneClasses[tone]}`}>
      <dt
        className={`font-heading text-label uppercase ${tone === "peach" ? "" : "text-text-secondary"}`}
      >
        {label}
      </dt>
      <dd className="font-body text-regular break-words">{value}</dd>
    </div>
  );
}

/**
 * Facts grid: eight Facts, 4 columns on desktop, 2 on mobile. The count follows the grid's own
 * width (a container query), not the window's, because the rail and list take 518px of it.
 * Figma: Components (cauliflower) > Facts grid (10326:6986).
 *
 * Figma overlaps the cells by -2px so neighbouring borders merge; here the cells sit on a
 * Border/primary backing and the 2px gaps draw the rules, like the hero grid. Same look, and
 * cells in a row share the tallest height for free.
 */
export function FactsGrid({ children }: { children: ReactNode }) {
  return (
    <div className="@container">
      <dl className="grid grid-cols-2 gap-rule border-default border-border-primary bg-border-primary @xl:grid-cols-4">
        {children}
      </dl>
    </div>
  );
}
