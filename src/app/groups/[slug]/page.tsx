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
import { GROUPS_HREF } from "@/lib/nav";
import { dataset, projectId } from "@/sanity/env";
import {
  angleLabel,
  areaLabel,
  calendarDate,
  costLabel,
  dateRange,
  formatLabel,
  frequencyLabel,
  groupKindLabel,
  groupKindShort,
  joinMeta,
  meetupDate,
  timeOfDay,
  unlessSame,
} from "@/sanity/format";
import { getGroup, getGroupSlugs, getNextMeetup } from "@/sanity/group";
import { descriptionComponents } from "../../_components/description";

// Group detail page. Figma: Design > 03 > "Groups / Detail / Desktop" (10403:9316), the panel
// beside the list column. Figma has no mobile Groups frame, so on phones it follows
// "Events / Detail / Mobile" (10340:8314): full-width, back link in the header, stacked buttons.

// Prerender every published group at build time; an empty dataset falls back to a slug no group
// has, which renders the 404 (Cache Components needs at least one entry). See events/[slug].
export async function generateStaticParams() {
  const slugs = await getGroupSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-groups-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/groups/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const group = await getGroup(slug);
  if (!group) return { title: "Group not found · enkinerva" };
  return { title: `${group.name} · enkinerva`, description: group.summary ?? undefined };
}

// One shell for every group page (Partial Prefetching); the slug is read inside Suspense.
export default function GroupPage({ params }: PageProps<"/groups/[slug]">) {
  return (
    <Suspense fallback={<GroupDetailFallback />}>
      <GroupDetail params={params} />
    </Suspense>
  );
}

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

const factLabels = ["Kind", "Frequency", "Format", "Cost", "Angle", "Usually meets", "Area", "Last checked"];

function GroupDetailFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Groups" path="" title={<span className="invisible">Loading</span>} />
      <FactsGrid>
        {factLabels.map((label) => (
          <Fact key={label} label={label} />
        ))}
      </FactsGrid>
    </main>
  );
}

async function GroupDetail({ params }: Pick<PageProps<"/groups/[slug]">, "params">) {
  const { slug } = await params;
  const group = await getGroup(slug);
  if (!group) notFound();

  const next = group.calendarFeedUrl ? await getNextMeetup(group.calendarFeedUrl) : null;
  const kind = groupKindLabel(group.kind);
  const topics = group.topics ?? [];
  const upcoming = group.upcoming?.startDate ? group.upcoming : null;
  const path = `/groups/${group.slug}`;
  // Calendar apps subscribe to webcal:// links; the feed itself is the same address.
  const subscribeHref = group.calendarFeedUrl?.replace(/^https?:/i, "webcal:");
  const nextDate = meetupDate(next);

  return (
    <>
      <MobileHeader variant="detail" backLabel="Groups" backHref={GROUPS_HREF} path={path} />
      <main className={mainClasses}>
        <DetailHeader
          breadcrumb={kind ? `Groups / ${kind}` : "Groups"}
          path={path}
          title={group.name}
          summary={group.summary}
        />

        {/* Eight Facts in the Figma order. Kind on Deep Teal and Last checked on Peach, as the
            Date and Last checked facts on an event page. */}
        <FactsGrid>
          <Fact label="Kind" value={kind} tone="alternate" />
          <Fact label="Frequency" value={frequencyLabel(group.frequency)} />
          <Fact label="Format" value={formatLabel(group.format)} />
          <Fact label="Cost" value={costLabel(group.cost)} />
          <Fact label="Angle" value={angleLabel(group.angle)} />
          <Fact label="Usually meets" value={group.usualPlaceName} />
          <Fact label="Area" value={areaLabel(group.area)} />
          <Fact label="Last checked" value={calendarDate(group.lastChecked)} tone="peach" />
        </FactsGrid>

        {/* Join is the page's one Primary action (decision 0004); Subscribe adds the group's
            calendar to the visitor's own. Each shows only when its link exists. */}
        {(group.joinUrl || subscribeHref) && (
          <div className="flex flex-col gap-xxsmall @xl:flex-row">
            {group.joinUrl && <Button text="Join the group" href={group.joinUrl} />}
            {subscribeHref && <Button text="Subscribe to calendar" href={subscribeHref} variant="secondary" />}
          </div>
        )}

        {/* Next meetup: read from the group's calendar feed, refreshed hourly (decision 0008).
            Hidden when the feed has no upcoming date or can't be read. */}
        {next && (
          <section className="flex flex-col gap-xxsmall border-t-default border-border-primary pt-small">
            <SectionHeader title="Next meetup" rightLabel="From the group's calendar feed" />
            <BoxRow
              name={next.title || "Meetup"}
              meta={joinMeta(next.allDay ? "All day" : timeOfDay(next.start), next.location, costLabel(group.cost))}
              href={group.joinUrl ?? group.website ?? subscribeHref ?? path}
              dateTop={nextDate.top}
              dateMain={nextDate.main}
              highlight
            />
            <p className="font-heading text-label uppercase text-text-secondary">
              Updates on its own from the group&apos;s public calendar
            </p>
          </section>
        )}

        {group.image?.asset && (
          <div className="relative aspect-video overflow-hidden bg-background-secondary">
            <Image
              src={group.image}
              alt={group.image.alt ?? ""}
              projectId={projectId}
              dataset={dataset}
              fill
              sizes="(min-width: 64rem) 58rem, 100vw"
              className="object-cover"
              placeholder={group.image.asset.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        )}

        {group.description && group.description.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="About" />
            <div className="flex flex-col gap-xxsmall text-text-primary">
              <PortableText value={group.description} components={descriptionComponents} />
            </div>
          </section>
        )}

        {(group.usualPlaceName || upcoming || topics.length > 0) && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Where and who" />
            <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
              {group.usualPlaceName && (
                <Card
                  eyebrow="Usually meets at / Place"
                  title={group.usualPlaceName}
                  href={group.usualPlace?.slug ? `/places/${group.usualPlace.slug}` : undefined}
                  meta={
                    group.usualPlace
                      ? joinMeta(group.usualPlace.neighborhood, areaLabel(group.area))
                      : unlessSame(areaLabel(group.area), group.usualPlaceName)
                  }
                  surface="deep-teal"
                />
              )}
              {upcoming?.startDate && (
                <Card
                  eyebrow="Upcoming / Event"
                  title={upcoming.name}
                  href={`/events/${upcoming.slug}`}
                  meta={`${dateRange(upcoming.startDate, upcoming.endDate)} · organized by this group`}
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

        {/* More like this: groups have no single date, so the Date box shows the kind and a
            number, as in the Figma design. */}
        {group.related.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="More like this" variant="band" />
            <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
              {group.related.map((item, index) => (
                <BoxRow
                  key={item._id}
                  name={item.name}
                  meta={joinMeta(
                    frequencyLabel(item.frequency),
                    item.usualPlaceName ?? areaLabel(item.area),
                    costLabel(item.cost),
                  )}
                  href={`/groups/${item.slug}`}
                  dateTop={groupKindShort(item.kind) ?? "Group"}
                  dateMain={String(index + 1).padStart(2, "0")}
                />
              ))}
            </div>
          </section>
        )}

        <DetailFooter
          lastChecked={calendarDate(group.lastChecked)}
          thanksTo={group.thanksTo}
          website={group.website}
          reportHref={`${path}/report`}
        />
      </main>
    </>
  );
}
