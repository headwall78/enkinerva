import type { Metadata } from "next";
import { Button } from "@/components/Button";
import { LabelTab } from "@/components/LabelTab";
import { MobileHeader } from "@/components/MobileHeader";
import { utilities } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Off the map · enkinerva",
};

/**
 * The site's 404, for unknown addresses and for notFound() on detail pages (an event, group,
 * place or company slug that doesn't exist). Figma: Design > 07 Not found > "404 / Desktop"
 * (10339:8065). The top bar and footer come from the root layout.
 *
 * Figma has no mobile frame, so on phones the two cells stack, message first, and the number
 * shrinks with the Display token's Mobile value. Left out until their pages exist: the "Past
 * events" button and the archive mention in the copy (there's no archive yet, and the site has
 * no dead links).
 */
export default function NotFound() {
  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
      </div>
      <main className="grid grid-cols-1 gap-rule bg-border-primary md:min-h-(--shell-pane-height) md:grid-cols-[7fr_5fr]">
        <section className="flex flex-col justify-between gap-large bg-background-primary p-small md:p-large">
          <div className="flex flex-col gap-xsmall">
            <p className="font-heading text-label uppercase text-accent-primary">Error 404 / not in the guide</p>
            <h1 className="font-heading text-h1 text-text-primary">Off the map.</h1>
            <p className="max-w-(--_sizes---max-width--medium) font-body text-large text-text-secondary">
              This page isn&rsquo;t in the guide. It may have moved, or the event may be over.
            </p>
          </div>
          <div className="flex flex-col gap-xxsmall md:flex-row">
            <Button text="Open the guide" href="/" />
          </div>
        </section>

        {/* Decorative: the Peach cell with its caption and the giant number. */}
        <div
          aria-hidden="true"
          className="relative flex aspect-square flex-col justify-between overflow-hidden p-small pattern-peach-fine md:aspect-auto"
        >
          <LabelTab text="You are here: nowhere" />
          <span className="font-heading text-display text-background-primary">404</span>
        </div>
      </main>
    </>
  );
}
