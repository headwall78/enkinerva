import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Scroll strip: the hatched band under the hero.
 * Figma: Hero cell, Cell=Scroll strip. Webflow: Hero > Scroll strip (`scroll-strip_component`).
 *
 * Mobile shows only the centred prompt; the side tabs appear from md up.
 */
export type ScrollStripProps = {
  left: ReactNode;
  prompt: ReactNode;
  right: ReactNode;
};

export function ScrollStrip({ left, prompt, right }: ScrollStripProps) {
  return (
    <div className="flex items-center justify-center bg-background-primary pattern-lines-down py-tiny md:justify-between md:px-small md:py-xtiny">
      <div className="hidden md:flex">
        <LabelTab text={left} />
      </div>
      <LabelTab text={prompt} />
      <div className="hidden md:flex">
        <LabelTab text={right} />
      </div>
    </div>
  );
}
