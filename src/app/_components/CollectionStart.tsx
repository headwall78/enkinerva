import type { ReactNode } from "react";
import { BoxRow } from "@/components/BoxRow";
import { Card } from "@/components/Card";
import { DetailHeader } from "@/components/DetailHeader";
import { SectionHeader } from "@/components/SectionHeader";
import { TagLinks } from "@/components/TagLinks";
import { type EntryRow, position } from "@/lib/guide";
import { alsoInTheGuide, type GuideEntry, guideEntries, highlights } from "@/lib/highlights";
import { topicLinks } from "@/lib/nav";
import type { EntryKind } from "@/lib/submission";
import { getEventsList } from "@/sanity/event";
import { meetingThisWeek, weekRange } from "@/sanity/format";
import { getGuide } from "@/sanity/guide";
import { getTopics } from "@/sanity/topic";

/**
 * A category's opening page: the desktop panel beside its list when nothing is open. Each one has
 * its own words, its own picks and its own ending (Roy, 2026-12-29); before, all five showed the
 * same "This week" (Figma "This week / Desktop", 10338:8136), so every category began with the
 * same event.
 *
 * What has a date leads with dates (events, groups); the rest lead with cards. Every page closes
 * with a Peach band over one entry from each other collection (decision 0004: one band per page,
 * on its last section). Hidden below lg, where the page is the list itself.
 */
type Opening = {
  /** Green, top left. It says what the collection is, since the list beside it has the name. */
  eyebrow: string;
  title: string;
  summary: string;
  /** On the Peach band */
  closing: string;
};

const openings: Record<EntryKind, Opening> = {
  event: {
    eyebrow: "On the calendar",
    title: "What’s on next",
    summary: "The next few worth leaving the house for. The rest are in the list, by month.",
    closing: "Between events",
  },
  group: {
    eyebrow: "On repeat",
    title: "Find your people",
    summary: "Meetups, talk series and online communities that keep happening.",
    closing: "Between meetups",
  },
  place: {
    eyebrow: "On the map",
    title: "Where it happens",
    summary: "Places to work, make things and meet, from quiet tables to big halls.",
    closing: "While you’re out",
  },
  company: {
    eyebrow: "On the job",
    title: "Who builds like this",
    summary: "Companies where design engineering visibly happens. Each page says why it’s listed.",
    closing: "Outside the office",
  },
  resource: {
    eyebrow: "On the shelf",
    title: "Worth keeping open",
    summary: "Tools, courses and reading for people who design and build for the web.",
    closing: "Away from the screen",
  },
};

const PICKS = 3;

export async function CollectionStart({ kind }: { kind: EntryKind }) {
  const [guide, topics, { now }] = await Promise.all([getGuide(), getTopics(), getEventsList()]);
  const entries = guideEntries(guide);
  const opening = openings[kind];
  const row = ({ id, href, name, text }: GuideEntry, index: number): EntryRow => ({
    id,
    href,
    name,
    meta: text.meta,
    dateTop: text.date?.top ?? text.kindShort,
    dateMain: text.date?.main ?? position(index),
  });
  const byId = new Map(entries.group.map((entry) => [entry.id, entry]));
  const groupRows = (groups: { _id: string }[]) => groups.flatMap(({ _id }) => byId.get(_id) ?? []).map(row);

  const usedHere = new Set(entries[kind].flatMap(({ topicSlugs }) => topicSlugs ?? []));
  const tags = topicLinks(topics.filter(({ slug }) => slug && usedHere.has(slug)));

  const nextMeetups = guide.groups
    .flatMap((group) => (group.next ? [{ _id: group._id, start: Date.parse(group.next.start) }] : []))
    .sort((a, b) => a.start - b.start)
    .slice(0, PICKS);
  const dated = kind === "group" ? new Set(nextMeetups.map(({ _id }) => _id)) : new Set<string>();
  const picks = highlights(entries[kind].filter(({ id }) => !dated.has(id))).slice(0, PICKS);

  return (
    <main className="@container mx-auto hidden max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large lg:flex">
      <DetailHeader breadcrumb={opening.eyebrow} title={opening.title} summary={opening.summary} />

      {kind === "event" && (
        <>
          <Rows title="Next up" rows={entries.event.slice(0, PICKS).map(row)} highlightFirst />
          <Rows
            title="Groups meeting this week"
            rightLabel={weekRange(new Date(now))}
            rows={groupRows(meetingThisWeek(guide.groups, new Date(now)))}
          />
        </>
      )}
      {kind === "group" && <Rows title="Meeting next" rows={groupRows(nextMeetups)} highlightFirst />}
      {kind !== "event" && picks.length > 0 && (
        <Section>
          <SectionHeader title={kind === "group" ? "Also worth joining" : "Good places to start"} />
          <Picks picks={picks} />
        </Section>
      )}

      {tags.length > 0 && (
        <Section>
          <SectionHeader title="By topic" />
          <TagLinks items={tags} arrow />
        </Section>
      )}

      <Rows title={opening.closing} rows={alsoInTheGuide(entries, kind)} band />
    </main>
  );
}

const surfaces = ["deep-teal", "foreground", "default"] as const;

/** Up to three entries as cards, coloured by position like "Where and who" on the entry pages. */
function Picks({ picks }: { picks: GuideEntry[] }) {
  return (
    <div className="grid grid-cols-1 gap-small @xl:grid-cols-3">
      {picks.map(({ id, href, name, summary, text }, index) => (
        <Card
          key={id}
          eyebrow={text.kindName}
          title={name}
          meta={summary ?? text.meta}
          href={href}
          surface={surfaces[index]}
        />
      ))}
    </div>
  );
}

function Section({ children }: { children: ReactNode }) {
  return (
    <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">{children}</section>
  );
}

type RowsProps = {
  title: string;
  rightLabel?: string;
  rows: EntryRow[];
  /** The Peach Date box, for the single next item */
  highlightFirst?: boolean;
  /** The page's last section */
  band?: boolean;
};

function Rows({ title, rightLabel, rows, highlightFirst = false, band = false }: RowsProps) {
  if (rows.length === 0) return null;
  return (
    <Section>
      <SectionHeader title={title} rightLabel={rightLabel} variant={band ? "band" : "default"} />
      <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
        {rows.map(({ id, ...row }, index) => (
          <BoxRow key={id} {...row} highlight={highlightFirst && index === 0} />
        ))}
      </div>
    </Section>
  );
}
