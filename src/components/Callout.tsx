import type { ReactNode } from "react";

/**
 * Callout: a highlighted statement, not a link.
 * Figma: Components (cauliflower) > Callout (10322:6800).
 *
 * Text is a company's whyListed (and later a resource's testedNote). Both tones are colour blocks
 * (decision 0004): Deep Teal is the default; Peach is the loudest, so keep it to one standout
 * statement per view.
 */
export type CalloutProps = {
  /** Fixed copy, e.g. "Why it's listed" */
  eyebrow: ReactNode;
  /** CMS: whyListed */
  text: ReactNode;
  tone?: "deep-teal" | "peach";
};

const toneClasses = {
  "deep-teal": "bg-background-alternate text-text-primary",
  peach: "bg-accent-alternate text-background-primary",
} as const;

export function Callout({ eyebrow, text, tone = "deep-teal" }: CalloutProps) {
  return (
    <aside
      className={`flex flex-col gap-tiny border-default border-border-primary p-small break-words ${toneClasses[tone]}`}
    >
      <p className="font-heading text-label uppercase">{eyebrow}</p>
      <p className="font-heading text-h5">{text}</p>
    </aside>
  );
}
