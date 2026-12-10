import type { ReactNode } from "react";

/**
 * Card: a related entry (Where and who, Featured).
 * Figma: Components (cauliflower) > Card (10322:6790).
 *
 * Surfaces: foreground (Background/secondary) and deep-teal (Background/alternate) are colour
 * blocks; decision 0004 allows at most two in view. Eyebrow is the relationship ("Venue / Place",
 * "Organized by / Group"); title is the referenced entry's name; meta is one line from it.
 *
 * With href the card is a link: the → appears and hover inverts it to cream (Inverse mode), like
 * every other link surface. Without href (the entry has no page yet) it is plain text.
 * `children` replaces title and meta, for the Topics card's chips.
 */
export type CardProps = {
  eyebrow: ReactNode;
  title?: ReactNode;
  meta?: ReactNode;
  href?: string;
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

export function Card({ eyebrow, title, meta, href, surface = "default", children }: CardProps) {
  const body = (
    <>
      <div className={`font-heading text-label uppercase ${eyebrowClasses[surface]}`}>{eyebrow}</div>
      {children ?? (
        <>
          {title && (
            <div className="font-heading text-h6">
              {title}
              {href && <span aria-hidden="true">{"\u00a0"}→</span>}
            </div>
          )}
          {meta && <div className="font-body text-small text-text-secondary">{meta}</div>}
        </>
      )}
    </>
  );

  const classes = `flex min-w-0 flex-1 flex-col gap-xtiny border-default border-border-primary p-small text-text-primary ${surfaceClasses[surface]}`;

  if (href) {
    return (
      <a
        href={href}
        className={`${classes} no-underline hover:bg-background-primary hover:theme-inverse`}
      >
        {body}
      </a>
    );
  }
  return <div className={classes}>{body}</div>;
}
