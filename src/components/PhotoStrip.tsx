import type { ReactNode } from "react";
import { HalftonePhoto } from "./HalftonePhoto";

/**
 * Photo strip: the framed line halftone under a page title, on entry pages, on each category's
 * opening page and on About. Wide on desktop so what follows stays on the first screen; 16:9 on phones, where
 * a strip would be a sliver. Needs a container (`@container`) around it.
 *
 * The child is the image, set to fill, with `photoStripImage` for its classes and sizes.
 */
export function PhotoStrip({ children }: { children: ReactNode }) {
  return (
    <div className="relative aspect-video overflow-hidden border-default border-border-primary @xl:aspect-[21/9]">
      <HalftonePhoto>{children}</HalftonePhoto>
    </div>
  );
}

/**
 * The lift (more contrast, a little lighter) stands in for preparing each photo by hand: without
 * it, hazy or dark photos print as an even grey.
 */
export const photoStripImage = {
  className: "object-cover brightness-115 contrast-130 grayscale",
  sizes: "(min-width: 64rem) 58rem, 100vw",
} as const;
