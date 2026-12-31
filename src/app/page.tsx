import Image from "next/image";
import { BoxRow } from "@/components/BoxRow";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { HalftonePhoto } from "@/components/HalftonePhoto";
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
  eventTime,
  joinMeta,
  monthShort,
  shortDate,
} from "@/sanity/format";
import { guideEntries, highlights } from "@/lib/highlights";
import { homeIndexRows } from "@/lib/home-index";
import { aboutItem, EVENTS_HREF, sections, utilities } from "@/lib/nav";
import { getGuide } from "@/sanity/guide";
import { getHome } from "@/sanity/home";
import missionStreetNight from "./_images/mission-street-night.jpg";
import sutroTowerFog from "./_images/sutro-tower-fog.jpg";

// The hero as Figma's "Home / Hero / Desktop" lays it out: cells on a Border/primary backing,
// 2px gaps as the rules. Column and row ratios are the Figma frame's (718/359/359,
// 358/478/240/358; 438 to 346), but the rows share the window's height, down to the scroll strip.
// Next up, the Next 30 days stat and the Index counts come from Sanity.
async function Hero() {
  const { nextUp, next30DaysCount, counts } = await getHome();

  return (
    <div className="flex min-h-(--shell-hero-height) flex-col gap-rule border-y-default border-border-primary bg-border-primary">
      <div className="grid flex-[438_1_0px] grid-cols-[199fr_189fr] grid-rows-[auto_minmax(9rem,1fr)] gap-rule lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-[1fr]">
        <div className="col-span-2 lg:col-span-1">
          <HeroIntro
            eyebrow="Nº 01 / A field guide · Bay Area"
            headline="Build the web in the Bay."
            intro="Events, groups, places and companies for people who design and build for the web. Checked by hand, weekly."
            primaryHref={EVENTS_HREF}
            secondaryHref={aboutItem.href}
          />
        </div>
        <HeroMedia
          label="Image 01 · Sutro Tower"
          mobileLabel="Image 01"
          introTarget
          photo={
            <HalftonePhoto>
              {/* Held at the top, so a wide cell crops the hills rather than the tower. */}
              <Image
                src={sutroTowerFog}
                alt="Sutro Tower rising out of the fog in San Francisco."
                fill
                sizes="(min-width: 62rem) 25vw, 51vw"
                loading="eager"
                className="object-cover object-top"
              />
            </HalftonePhoto>
          }
        />
        {/* Equal halves; in a short window the stat takes only what its text needs. */}
        <div className="grid grid-rows-[minmax(2.5rem,1fr)_minmax(min-content,1fr)] gap-rule shorter:grid-rows-[minmax(2.5rem,1fr)_auto] short-phone:grid-rows-[minmax(2.5rem,1fr)_auto]">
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
      <div className="grid grid-cols-1 gap-rule lg:flex-[346_1_0px] lg:grid-cols-[358fr_478fr_240fr_358fr]">
        <div className="hidden lg:block">
          <HeroMedia label="Pattern 02 · placeholder" variant="accent" />
        </div>
        <div className="hidden lg:block">
          <HeroMedia
            label="Image 02 · Mission St"
            note="Field note Nº 1"
            photo={
              <HalftonePhoto ink="peach">
                <Image
                  src={missionStreetNight}
                  alt="Mission Street in San Francisco at night, empty under the streetlights."
                  fill
                  sizes="34vw"
                  className="object-cover"
                />
              </HalftonePhoto>
            }
          />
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

// The section under the hero: a way in (the Primary button), the next three events, then one entry
// from each other collection as cards, so the guide doesn't look like an events list (Roy,
// 2026-12-29). With no events coming up, that part is left out: the hero's Next up already says so.
async function InsideTheGuide() {
  const [{ upcoming, counts }, guide] = await Promise.all([getHome(), getGuide()]);
  const { group, place, company, resource } = guideEntries(guide);
  const others = [
    { label: "Group", entry: highlights(group)[0], surface: "deep-teal" },
    { label: "Place", entry: highlights(place)[0], surface: "foreground" },
    { label: "Company", entry: highlights(company)[0], surface: "foreground" },
    { label: "Resource", entry: highlights(resource)[0], surface: "default" },
  ] as const;
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <section className="mx-auto flex max-w-[64rem] flex-col gap-medium p-small lg:p-large">
      <div className="flex flex-col gap-small lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-tiny">
          <h2 className="font-heading text-h2 text-text-primary">Inside the guide</h2>
          <p className="max-w-[48ch] font-body text-regular text-text-secondary">
            {total} entries: events, groups, places, companies and resources.
          </p>
        </div>
        <Button text="Open the full guide" href={EVENTS_HREF} />
      </div>

      {upcoming.length > 0 && (
        <div className="flex flex-col gap-xxsmall">
          <SectionHeader title="Coming up" />
          <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
            {upcoming.map((event, index) =>
              event.startDate ? (
                <BoxRow
                  key={event._id}
                  name={event.name}
                  meta={joinMeta(
                    eventTime(event),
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
        </div>
      )}

      <div className="flex flex-col gap-small">
        <SectionHeader title="Not just events" variant="band" />
        <div className="grid grid-cols-1 gap-small lg:grid-cols-2">
          {others.map(({ label, entry, surface }) =>
            entry ? (
              <Card
                key={entry.id}
                eyebrow={joinMeta(label, entry.text.kindName)}
                title={entry.name}
                meta={entry.summary ?? entry.text.meta}
                href={entry.href}
                surface={surface}
              />
            ) : null,
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * The home page. Figma: Design > "Home / Hero / Desktop" (10333:6897) and "Home / Hero / Mobile"
 * (10333:6999). The top bar and footer come from the root layout. Figma's page ends at the hero;
 * Inside the guide is an addition, so "Scroll to open the guide" leads to something.
 */
export default function HomePage() {
  return (
    <>
      <MobileHeader actions={utilities} />
      <main>
        <Hero />
        <InsideTheGuide />
      </main>
    </>
  );
}
