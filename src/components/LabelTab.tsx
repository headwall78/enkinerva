import type { ReactNode } from "react";

/**
 * Label tab: the small caption plate on hero cells and the scroll strip.
 * Figma: Hero cell > Label tab. Webflow: Atoms > Label tab (`label-tab_component`,
 * variants Background and Peach).
 *
 * It hugs its text and never wraps; it sits at the start of its parent's cross axis.
 */
export type LabelTabProps = {
  text: ReactNode;
  variant?: "background" | "peach";
};

const variantClasses = {
  background: "bg-background-primary text-text-primary",
  peach: "bg-accent-alternate text-background-primary",
} as const;

export function LabelTab({ text, variant = "background" }: LabelTabProps) {
  return (
    <span
      className={`inline-block self-start whitespace-nowrap px-tiny py-xxtiny font-heading text-label uppercase ${variantClasses[variant]}`}
    >
      {text}
    </span>
  );
}
