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
import { COMPANIES_HREF } from "@/lib/nav";
import { getCompany, getCompanySlugs } from "@/sanity/company";
import { dataset, projectId } from "@/sanity/env";
import {
  areaLabel,
  calendarDate,
  companyKindLabel,
  companyKindShort,
  companySignalLabel,
  companySignalsCount,
  companySizeLabel,
  companyWorkStyleLabel,
  dateRange,
  joinMeta,
} from "@/sanity/format";
import { descriptionComponents } from "../../_components/description";

// Company detail page. Figma: Design > 03 > "Companies / Detail / Desktop" (10403:9955), the
// panel beside the list column. Figma has no mobile Companies frame, so on phones it follows
// "Events / Detail / Mobile" (10340:8314): full-width, back link in the header, stacked buttons.

// Prerender every published company at build time; an empty dataset falls back to a slug no
// company has, which renders the 404 (Cache Components needs at least one entry). See events/[slug].
export async function generateStaticParams() {
  const slugs = await getCompanySlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-companies-yet" }];
}

export async function generateMetadata({ params }: PageProps<"/companies/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) return { title: "Company not found · enkinerva" };
  return { title: `${company.name} · enkinerva`, description: company.summary ?? undefined };
}

// One shell for every company page (Partial Prefetching); the slug is read inside Suspense.
export default function CompanyPage({ params }: PageProps<"/companies/[slug]">) {
  return (
    <Suspense fallback={<CompanyDetailFallback />}>
      <CompanyDetail params={params} />
    </Suspense>
  );
}

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

const factLabels = ["Kind", "Size", "Work style", "Area", "Site stack", "Signals", "Careers", "Last checked"];

function CompanyDetailFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Companies" path="" title={<span className="invisible">Loading</span>} />
      <FactsGrid>
        {factLabels.map((label) => (
          <Fact key={label} label={label} />
        ))}
      </FactsGrid>
    </main>
  );
}

async function CompanyDetail({ params }: Pick<PageProps<"/companies/[slug]">, "params">) {
  const { slug } = await params;
  const company = await getCompany(slug);
  if (!company) notFound();

  const kind = companyKindLabel(company.kind);
  const stack = (company.stack ?? []).filter((name): name is string => Boolean(name));
  const signals = company.signals ?? [];
  const topics = company.topics ?? [];
  const path = `/companies/${company.slug}`;

  return (
    <>
      <MobileHeader variant="detail" backLabel="Companies" backHref={COMPANIES_HREF} path={path} />
      <main className={mainClasses}>
        <DetailHeader
          breadcrumb={kind ? `Companies / ${kind}` : "Companies"}
          path={path}
          title={company.name}
          summary={company.summary}
        />

        {/* Eight Facts in the Figma order. Kind on Deep Teal and Last checked on Peach, as on
            the other detail pages. Careers points at the button below rather than repeating
            the link. */}
        <FactsGrid>
          <Fact label="Kind" value={kind} tone="alternate" />
          <Fact label="Size" value={companySizeLabel(company.size)} />
          <Fact label="Work style" value={companyWorkStyleLabel(company.workStyle)} />
          <Fact label="Area" value={areaLabel(company.area)} />
          <Fact label="Site stack" value={stack.length > 0 ? stack.join(", ") : undefined} />
          <Fact label="Signals" value={companySignalsCount(signals)} />
          <Fact label="Careers" value={company.careersUrl ? "Linked below" : undefined} />
          <Fact label="Last checked" value={calendarDate(company.lastChecked)} tone="peach" />
        </FactsGrid>

        {company.whyListed && <Callout eyebrow="Why it's listed" text={company.whyListed} />}

        {/* One Primary action per page (decision 0004): Careers when there's a careers link, as in
            Figma; otherwise Website takes its place. Each button shows only when its link exists. */}
        {(company.careersUrl || company.website) && (
          <div className="flex flex-col gap-xxsmall @xl:flex-row">
            {company.careersUrl && <Button text="Careers" href={company.careersUrl} />}
            {company.website && (
              <Button text="Website" href={company.website} variant={company.careersUrl ? "secondary" : "primary"} />
            )}
          </div>
        )}

        {company.image?.asset && (
          <div className="relative aspect-video overflow-hidden bg-background-secondary">
            <Image
              src={company.image}
              alt={company.image.alt ?? ""}
              projectId={projectId}
              dataset={dataset}
              fill
              sizes="(min-width: 64rem) 58rem, 100vw"
              className="object-cover"
              placeholder={company.image.asset.metadata?.lqip ? "blur" : "empty"}
            />
          </div>
        )}

        {company.description && company.description.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="About" />
            <div className="flex flex-col gap-xxsmall text-text-primary">
              <PortableText value={company.description} components={descriptionComponents} />
            </div>
          </section>
        )}

        {signals.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Signals" rightLabel={companySignalsCount(signals)} />
            <ul className="flex flex-wrap gap-xtiny">
              {signals.map((signal) => (
                <li key={signal}>
                  <Tag text={companySignalLabel(signal)} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Where and who: the site stack (not a link: tools have no pages), the events the
            company hosts, and its topics, in the Figma order. */}
        {(stack.length > 0 || company.events.length > 0 || topics.length > 0) && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="Where and who" />
            <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
              {stack.length > 0 && (
                <Card
                  eyebrow="Site stack / Stack"
                  title={stack.join(", ")}
                  meta={company.siteNotes}
                  surface="deep-teal"
                />
              )}
              {company.events.map(
                (event) =>
                  event.startDate && (
                    <Card
                      key={event._id}
                      eyebrow="Hosts or sponsors / Event"
                      title={event.name}
                      href={`/events/${event.slug}`}
                      meta={joinMeta(dateRange(event.startDate, event.endDate), event.venueName)}
                      surface="foreground"
                    />
                  ),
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

        {/* More like this: companies that build the same way (shared stack and topics, then
            A–Z). The Date box shows the short kind and a number, as in the Figma design. */}
        {company.related.length > 0 && (
          <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
            <SectionHeader title="More like this" variant="band" />
            <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
              {company.related.map((item, index) => (
                <BoxRow
                  key={item._id}
                  name={item.name}
                  meta={joinMeta(
                    item.neighborhood ?? areaLabel(item.area),
                    companySizeLabel(item.size),
                    companyWorkStyleLabel(item.workStyle),
                  )}
                  href={`/companies/${item.slug}`}
                  dateTop={companyKindShort(item.kind) ?? "Company"}
                  dateMain={String(index + 1).padStart(2, "0")}
                />
              ))}
            </div>
          </section>
        )}

        <DetailFooter
          lastChecked={calendarDate(company.lastChecked)}
          thanksTo={company.thanksTo}
          website={company.website}
          reportHref={`${path}/report`}
        />
      </main>
    </>
  );
}
