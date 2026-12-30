import type { ReactNode } from "react";

/**
 * Halftone photo: a photo printed as diagonal lines in two colours of the palette, so photos
 * from anywhere look like one set (Roy chose lines over dots and pixels, 2026-12-29). Fills its
 * positioned parent. The child is the image, set to fill and cover: next/image for a file in the
 * repo, next-sanity's Image for one from Sanity.
 *
 * The browser draws it, rather than an image editor, so the lines stay the same thickness at any
 * size and the colours stay tokens. Photo and stripes are averaged, then pushed to black or white
 * (`halftone-lines` in globals.css): the lighter the photo, the wider the line. Two colour layers
 * then turn white into the ink and black into Background/primary.
 */
export type HalftonePhotoProps = {
  children: ReactNode;
  /** Colour of the light parts: Cream, or Peach for the one featured photo on a page */
  ink?: "cream" | "peach";
};

const inkClasses = { cream: "bg-text-primary", peach: "bg-accent-alternate" } as const;

export function HalftonePhoto({ children, ink = "cream" }: HalftonePhotoProps) {
  return (
    <div className="absolute inset-0 isolate">
      <div className="absolute inset-0 halftone-lines">{children}</div>
      <div className={`absolute inset-0 mix-blend-multiply ${inkClasses[ink]}`} />
      <div className="absolute inset-0 bg-background-primary mix-blend-lighten" />
    </div>
  );
}
