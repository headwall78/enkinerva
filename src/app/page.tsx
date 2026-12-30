import { BoxRow } from "@/components/BoxRow";
import { HeroIndex } from "@/components/HeroIndex";
import { MobileHeader } from "@/components/MobileHeader";
import { HeroIntro } from "@/components/HeroIntro";
import { HeroMedia } from "@/components/HeroMedia";
import { HeroNextUp } from "@/components/HeroNextUp";
import { HeroStat } from "@/components/HeroStat";
import { ScrollStrip } from "@/components/ScrollStrip";
import { SectionHeader } from "@/components/SectionHeader";
import {
  areaLabel,
  costLabel,
  dayOfMonth,
  joinMeta,
  monthShort,
  shortDate,
  timeOfDay,
} from "@/sanity/format";
import { homeIndexRows } from "@/lib/home-index";
import { aboutItem, EVENTS_HREF, sections, utilities } from "@/lib/nav";
import { getHome } from "@/sanity/home";

// The hero as Figma's "Home / Hero / Desktop" lays it out: cells on a Border/primary backing,
// 2px gaps as the rules. Column ratios and row heights are the Figma frame's (718/359/359,
// 358/478/240/358; 438 and 346px).
// Next up, the Next 30 days stat and the Index counts come from Sanity.
async function Hero() {
  const { nextUp, next30DaysCount, counts } = await getHome();

  return (
    <div className="flex flex-col gap-rule border-y-default border-border-primary bg-border-primary">
      <div className="grid grid-cols-[199fr_189fr] grid-rows-[auto_17.5rem] gap-rule lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[minmax(27.375rem,auto)]">
        <div className="col-span-2 lg:col-span-1">
          <HeroIntro
            eyebrow="Nº 01 / A field guide · Bay Area"
            headline="Build the web in the Bay."
            intro="Events, groups, places and companies for people who design and build for the web. Checked by hand, weekly."
            primaryHref={EVENTS_HREF}
            secondaryHref={aboutItem.href}
          />
        </div>
        <HeroMedia label="Image 01 · portrait 3:4" mobileLabel="Image 01" />
        <div className="grid grid-rows-2 gap-rule">
          <HeroMedia
            label="Pattern 01 · placeholder"
            mobileLabel="Pattern 01"
            variant="pattern"
          />
          <HeroStat
            label="Next 30 days"
            value={String(next30DaysCount)}
            caption={next30DaysCount === 1 ? "upcoming event" : "upcoming events"}
          />
        </div>
      </div>
      {/* grid-cols-1 is minmax(0, 1fr): keeps the column at screen width on mobile so a long
          Next up title truncates instead of widening the column off-screen. */}
      <div className="grid grid-cols-1 gap-rule lg:min-h-[21.625rem] lg:grid-cols-[358fr_478fr_240fr_358fr]">
        <div className="hidden lg:block">
          <HeroMedia label="Pattern 02 · placeholder" variant="accent" />
        </div>
        <div className="hidden lg:block">
          <HeroMedia label="Image 02 · landscape" note="Field note Nº 1" />
        </div>
        {nextUp?.startDate ? (
          <HeroNextUp
            date={shortDate(nextUp.startDate)}
            title={nextUp.name}
            meta={joinMeta(nextUp.venueName, areaLabel(nextUp.area))}
            href={`/events/${nextUp.slug}`}
          />
        ) : (
          // Empty state (placeholder copy, Roy to rewrite).
          <HeroNextUp
            date="Soon"
            title="Nothing on the calendar yet"
            meta="New events are added every week."
            href={EVENTS_HREF}
            linkText="Browse the guide"
          />
        )}
        <div className="hidden lg:block">
          <HeroIndex rows={homeIndexRows(sections, counts)} />
        </div>
      </div>
      <ScrollStrip
        left="Est. 2026"
        prompt="Scroll to open the guide ↓"
        right="37.77° N · 122.42° W"
      />
    </div>
  );
}

// The next five events, soonest first; the next one gets the Peach Date box. With none to show, the
// section is left out: the hero's Next up cell already says so.
async function ComingUp() {
  const { upcoming } = await getHome();
  if (upcoming.length === 0) return null;

  return (
    <section className="mx-auto flex max-w-[64rem] flex-col gap-xxsmall p-small lg:p-large">
      <SectionHeader title="Coming up" />
      <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
        {upcoming.map((event, index) =>
          event.startDate ? (
            <BoxRow
              key={event._id}
              name={event.name}
              meta={joinMeta(
                timeOfDay(event.startDate),
                event.venueName ?? areaLabel(event.area),
                costLabel(event.cost),
              )}
              href={`/events/${event.slug}`}
              dateTop={monthShort(event.startDate)}
              dateMain={dayOfMonth(event.startDate)}
              highlight={index === 0}
            />
          ) : null,
        )}
      </div>
    </section>
  );
}

/**
 * The home page. Figma: Design > "Home / Hero / Desktop" (10333:6897) and "Home / Hero / Mobile"
 * (10333:6999). The top bar and footer come from the root layout. Figma's page ends at the hero;
 * Coming up is an addition, so "Scroll to open the guide" leads to something.
 */
export default function HomePage() {
  return (
    <>
      <MobileHeader actions={utilities} />
      <main>
        <Hero />
        <ComingUp />
      </main>
    </>
  );
}
