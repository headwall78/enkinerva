import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortableText } from "next-sanity";
import { Image } from "next-sanity/image";
import { BoxRow } from "@/components/BoxRow";
import { Button } from "@/components/Button";
import { Callout } from "@/components/Callout";
import { Card } from "@/components/Card";
import { DetailFooter } from "@/components/DetailFooter";
import { DetailHeader } from "@/components/DetailHeader";
import { Fact, FactsGrid } from "@/components/Fact";
import { MobileHeader } from "@/components/MobileHeader";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import { RESOURCES_HREF } from "@/lib/nav";
import { dataset, projectId } from "@/sanity/env";
import {
  angleLabel,
  areaLabel,
  calendarDate,
  calendarMonth,
  joinMeta,
  resourceKindLabel,
  resourceKindShort,
  resourcePricingLabel,
} from "@/sanity/format";
import { getResource, getResourceSlugs } from "@/sanity/resource";
import { descriptionComponents } from "../../_components/description";

// Resource detail page. Figma: Design > 03 > "Resources / Detail / Desktop" (10403:10269), the
// panel beside the list column. Figma has no mobile Resources frame, so on phones it follows
// "Events / Detail / Mobile" (10340:8314): full-width, back link in the header, stacked buttons.

// Prerender every published resource at build time; an empty dataset falls back to a slug no
// resource has, which renders the 404 (Cache Components needs at least one entry). See events/[slug].
export async function generateStaticParams() {
  const slugs = await getResourceSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-resources-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/resources/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const resource = await getResource(slug);
  if (!resource) return { title: "Resource not found · enkinerva" };
  return { title: `${resource.name} · enkinerva`, description: resource.summary ?? undefined };
}

// One shell for every resource page (Partial Prefetching); the slug is read inside Suspense.
export default function ResourcePage({ params }: PageProps<"/resources/[slug]">) {
  return (
    <Suspense fallback={<ResourceDetailFallback />}>
      <ResourceDetail params={params} />
    </Suspense>
  );
}

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

const factLabels = ["Kind", "Pricing", "Author", "Angle", "Works with", "Area", "Tested", "Last checked"];

function ResourceDetailFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Resources" path="" title={<span className="invisible">Loading</span>} />
      <FactsGrid>
        {factLabels.map((label) => (
          <Fact key={label} label={label} />
        ))}
      </FactsGrid>
    </main>
  );
}

async function ResourceDetail({ params }: Pick<PageProps<"/resources/[slug]">, "params">) {
  const { slug } = await params;
  const resource = await getResource(slug);
  if (!resource) notFound();

  const kind = resourceKindLabel(resource.kind);
  const worksWith = (resource.worksWith ?? []).filter((name): name is string => Boolean(name));
  const tested = calendarMonth(resource.testedOn);
  const topics = resource.topics ?? [];
  const path = `/resources/${resource.slug}`;

  return (
    <>
      <MobileHeader variant="detail" backLabel="Resources" backHref={RESOURCES_HREF} path={path} />
      <main className={mainClasses}>
        <DetailHeader
          breadcrumb={kind ? `Resources / ${kind}` : "Resources"}
          path={path}
          title={resource.name}
          summary={resource.summary}
        />

        {/* Eight Facts in the Figma order. Kind on Deep Teal and Last checked on Peach, as on
            the other detail pages. Untested is an empty tile, not "No": the site only says
            what Roy has tried. */}
        <FactsGrid>
          <Fact label="Kind" value={kind} tone="alternate" />
          <Fact label="Pricing" value={resourcePricingLabel(resource.pricing)} />
          <Fact label="Author" value={resource.author} />
          <Fact label="Angle" value={angleLabel(resource.angle)} />
          <Fact label="Works with" value={worksWith.length > 0 ? worksWith.join(", ") : undefined} />
          <Fact label="Area" value={areaLabel(resource.area)} />
          <Fact label="Tested" value={tested && `Yes, ${tested}`} />
          <Fact label="Last checked" value={calendarDate(resource.lastChecked)} tone="peach" />
        </FactsGrid>

        {/* One Primary action per page (decision 0004): the resource itself. Website is the
            maker's own site, when it's a different one. */}
        {(resource.resourceUrl || resource.website) && (
          <div className="flex flex-col gap-xxsmall @xl:flex-row">
            {resource.resourceUrl && <Button text="Open resource" href={resource.resourceUrl} />}
            {resource.website && (
              <Button text="Website" href={resource.website} variant={resource.resourceUrl ? "secondary" : "primary"} />
            )}
          </div>
        )}

        {resource.image?.asset && (
          <div className="relative aspect-video overflow-hidden bg-background-secondary">
            <Image
              src={resource.image}
              alt={resource.image.alt ?? ""}
              projectId={projectId}
              dataset={dataset}
              fill
              sizes="(min-width: 64rem) 58rem, 100vw"
              className="object-cover"
              placeholder={resource.image.asset.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        )}

        {resource.description && resource.description.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="About" />
            <div className="flex flex-col gap-xxsmall text-text-primary">
              <PortableText value={resource.description} components={descriptionComponents} />
            </div>
          </section>
        )}

        {resource.testedNote && (
          <Callout
            eyebrow={tested ? `Field note · tested ${tested}` : "Field note"}
            text={resource.testedNote}
            tone="foreground"
          />
        )}

        {/* Where and who: what it works with and who made it (not links: neither has a page), and
            its topics, in the Figma order. */}
        {(worksWith.length > 0 || resource.author || topics.length > 0) && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Where and who" />
            <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
              {worksWith.length > 0 && (
                <Card
                  eyebrow="Works with / Stack"
                  title={worksWith.join(", ")}
                  meta={resource.worksWithNote}
                  surface="deep-teal"
                />
              )}
              {resource.author && (
                <Card eyebrow="By / Author" title={resource.author} meta={resource.authorNote} surface="foreground" />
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

        {/* More like this: shared topics and tools, then A–Z, with kinds mixed. The Date box
            shows the short kind and a number, as in the Figma design. */}
        {resource.related.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="More like this" variant="band" />
            <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
              {resource.related.map((item, index) => (
                <BoxRow
                  key={item._id}
                  name={item.name}
                  meta={joinMeta(resourcePricingLabel(item.pricing), angleLabel(item.angle))}
                  href={`/resources/${item.slug}`}
                  dateTop={resourceKindShort(item.kind) ?? "Resource"}
                  dateMain={String(index + 1).padStart(2, "0")}
                />
              ))}
            </div>
          </section>
        )}

        <DetailFooter
          lastChecked={calendarDate(resource.lastChecked)}
          thanksTo={resource.thanksTo}
          website={resource.website}
          reportHref={`${path}/report`}
        />
      </main>
    </>
  );
}
