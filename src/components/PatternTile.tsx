import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Pattern tile: a lined panel with a label tab, on screens with no image of their own.
 * Figma: Pattern tile, Pattern=Lines up (10322:6818), as used on the thank-you screens.
 * Shorter on narrow pages, where Figma has no frame.
 */
export function PatternTile({ label }: { label: ReactNode }) {
  return (
    // 15rem: Figma's 240px.
    <div className="flex h-[10rem] flex-col bg-background-secondary p-xxsmall pattern-tile @xl:h-[15rem]">
      <LabelTab text={label} />
    </div>
  );
}
