import { BoxRow } from "@/components/BoxRow";
import { Card } from "@/components/Card";
import { Fact, FactsGrid } from "@/components/Fact";
import { HeroIndex } from "@/components/HeroIndex";
import { MobileHeader } from "@/components/MobileHeader";
import { HeroIntro } from "@/components/HeroIntro";
import { HeroMedia } from "@/components/HeroMedia";
import { HeroNextUp } from "@/components/HeroNextUp";
import { HeroStat } from "@/components/HeroStat";
import { ScrollStrip } from "@/components/ScrollStrip";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import {
  areaLabel,
  costLabel,
  dayOfMonth,
  joinMeta,
  monthShort,
  shortDate,
  timeOfDay,
} from "@/sanity/format";
import { EVENTS_HREF, utilities } from "@/lib/nav";
import { getHomeEvents } from "@/sanity/home";

// Placeholder counts until Groups, Places, Companies and Resources exist in Sanity.
const placeholderIndexRows = [
  { title: "Groups", count: "41", href: "#" },
  { title: "Places", count: "118", href: "#" },
  { title: "Companies", count: "64", href: "#" },
  { title: "Resources", count: "30", href: "#" },
];

// The hero as Figma's "Home / Hero / Desktop" lays it out: cells on a Border/primary backing,
// 2px gaps as the rules. Column ratios and row heights are the Figma frame's (718/359/359,
// 358/478/240/358; 438 and 346px). Lab layout only: the real page grid comes later.
// Next up, the This month stat and the Events count come from Sanity.
async function HeroLab() {
  const { nextUp, thisMonthCount, upcomingCount } = await getHomeEvents();
  const indexRows = [
    { title: "Events", count: String(upcomingCount), href: EVENTS_HREF },
    ...placeholderIndexRows,
  ];

  return (
    <div className="flex flex-col gap-rule border-y-default border-border-primary bg-border-primary">
      <div className="grid grid-cols-[199fr_189fr] grid-rows-[auto_17.5rem] gap-rule md:grid-cols-[2fr_1fr_1fr] md:grid-rows-[minmax(27.375rem,auto)]">
        <div className="col-span-2 md:col-span-1">
          <HeroIntro
            eyebrow="Nº 01 / A field guide · Bay Area"
            headline="Build the web in the Bay."
            intro="Events, groups, places and companies for people who design and build for the web. Checked by hand, weekly."
            primaryHref="#"
            secondaryHref="#"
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
            label="This month"
            value={String(thisMonthCount)}
            caption="events in the guide"
          />
        </div>
      </div>
      {/* grid-cols-1 is minmax(0, 1fr): keeps the column at screen width on mobile so a long
          Next up title truncates instead of widening the column off-screen. */}
      <div className="grid grid-cols-1 gap-rule md:min-h-[21.625rem] md:grid-cols-[358fr_478fr_240fr_358fr]">
        <div className="hidden md:block">
          <HeroMedia label="Pattern 02 · placeholder" variant="accent" />
        </div>
        <div className="hidden md:block">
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
            href="#"
            linkText="Browse the guide"
          />
        )}
        <div className="hidden md:block">
          <HeroIndex rows={indexRows} />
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

// Stage 11: Box rows filled from Sanity, soonest first; the next event gets the Peach Date box.
async function ComingUp() {
  const { upcoming } = await getHomeEvents();

  return (
    // id: the Events links (rail, footer, mobile back link) land here until /events exists.
    // scroll-mt clears the sticky mobile header (58px; xlarge is 32px on mobile, so twice it).
    <section
      id="coming-up"
      className="flex scroll-mt-[calc(var(--_layout---spacing--xlarge)*2)] flex-col gap-xxsmall md:scroll-mt-xlarge"
    >
      <h2 className="font-heading text-label uppercase text-text-secondary">
        Coming up · from Sanity
      </h2>
      {upcoming.length === 0 ? (
        <p className="font-body text-small text-text-secondary">
          No upcoming events in Sanity. Publish one in the Studio and it appears here.
        </p>
      ) : (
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
      )}
    </section>
  );
}

// Stage 8–10 pilot: the four Webflow pilot components, converted from DevLink to Tailwind.
// Compare with the "Components lab" page in Webflow. Replaced by the real home page later.
export default function ComponentsLab() {
  return (
    <>
      <MobileHeader actions={utilities} />
      <HeroLab />
      <main className="mx-auto flex max-w-[64rem] flex-col gap-large p-small md:p-large">
        <h1 className="font-heading text-label uppercase text-text-secondary">
          Components lab
        </h1>

        <ComingUp />

        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Tag
          </h2>
          <div className="flex flex-wrap gap-xtiny">
            <Tag text="Outline" />
            <Tag text="Active" variant="active" />
            <Tag text="Selected" variant="selected" />
          </div>
        </section>

        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Box row
          </h2>
          <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
            <BoxRow
              name="Design Systems Day"
              meta="Online · Talks · Free"
              href="#"
              dateTop="Dec"
              dateMain="12"
            />
            <BoxRow
              name="Figma Friends Meetup"
              meta="6:30 pm · SoMa · Free"
              href="#"
              dateTop="Thu"
              dateMain="11"
              highlight
            />
            <BoxRow
              name="Refactoring UI"
              meta="Paid · Visual design"
              href="#"
              dateTop="Book"
              dateMain="03"
            />
          </div>
        </section>

        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Hero next up
          </h2>
          <div className="border-default border-border-primary md:h-[21.625rem] md:w-[15rem]">
            <HeroNextUp
              date="Dec 12"
              title="Interface Week SF"
              meta="Fort Mason · San Francisco"
              href="#"
            />
          </div>
        </section>

        {/* Detail page parts in every state, since the live event pages only show the states
            their data reaches (one event: no "More like this", so no band header). */}
        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Detail page parts
          </h2>
          <div className="flex flex-col gap-medium">
            <SectionHeader title="More like this" variant="band" />
            <SectionHeader title="About this event" rightLabel="Same topics" />
            <FactsGrid>
              <Fact label="Date" value="Dec 12–14, 2026" tone="alternate" />
              <Fact label="Where" value="Fort Mason Center, SF" />
              <Fact label="Cost" />
              <Fact label="Angle" value="Both" />
              <Fact label="Format" value="In person" />
              <Fact label="Organizer" />
              <Fact label="Area" value="San Francisco" />
              <Fact label="Last checked" value="Dec 1, 2026" tone="peach" />
            </FactsGrid>
            <div className="grid grid-cols-1 gap-small md:grid-cols-3">
              <Card
                eyebrow="Venue / Place"
                title="Fort Mason Center"
                meta="Marina, San Francisco"
                surface="deep-teal"
                href="#"
              />
              <Card
                eyebrow="Organized by / Group"
                title="SF Design Engineers"
                meta="Monthly talks"
                surface="foreground"
                href="#"
              />
              <Card eyebrow="Topics">
                <div className="flex flex-wrap gap-xtiny">
                  <Tag text="Design systems" />
                  <Tag text="Motion" />
                </div>
              </Card>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
