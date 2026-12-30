import type { ReactNode } from "react";
import { splitLastWord } from "@/lib/last-word";

/**
 * Arrow: the → of links on this site and the ↗ of links to other sites. Lucide's arrow-right and
 * arrow-up-right (see Icon), cropped to the arrow and sized to the text around it.
 *
 * Drawn, not typed: the web fonts load without → and ↗, so each browser took them from a font of
 * its own, and Safari's were half the size of Chrome's (2026-12-30). ↑ and ↓ are in the fonts and
 * stay typed. Decorative: the words beside it name the link.
 */
const paths = {
  right: ["M5 12H19", "M12 5L19 12L12 19"],
  "up-right": ["M7 7H17V17", "M7 17L17 7"],
} as const;

type Direction = keyof typeof paths;

export function Arrow({ direction = "right" }: { direction?: Direction }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="4 4 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="inline-block size-[1em] shrink-0 align-[-0.125em]"
    >
      {paths[direction].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * Text that ends in an arrow. A browser may break the line before any drawing, even after a
 * non-breaking space, so the last word and the arrow are held together.
 */
export function ArrowText({ children, direction }: { children: ReactNode; direction?: Direction }) {
  const [start, last] = typeof children === "string" ? splitLastWord(children) : ["", children];
  return (
    <>
      {start}
      <span className="whitespace-nowrap">
        {last} <Arrow direction={direction} />
      </span>
    </>
  );
}
