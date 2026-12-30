import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { BoxRow } from "@/components/BoxRow";
import { Button } from "@/components/Button";
import { CollectionShell } from "@/components/CollectionShell";
import { DetailHeader } from "@/components/DetailHeader";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import type { EntryRow } from "@/lib/guide";
import { aboutItem, sections, SUGGEST_HREF, topicHref, utilities } from "@/lib/nav";
import { getGuide } from "@/sanity/guide";
import { getTopics } from "@/sanity/topic";
import { entriesLine, relatedTopics, topicEntries } from "../topic";
import { TopicCounts, TopicGroupList, TopicGroupsProvider } from "../TopicGroups";

// Topic page. Figma: Design > 04 > "Topic / Desktop" (10338:7829): no rail item selected, since a
// topic crosses all five collections; its entries in the list column; an overview beside it.
// Figma has no phone frame, so below lg the entries join the page after "Next up" and the counts
// are left out, because each group's heading has its own (Roy, 2026-12-29).

type Props = PageProps<"/topics/[slug]">;

async function getTopicPage(params: Props["params"]) {
  const { slug } = await params;
  const [topics, guide] = await Promise.all([getTopics(), getGuide()]);
  const topic = topics.find((item) => item.slug === slug);
  if (!topic) return null;
  return { topic, slug, ...topicEntries(guide, slug), related: relatedTopics(guide, topics, slug) };
}

// Prerender every topic at build time; the fallback slug is explained in events/[slug].
export async function generateStaticParams() {
  const topics = await getTopics();
  return topics.length > 0 ? topics.map(({ slug }) => ({ slug: slug ?? "" })) : [{ slug: "no-topics-yet" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getTopicPage(params);
  if (!page) return { title: "Topic not found · enkinerva" };
  const { topic, total } = page;
  return {
    title: `${topic.name} · enkinerva`,
    description: topic.summary ?? undefined,
    // Nothing for a search engine to show until something in the guide has the topic.
    robots: total === 0 ? { index: false } : undefined,
  };
}

// The shell is the same for every topic (Partial Prefetching); the slug is read inside Suspense,
// once for the list column and once for the page. Both read the same cached lists.
export default function TopicPage({ params }: Props) {
  return (
    <TopicGroupsProvider>
      <CollectionShell
        sections={sections}
        utilities={[aboutItem]}
        listLabel="Entries in this topic"
        list={
          <Suspense fallback={<ColumnHeader title={<span className="invisible">Loading</span>} />}>
            <TopicColumn params={params} />
          </Suspense>
        }
      >
        <MobileHeader actions={utilities} />
        <Suspense fallback={<TopicFallback />}>
          <TopicDetail params={params} />
        </Suspense>
        <MobileTabBar sections={sections} />
      </CollectionShell>
    </TopicGroupsProvider>
  );
}

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

function TopicFallback() {
  return (
    <main aria-busy="true" className={mainClasses}>
      <DetailHeader breadcrumb="Topics" path="" title={<span className="invisible">Loading</span>} />
    </main>
  );
}

function ColumnHeader({ title, line }: { title: ReactNode; line?: string }) {
  return (
    <header className="flex flex-col gap-tiny border-b-default border-border-primary p-small">
      <p className="font-heading text-label uppercase text-text-secondary">Topic</p>
      <h2 className="font-heading text-h4 break-words text-text-primary">{title}</h2>
      {line && <p className="font-body text-small text-text-secondary">{line}</p>}
    </header>
  );
}

async function TopicColumn({ params }: Pick<Props, "params">) {
  const page = await getTopicPage(params);
  if (!page) return null; // The page beside it shows the 404, which replaces both.
  return (
    <>
      <ColumnHeader title={page.topic.name} line={entriesLine(page.groups)} />
      <TopicGroupList groups={page.groups} variant="column" />
    </>
  );
}

async function TopicDetail({ params }: Pick<Props, "params">) {
  const page = await getTopicPage(params);
  if (!page) notFound();
  const { topic, slug, groups, total, startHere, nextUp, related } = page;
  const count = `${total} ${total === 1 ? "entry" : "entries"}`;

  return (
    <main className={mainClasses}>
      <DetailHeader
        breadcrumb={`Topics / ${topic.name}`}
        path={topicHref(slug)}
        title={topic.name}
        summary={topic.summary}
      />

      {total === 0 && (
        <Section>
          <p className="font-body text-regular text-text-primary">
            Nothing in the guide has this topic yet. Know something that belongs here?
          </p>
          <div className="flex">
            <Button text="Suggest an entry" href={SUGGEST_HREF} variant="secondary" />
          </div>
        </Section>
      )}

      {total > 0 && (
        <Section className="hidden lg:flex">
          <SectionHeader title="In this topic" rightLabel={count} />
          <TopicCounts groups={groups} />
        </Section>
      )}

      {startHere.length > 0 && (
        <Section>
          <SectionHeader title="Start here" rightLabel="Featured" />
          <Rows rows={startHere} />
        </Section>
      )}

      {nextUp && (
        <Section>
          <SectionHeader title="Next up" rightLabel="Events in this topic" />
          <Rows rows={[nextUp]} />
        </Section>
      )}

      {total > 0 && (
        <Section className="flex lg:hidden">
          <SectionHeader title="In this topic" rightLabel={count} />
          <TopicGroupList groups={groups} variant="page" />
        </Section>
      )}

      {related.length > 0 && (
        <Section>
          <SectionHeader title="Related topics" variant="band" />
          <ul className="flex flex-wrap gap-xtiny">
            {related.map((item) => (
              <li key={item._id}>
                <Link href={topicHref(item.slug ?? "")} className="flex no-underline focus-visible:focus-ring">
                  <Tag
                    text={
                      <>
                        {item.name} <span aria-hidden="true">→</span>
                      </>
                    }
                  />
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </main>
  );
}

function Section({ className = "flex", children }: { className?: string; children: ReactNode }) {
  return (
    <section className={`flex-col gap-small border-t-default border-border-primary pt-small ${className}`}>
      {children}
    </section>
  );
}

function Rows({ rows }: { rows: EntryRow[] }) {
  return (
    <ul className="flex flex-col [&>*+*]:-mt-xxxtiny">
      {rows.map(({ id, ...row }) => (
        <li key={id}>
          <BoxRow {...row} />
        </li>
      ))}
    </ul>
  );
}
