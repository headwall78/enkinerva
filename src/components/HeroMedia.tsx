import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Hero media: an image cell or a pattern cell, each with a label tab.
 * Figma: Hero cell, Cell=Image and Cell=Pattern, plus the Accent tile (Green medium) used
 * for Pattern 02. Webflow: Hero > Hero media (`hero-media_component`, variants Image,
 * Pattern and Accent).
 *
 * - image: the photo as a halftone, or an X placeholder without one; tab bottom-left.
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
  /** Image variant only: a HalftonePhoto */
  photo?: ReactNode;
  /** The cell the Sutro Tower intro lands on (lib/intro-runtime.ts). One per page. */
  introTarget?: boolean;
};

const variantClasses = {
  image:
    "justify-end bg-background-secondary pattern-image-placeholder pb-tiny pl-tiny lg:p-xxsmall",
  pattern: "justify-start bg-accent-alternate pattern-lines-up pt-tiny pl-tiny lg:p-xxsmall",
  accent: "justify-start bg-background-primary pattern-accent-lines pt-tiny pl-tiny lg:p-xxsmall",
} as const;

export function HeroMedia({
  label,
  mobileLabel,
  note,
  variant = "image",
  photo,
  introTarget,
}: HeroMediaProps) {
  return (
    <div
      className={`relative isolate flex h-full flex-col items-start overflow-hidden ${variantClasses[variant]}`}
      data-intro-target={introTarget ? "" : undefined}
    >
      {photo && <div className="absolute inset-0 -z-10">{photo}</div>}
      {mobileLabel ? (
        <>
          <span className="flex lg:hidden">
            <LabelTab text={mobileLabel} />
          </span>
          <span className="hidden lg:flex">
            <LabelTab text={label} />
          </span>
        </>
      ) : (
        <LabelTab text={label} />
      )}
      {note && (
        <span className="absolute top-tiny right-tiny flex lg:top-xxsmall lg:right-xxsmall">
          <LabelTab text={note} variant="peach" />
        </span>
      )}
    </div>
  );
}
