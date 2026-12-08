import type { ReactNode } from "react";

/**
 * Tag: chips and tags.
 * Figma: Components (cauliflower) > Tag. Webflow: Atoms > Tag (`tag_component`).
 *
 * - outline: topic, angle and kind tags. Hover inverts (Theme mode Inverse).
 * - active: an applied filter; shows the remove ×.
 * - selected: the chosen kind chip.
 */
export type TagProps = {
  /** CMS: a topics name, angle or kind */
  text: ReactNode;
  variant?: "outline" | "active" | "selected";
};

// Hover always switches to the Inverse mode; each variant says which background it gets
// there. Selected keeps reading its own pair (Text/primary fill, Background/primary text),
// so on hover it becomes a navy chip with cream text instead of cream on cream.
const variantClasses = {
  outline: "border-border-primary text-text-primary hover:bg-background-primary",
  active: "border-accent-primary text-accent-primary hover:bg-background-primary",
  selected: "bg-text-primary border-text-primary text-background-primary hover:bg-text-primary hover:border-background-primary",
} as const;

export function Tag({ text, variant = "outline" }: TagProps) {
  return (
    <span
      className={`inline-flex items-center gap-xtiny border-default px-xtiny py-xxtiny font-heading text-label uppercase hover:theme-inverse ${variantClasses[variant]}`}
    >
      <span>{text}</span>
      {variant === "active" && <span aria-hidden="true">×</span>}
    </span>
  );
}
