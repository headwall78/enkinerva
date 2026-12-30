import Link from "next/link";
import { ArrowText } from "./Arrow";
import { Tag } from "./Tag";

/**
 * Tag links: a wrapping row of Tags that each open a page, such as an entry's topics.
 * Figma: the chips in the Topics card on every detail page, and "Related topics" on
 * Design > "Topic / Desktop" (10338:7829), where they carry an arrow.
 */
export type TagLinksProps = {
  items: { id: string; text: string | null; href: string }[];
  /** Adds the arrow of Related topics */
  arrow?: boolean;
};

export function TagLinks({ items, arrow = false }: TagLinksProps) {
  return (
    <ul className="flex flex-wrap gap-xtiny">
      {items.map(({ id, text, href }) => (
        <li key={id}>
          <Link href={href} className="flex no-underline focus-visible:focus-ring">
            <Tag
              text={
                arrow ? <ArrowText>{text}</ArrowText> : text
              }
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
