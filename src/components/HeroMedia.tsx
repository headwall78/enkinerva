import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Hero media: an image cell or a pattern cell, each with a label tab.
 * Figma: Hero cell, Cell=Image and Cell=Pattern, plus the Accent tile (Green medium) used
 * for Pattern 02. Webflow: Hero > Hero media (`hero-media_component`, variants Image,
 * Pattern and Accent).
 *
 * - image: X placeholder until real images exist; tab bottom-left.
 * - pattern: Peach with "/" lines; tab top-left.
 * - accent: navy with green "\" lines; tab top-left.
 * - note: an optional Peach tab in the top-right corner ("Field note Nº 1").
 */
export type HeroMediaProps = {
  label: ReactNode;
  /** Shorter label for mobile cells (Figma: "Image 01" vs "Image 01 · portrait 3:4") */
  mobileLabel?: ReactNode;
  /** Optional Peach tab, top right */
  note?: ReactNode;
  variant?: "image" | "pattern" | "accent";
};

const variantClasses = {
  image:
    "justify-end bg-background-secondary pattern-image-placeholder pb-tiny pl-tiny md:p-xxsmall",
  pattern: "justify-start bg-accent-alternate pattern-lines-up pt-tiny pl-tiny md:p-xxsmall",
  accent: "justify-start bg-background-primary pattern-accent-lines pt-tiny pl-tiny md:p-xxsmall",
} as const;

export function HeroMedia({ label, mobileLabel, note, variant = "image" }: HeroMediaProps) {
  return (
    <div
      className={`relative flex h-full flex-col items-start overflow-hidden ${variantClasses[variant]}`}
    >
      {mobileLabel ? (
        <>
          <span className="flex md:hidden">
            <LabelTab text={mobileLabel} />
          </span>
          <span className="hidden md:flex">
            <LabelTab text={label} />
          </span>
        </>
      ) : (
        <LabelTab text={label} />
      )}
      {note && (
        <span className="absolute top-tiny right-tiny flex md:top-xxsmall md:right-xxsmall">
          <LabelTab text={note} variant="peach" />
        </span>
      )}
    </div>
  );
}
