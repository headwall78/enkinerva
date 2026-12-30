import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortableText } from "next-sanity";
import { Image } from "next-sanity/image";
import { BoxRow } from "@/components/BoxRow";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { DetailFooter } from "@/components/DetailFooter";
import { DetailHeader } from "@/components/DetailHeader";
import { Fact, FactsGrid } from "@/components/Fact";
import { MobileHeader } from "@/components/MobileHeader";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import { EVENTS_HREF } from "@/lib/nav";
import { getEvent, getEventSlugs } from "@/sanity/event";
import { dataset, projectId } from "@/sanity/env";
import {
  angleLabel,
  areaLabel,
  unlessSame,
  calendarDate,
  costLabel,
  dateRange,
  dayOfMonth,
  formatLabel,
  frequencyLabel,
  joinMeta,
  kindLabel,
  meetupDate,
  monthShort,
  organizerLink,
} from "@/sanity/format";
import { getNextMeetup } from "@/sanity/group";
import { descriptionComponents } from "../../_components/description";

// Event detail page. Figma: Design > 02 Events > "Events / Detail / Desktop" (10334:6867),
// the Detail panel (10334:7058), and "Events / Detail / Mobile" (10340:8314). The left rail and
// list column from the desktop frame come later; this is the panel on its own.

// Prerender every published event at build time. Cache Components needs at least one entry
// (it test-renders the route with it), so an empty dataset falls back to a slug no event has,
// which renders the 404. Events published after a deploy render on first visit, then cache.
export async function generateStaticParams() {
  const slugs = await getEventSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-events-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event) return { title: "Event not found · enkinerva" };
  return {
    title: `${event.name} · enkinerva`,
    description: event.summary ?? undefined,
  };
}


// The page is a shell shared by every event: with Partial Prefetching, one prefetch of it
// serves every link to /events/*. Reading the slug ties output to one URL, so that happens
// inside the Suspense boundary, in EventDetail. Prerendered events arrive complete anyway;
// the fallback shows only while a not-yet-prerendered event loads.
export default function EventPage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<EventDetailFallback />}>
      <EventDetail params={params} />
    </Suspense>
  );
}

// The page's main column. The mobile header sits above it, full width.
const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

// Same shape as the page (header, then the Facts grid) so nothing jumps when it arrives.
// Eight empty Facts: the hairline tiles double as the loading state.
function EventDetailFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Events" path="" title={<span className="invisible">Loading</span>} />
      <FactsGrid>
        {["Date", "Where", "Cost", "Angle", "Format", "Organizer", "Area", "Last checked"].map(
          (label) => (
            <Fact key={label} label={label} />
          ),
        )}
      </FactsGrid>
    </main>
  );
}

async function EventDetail({ params }: Pick<PageProps<"/events/[slug]">, "params">) {
  const { slug } = await params;
  const event = await getEvent(slug);
  if (!event || !event.startDate) notFound();

  const kind = kindLabel(event.kind);
  const hasImage = Boolean(event.image?.asset);
  const hasDescription = Boolean(event.description?.length);
  const topics = event.topics ?? [];
  const related = event.related.filter((item) => item.startDate);
  const organizer = event.organizer;
  const organizerTo = organizerLink(organizer);
  // A group's next meetup comes from its calendar feed (cached hourly, decision 0008).
  const next =
    organizer?._type === "group" && organizer.calendarFeedUrl
      ? await getNextMeetup(organizer.calendarFeedUrl)
      : null;
  const nextDay = next ? meetupDate(next) : null;

  const path = `/events/${event.slug}`;

  return (
    <>
      <MobileHeader variant="detail" backLabel="Events" backHref={EVENTS_HREF} path={path} />
      <main className={mainClasses}>
        <DetailHeader
          breadcrumb={kind ? `Events / ${kind}` : "Events"}
          path={path}
          title={event.name}
          summary={event.summary}
        />

        {/* Eight Facts, one per field, always in this order. Organizer is the group or company
            that runs it (the card below links to it); empty shows the hairline tile. */}
        <FactsGrid>
          <Fact label="Date" value={dateRange(event.startDate, event.endDate)} tone="alternate" />
          <Fact label="Where" value={event.venueName} />
          <Fact label="Cost" value={costLabel(event.cost)} />
          <Fact label="Angle" value={angleLabel(event.angle)} />
          <Fact label="Format" value={formatLabel(event.format)} />
          <Fact label="Organizer" value={event.organizer?.name} />
          <Fact label="Area" value={areaLabel(event.area)} />
          <Fact label="Last checked" value={calendarDate(event.lastChecked)} tone="peach" />
        </FactsGrid>

        {/* Get tickets is the page's one Primary action (decision 0004), shown only when there
            is a ticket link. Add to calendar is always there and stays Secondary even on its own:
            Primary is kept for the ticket action. Full width and stacked on mobile (flex-col
            stretches the buttons), side by side once the column is wide enough. */}
        <div className="flex flex-col gap-xxsmall @xl:flex-row">
          {event.ticketUrl && <Button text="Get tickets" href={event.ticketUrl} />}
          <Button
            text="Add to calendar"
            href={`/events/${event.slug}/calendar.ics`}
            variant="secondary"
          />
        </div>

        {hasImage && event.image && (
          <div className="relative aspect-video overflow-hidden bg-background-secondary">
            <Image
              src={event.image}
              alt={event.image.alt ?? ""}
              projectId={projectId}
              dataset={dataset}
              fill
              sizes="(min-width: 64rem) 58rem, 100vw"
              className="object-cover"
              placeholder={event.image.asset?.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        )}

        {hasDescription && event.description && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="About this event" />
            <div className="flex flex-col gap-xxsmall text-text-primary">
              <PortableText value={event.description} components={descriptionComponents} />
            </div>
          </section>
        )}

        {(event.venueName || organizer || topics.length > 0) && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Where and who" />
            <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
              {event.venueName && (
                <Card
                  eyebrow="Venue / Place"
                  title={event.venueName}
                  href={event.venue?.slug ? `/places/${event.venue.slug}` : undefined}
                  meta={
                    event.venue
                      ? joinMeta(event.venue.neighborhood, areaLabel(event.area))
                      : unlessSame(areaLabel(event.area), event.venueName)
                  }
                  surface="deep-teal"
                />
              )}
              {/* Organized by: a group (its frequency and next meetup, as in Figma) or a company
                  (its one line on why it's listed, per the Card description). */}
              {organizer?.name && (
                <Card
                  eyebrow={`Organized by / ${organizerTo?.collection ?? "Group"}`}
                  title={organizer.name}
                  href={organizerTo?.href}
                  meta={
                    organizer._type === "company"
                      ? organizer.whyListed
                      : joinMeta(
                          frequencyLabel(organizer.frequency),
                          nextDay ? `next meetup ${nextDay.top} ${Number(nextDay.main)}` : undefined,
                        )
                  }
                  surface="foreground"
                />
              )}
              {topics.length > 0 && (
                <Card eyebrow="Topics">
                  <div className="flex flex-wrap gap-xtiny">
                    {topics.map((topic) => (
                      <Tag key={topic._id} text={topic.name} />
                    ))}
                  </div>
                </Card>
              )}
            </div>
          </section>
        )}

        {related.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="More like this" variant="band" />
            <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
              {related.map((item) =>
                item.startDate ? (
                  <BoxRow
                    key={item._id}
                    name={item.name}
                    meta={joinMeta(
                      kindLabel(item.kind),
                      item.venueName ?? areaLabel(item.area),
                      costLabel(item.cost),
                    )}
                    href={`/events/${item.slug}`}
                    dateTop={monthShort(item.startDate)}
                    dateMain={dayOfMonth(item.startDate)}
                  />
                ) : null,
              )}
            </div>
          </section>
        )}

        <DetailFooter
          lastChecked={calendarDate(event.lastChecked)}
          thanksTo={event.thanksTo}
          website={event.website}
          reportHref={`${path}/report`}
        />
      </main>
    </>
  );
}
