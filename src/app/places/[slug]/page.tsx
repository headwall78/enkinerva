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
import { PLACES_HREF } from "@/lib/nav";
import { dataset, projectId } from "@/sanity/env";
import {
  areaLabel,
  calendarDate,
  dateRange,
  directionsUrl,
  frequencyLabel,
  joinMeta,
  meetupDate,
  placeCostLabel,
  placeKindLabel,
  placeKindShort,
  yesNo,
} from "@/sanity/format";
import { getNextMeetup } from "@/sanity/group";
import { getPlace, getPlaceSlugs } from "@/sanity/place";
import { descriptionComponents } from "../../_components/description";
import { PlaceMap } from "./PlaceMap";

// Place detail page. Figma: Design > 03 > "Places / Detail / Desktop" (10403:9636), the panel
// beside the list column. Figma has no mobile Places frame, so on phones it follows
// "Events / Detail / Mobile" (10340:8314): full-width, back link in the header, stacked buttons.

// Prerender every published place at build time; an empty dataset falls back to a slug no place
// has, which renders the 404 (Cache Components needs at least one entry). See events/[slug].
export async function generateStaticParams() {
  const slugs = await getPlaceSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-places-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/places/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const place = await getPlace(slug);
  if (!place) return { title: "Place not found · enkinerva" };
  return { title: `${place.name} · enkinerva`, description: place.summary ?? undefined };
}

// One shell for every place page (Partial Prefetching); the slug is read inside Suspense.
export default function PlacePage({ params }: PageProps<"/places/[slug]">) {
  return (
    <Suspense fallback={<PlaceDetailFallback />}>
      <PlaceDetail params={params} />
    </Suspense>
  );
}

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

const factLabels = [
  "Kind",
  "Neighborhood",
  "Cost",
  "Area",
  "Laptop-friendly",
  "Hosts events",
  "Nearest transit",
  "Last checked",
];

function PlaceDetailFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Places" path="" title={<span className="invisible">Loading</span>} />
      <FactsGrid>
        {factLabels.map((label) => (
          <Fact key={label} label={label} />
        ))}
      </FactsGrid>
    </main>
  );
}

async function PlaceDetail({ params }: Pick<PageProps<"/places/[slug]">, "params">) {
  const { slug } = await params;
  const place = await getPlace(slug);
  if (!place) notFound();

  const kind = placeKindLabel(place.kind);
  const topics = place.topics ?? [];
  const path = `/places/${place.slug}`;
  const directions = directionsUrl(place);
  const { lat, lng } = place.location ?? {};
  const hasPin = typeof lat === "number" && typeof lng === "number";
  // Each group's next meetup, from its calendar feed (cached hourly, decision 0008).
  const groups = await Promise.all(
    place.groups.map(async (group) => ({
      ...group,
      next: group.calendarFeedUrl ? await getNextMeetup(group.calendarFeedUrl) : null,
    })),
  );

  return (
    <>
      <MobileHeader variant="detail" backLabel="Places" backHref={PLACES_HREF} path={path} />
      <main className={mainClasses}>
        <DetailHeader
          breadcrumb={kind ? `Places / ${kind}` : "Places"}
          path={path}
          title={place.name}
          summary={place.summary}
        />

        {/* Eight Facts in the Figma order. Kind on Deep Teal and Last checked on Peach, as on
            the event and group pages. */}
        <FactsGrid>
          <Fact label="Kind" value={kind} tone="alternate" />
          <Fact label="Neighborhood" value={place.neighborhood} />
          <Fact label="Cost" value={placeCostLabel(place.cost)} />
          <Fact label="Area" value={areaLabel(place.area)} />
          <Fact label="Laptop-friendly" value={yesNo(place.laptopFriendly)} />
          <Fact label="Hosts events" value={yesNo(place.hostsEvents)} />
          <Fact label="Nearest transit" value={place.nearestTransit} />
          <Fact label="Last checked" value={calendarDate(place.lastChecked)} tone="peach" />
        </FactsGrid>

        {/* Get directions is the page's one Primary action (decision 0004). Each button shows
            only when its link exists. */}
        {(directions || place.website) && (
          <div className="flex flex-col gap-xxsmall @xl:flex-row">
            {directions && <Button text="Get directions" href={directions} />}
            {place.website && <Button text="Website" href={place.website} variant="secondary" />}
          </div>
        )}

        {hasPin && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Map" rightLabel={place.address ?? undefined} />
            <PlaceMap name={place.name ?? "Place"} lat={lat} lng={lng} />
          </section>
        )}

        {place.image?.asset && (
          <div className="relative aspect-video overflow-hidden bg-background-secondary">
            <Image
              src={place.image}
              alt={place.image.alt ?? ""}
              projectId={projectId}
              dataset={dataset}
              fill
              sizes="(min-width: 64rem) 58rem, 100vw"
              className="object-cover"
              placeholder={place.image.asset.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        )}

        {place.description && place.description.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="About" />
            <div className="flex flex-col gap-xxsmall text-text-primary">
              <PortableText value={place.description} components={descriptionComponents} />
            </div>
          </section>
        )}

        {(place.events.length > 0 || groups.length > 0 || topics.length > 0) && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Where and who" />
            <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
              {place.events.map(
                (event) =>
                  event.startDate && (
                    <Card
                      key={event._id}
                      eyebrow="Events here / Event"
                      title={event.name}
                      href={`/events/${event.slug}`}
                      meta={dateRange(event.startDate, event.endDate)}
                      surface="deep-teal"
                    />
                  ),
              )}
              {groups.map((group) => {
                const next = group.next ? meetupDate(group.next) : null;
                return (
                  <Card
                    key={group._id}
                    eyebrow="Groups that meet here / Group"
                    title={group.name}
                    href={`/groups/${group.slug}`}
                    meta={joinMeta(
                      frequencyLabel(group.frequency),
                      next ? `next meetup ${next.top} ${Number(next.main)}` : undefined,
                    )}
                    surface="foreground"
                  />
                );
              })}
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

        {/* More like this: the three nearest places. Places have no date, so the Date box shows
            the kind and a number, as in the Figma design; the short kind, as in the list, so
            "Maker space" fits the box on a phone. */}
        {place.related.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="More like this" variant="band" />
            <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
              {place.related.map((item, index) => (
                <BoxRow
                  key={item._id}
                  name={item.name}
                  meta={joinMeta(item.neighborhood ?? areaLabel(item.area), placeCostLabel(item.cost))}
                  href={`/places/${item.slug}`}
                  dateTop={placeKindShort(item.kind) ?? "Place"}
                  dateMain={String(index + 1).padStart(2, "0")}
                />
              ))}
            </div>
          </section>
        )}

        <DetailFooter
          lastChecked={calendarDate(place.lastChecked)}
          thanksTo={place.thanksTo}
          website={place.website}
          reportHref={`${path}/report`}
        />
      </main>
    </>
  );
}
