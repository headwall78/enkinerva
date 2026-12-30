import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Scroll strip: the hatched band under the hero.
 * Figma: Hero cell, Cell=Scroll strip. Webflow: Hero > Scroll strip (`scroll-strip_component`).
 *
 * Mobile shows only the centred prompt; the side tabs appear from lg up.
 */
export type ScrollStripProps = {
  left: ReactNode;
  prompt: ReactNode;
  right: ReactNode;
};

export function ScrollStrip({ left, prompt, right }: ScrollStripProps) {
  return (
    <div className="flex items-center justify-center bg-background-primary pattern-lines-down py-tiny lg:justify-between lg:px-small lg:py-xtiny">
      <div className="hidden lg:flex">
        <LabelTab text={left} />
      </div>
      <LabelTab text={prompt} />
      <div className="hidden lg:flex">
        <LabelTab text={right} />
      </div>
    </div>
  );
}
