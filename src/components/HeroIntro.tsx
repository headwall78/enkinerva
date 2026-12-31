import type { ReactNode } from "react";
import { ArrowText } from "./Arrow";
import { Button } from "./Button";
import { SiteLink } from "./SiteLink";

/**
 * Hero intro: the opening hero cell.
 * Figma: Hero cell, Cell=Intro. Webflow: Hero > Hero intro (`hero-intro_component`).
 *
 * Mobile: buttons stack full width and the secondary action becomes a text link.
 * Desktop (lg and up): fills its grid cell; text at the top, actions at the bottom.
 * Short windows: smaller type and less padding, stepping down together; short phones drop the text link, which the
 * header's info button repeats.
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
    <div className="flex flex-col justify-between gap-large bg-background-primary px-xxsmall pt-small pb-xxsmall lg:h-full lg:gap-small lg:p-large short:p-medium shorter:gap-xxsmall shorter:py-small shortest:px-small shortest:py-xxsmall short-phone:gap-xxsmall short-phone:pt-xxsmall">
      <div className="flex flex-col gap-xxsmall shortest:gap-xtiny short-phone:gap-tiny">
        <p className="font-heading text-label uppercase text-accent-primary">
          {eyebrow}
        </p>
        <h1 className="m-none font-heading text-h1 lg:text-balance short:text-h2 shortest:text-h3">{headline}</h1>
        <p className="font-body text-small text-text-secondary lg:max-w-(--_sizes---max-width--medium) lg:text-large shorter:text-regular">
          {intro}
        </p>
      </div>
      <div className="flex flex-col items-stretch gap-tiny lg:flex-row lg:items-center lg:gap-xxsmall">
        <Button text={primaryText} href={primaryHref} />
        {secondaryHref && (
          <>
            <div className="hidden lg:flex">
              <Button text={secondaryText} href={secondaryHref} variant="secondary" />
            </div>
            <SiteLink
              href={secondaryHref}
              className="font-heading text-label uppercase text-link-primary lg:hidden short-phone:hidden"
            >
              <ArrowText>{secondaryText}</ArrowText>
            </SiteLink>
          </>
        )}
      </div>
    </div>
  );
}
