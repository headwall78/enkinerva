import type { ReactNode } from "react";

/**
 * Callout: a highlighted statement, not a link.
 * Figma: Components (cauliflower) > Callout (10322:6800).
 *
 * Text is a company's whyListed or a resource's testedNote. Deep Teal (the default) and Peach are
 * colour blocks (decision 0004); Peach is the loudest, so keep it to one standout statement per
 * view. Foreground is the quiet one, for a field note among the page's text: green eyebrow and no
 * border, as on "Resources / Detail / Desktop" (10403:10564). Line breaks in the text are kept.
 */
export type CalloutProps = {
  /** Fixed copy, e.g. "Why it's listed" */
  eyebrow: ReactNode;
  /** CMS: whyListed, testedNote */
  text: ReactNode;
  tone?: "deep-teal" | "peach" | "foreground";
};

const toneClasses = {
  "deep-teal": "border-default border-border-primary bg-background-alternate text-text-primary",
  peach: "border-default border-border-primary bg-accent-alternate text-background-primary",
  foreground: "bg-background-secondary text-text-primary",
} as const;

export function Callout({ eyebrow, text, tone = "deep-teal" }: CalloutProps) {
  return (
    <aside
      className={`flex flex-col gap-tiny p-small break-words ${toneClasses[tone]}`}
    >
      <p className={`font-heading text-label uppercase ${tone === "foreground" ? "text-accent-primary" : ""}`}>{eyebrow}</p>
      <p className="font-heading text-h5 whitespace-pre-line">{text}</p>
    </aside>
  );
}
