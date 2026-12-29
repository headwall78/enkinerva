import type { ReactNode } from "react";
import { Button } from "./Button";

/**
 * Hero intro: the opening hero cell.
 * Figma: Hero cell, Cell=Intro. Webflow: Hero > Hero intro (`hero-intro_component`).
 *
 * Mobile: buttons stack full width and the secondary action becomes a text link.
 * Desktop (md and up): fills its grid cell; text at the top, actions at the bottom.
 */
export type HeroIntroProps = {
  eyebrow: ReactNode;
  headline: ReactNode;
  intro: ReactNode;
  primaryText?: ReactNode;
  primaryHref: string;
  secondaryText?: ReactNode;
  /** Null while that page doesn't exist yet: the action is left out, so there's no dead link. */
  secondaryHref: string | null;
};

export function HeroIntro({
  eyebrow,
  headline,
  intro,
  primaryText = "Open the guide",
  primaryHref,
  secondaryText = "What is this?",
  secondaryHref,
}: HeroIntroProps) {
  return (
    <div className="flex flex-col justify-between gap-large bg-background-primary px-xxsmall pt-small pb-xxsmall md:h-full md:gap-xxsmall md:p-large">
      <div className="flex flex-col gap-xxsmall">
        <p className="font-heading text-label uppercase text-accent-primary">
          {eyebrow}
        </p>
        <h1 className="m-none font-heading text-h1">{headline}</h1>
        <p className="font-body text-small text-text-secondary md:max-w-(--_sizes---max-width--medium) md:text-large">
          {intro}
        </p>
      </div>
      <div className="flex flex-col items-stretch gap-tiny md:flex-row md:items-center md:gap-xxsmall">
        <Button text={primaryText} href={primaryHref} />
        {secondaryHref && (
          <>
            <div className="hidden md:flex">
              <Button text={secondaryText} href={secondaryHref} variant="secondary" />
            </div>
            <a
              href={secondaryHref}
              className="font-heading text-label uppercase text-link-primary md:hidden"
            >
              {secondaryText} →
            </a>
          </>
        )}
      </div>
    </div>
  );
}
