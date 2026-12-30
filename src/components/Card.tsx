import type { ReactNode } from "react";
import { ArrowText } from "./Arrow";
import { SiteLink } from "./SiteLink";

/**
 * Card: a related entry (Where and who, Featured).
 * Figma: Components (cauliflower) > Card (10322:6790).
 *
 * Surfaces: foreground (Background/secondary) and deep-teal (Background/alternate) are colour
 * blocks; decision 0004 allows at most two in view. Eyebrow is the relationship ("Venue / Place",
 * "Organized by / Group"); title is the referenced entry's name; meta is one line from it.
 *
 * With href the card is a link: the arrow appears and hover inverts it to cream (Inverse mode), like
 * every other link surface. Without href (the entry has no page yet) it is plain text.
 * With onPress it is a button with the same hover, for a card that acts on this page (a topic's
 * counts open their group in the list).
 * `children` replaces title and meta, for the Topics card's chips.
 */
export type CardProps = {
  eyebrow: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
  href?: string;
  onPress?: () => void;
  surface?: "default" | "foreground" | "deep-teal";
  children?: ReactNode;
};

const surfaceClasses = {
  default: "bg-background-primary",
  foreground: "bg-background-secondary",
  "deep-teal": "bg-background-alternate",
} as const;

// Foreground cards use the green eyebrow; on Deep Teal green would sit on green, so it is cream.
const eyebrowClasses = {
  default: "text-accent-primary",
  foreground: "text-accent-primary",
  "deep-teal": "text-text-primary",
} as const;

export function Card({ eyebrow, title, meta, href, onPress, surface = "default", children }: CardProps) {
  // Spans, because a button can only hold inline elements; the flex column stacks them.
  const body = (
    <>
      <span className={`font-heading text-label uppercase ${eyebrowClasses[surface]}`}>{eyebrow}</span>
      {children ?? (
        <>
          {title && (
            <span className="font-heading text-h6">
              {href ? <ArrowText>{title}</ArrowText> : title}
            </span>
          )}
          {meta && <span className="font-body text-small text-text-secondary">{meta}</span>}
        </>
      )}
    </>
  );

  const classes = `flex min-w-0 flex-1 flex-col gap-xtiny border-default border-border-primary p-small text-text-primary ${surfaceClasses[surface]}`;

  const hover = "hover:bg-background-primary hover:theme-inverse";

  if (onPress) {
    return (
      <button type="button" onClick={onPress} className={`${classes} cursor-pointer text-left ${hover}`}>
        {body}
      </button>
    );
  }
  if (href) {
    return (
      <SiteLink href={href} className={`${classes} no-underline ${hover}`}>
        {body}
      </SiteLink>
    );
  }
  return <div className={classes}>{body}</div>;
}
