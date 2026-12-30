"use client";

import { useId, useMemo, useState } from "react";
import { GroupHeading } from "@/components/GroupHeading";
import { CollectionListHeader } from "@/components/CollectionListHeader";
import { LabelTab } from "@/components/LabelTab";
import { ListRow } from "@/components/ListRow";
import { NoMatches } from "@/components/NoMatches";
import { Tag } from "@/components/Tag";
import { matches, searchWords, eventText } from "@/lib/search";
import {
  angleLabel,
  areaLabel,
  dayOfMonth,
  groupByMonth,
  groupByWhen,
  joinMeta,
  kindLabel,
  monthShort,
} from "@/sanity/format";
import type { EVENTS_LIST_QUERY_RESULT } from "@/sanity/sanity.types";

/**
 * The events list, in its two Figma forms:
 * - column: the desktop list column (Design > "Events / Detail / Desktop", 10334:6960).
 *   Grouped by month; rows show place · area and the angle tag.
 * - page: the mobile list page ("Events / List / Mobile", 10340:8170). Grouped This week /
 *   This month / Later, with kind chips that scroll sideways; rows show kind · place · angle.
 *
 * A client component because search, the kind chips and folding groups all change what's
 * shown without a round trip. The events arrive already fetched and cached on the server.
 *
 * Not built yet: the Filters button and its active-filter chips (the filter panel has no
 * design yet), so the search bar is the input alone.
 */
type Event = EVENTS_LIST_QUERY_RESULT[number];

export type EventsListProps = {
  events: Event[];
  /** When the events were fetched (ISO): "This week" is counted from here. */
  now: string;
  variant: "column" | "page";
  /** Slug of the event open in the detail panel */
  selectedSlug?: string | null;
};

export function EventsList({ events, now, variant, selectedSlug }: EventsListProps) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const id = useId();
  const isColumn = variant === "column";

  // Kinds that have at least one event, in order of their first event.
  const kinds = useMemo(
    () => [...new Set(events.map((event) => event.kind).filter((value) => value !== null))],
    [events],
  );

  const words = searchWords(query);
  const shown = events.filter((event) => (!kind || event.kind === kind) && matches(eventText(event), words));
  const groups = isColumn ? groupByMonth(shown) : groupByWhen(shown, new Date(now));

  const toggle = (key: string) =>
    setClosed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  return (
    <div className="flex flex-col">
      <CollectionListHeader
        variant={variant}
        eyebrow="01 / Collection"
        title="Events"
        countLabel={`${events.length} upcoming`}
        description="Big, well-announced events only. Reviewed weekly."
        searchLabel="Search events"
        query={query}
        onQueryChange={setQuery}
        showSearch={events.length > 0}
      />

      {!isColumn && kinds.length > 1 && (
        <div
          role="group"
          aria-label="Kind"
          className="flex gap-xtiny overflow-x-auto px-xxsmall pb-xxsmall [scrollbar-width:none]"
        >
          {[null, ...kinds].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className="shrink-0 cursor-pointer"
            >
              <Tag text={value ? kindLabel(value) : "All"} variant={kind === value ? "selected" : "outline"} />
            </button>
          ))}
        </div>
      )}

      {events.length === 0 && <NoUpcoming gutter={gutter} />}

      {events.length > 0 && shown.length === 0 && (
        <NoMatches
          heading={`Nothing matches${words.length ? ` “${query.trim()}”` : " that kind"}.`}
          hint="Search looks at event names, summaries, kinds, places and topics."
          onClear={() => {
            setQuery("");
            setKind(null);
          }}
          searched={query}
          kind="event"
          gutter={gutter}
        />
      )}

      {groups.map((group) => {
        const open = !closed.has(group.key);
        const rowsId = `${id}-${group.key}`;
        return (
          <section key={group.key} aria-label={group.title}>
            <GroupHeading
              title={group.title}
              count={group.items.length}
              open={open}
              onToggle={() => toggle(group.key)}
              controls={rowsId}
            />
            <ul id={rowsId} hidden={!open}>
              {group.items.map((event) => (
                <li key={event._id}>
                  <ListRow
                    href={`/events/${event.slug}`}
                    name={event.name}
                    dateTop={event.startDate ? monthShort(event.startDate) : "—"}
                    dateMain={event.startDate ? dayOfMonth(event.startDate) : "—"}
                    meta={
                      isColumn
                        ? joinMeta(event.venueName, areaLabel(event.area))
                        : joinMeta(kindLabel(event.kind), event.venueName, angleLabel(event.angle))
                    }
                    tag={angleLabel(event.angle)}
                    size={isColumn ? "desktop" : "mobile"}
                    selected={event.slug === selectedSlug}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/**
 * Empty state, Figma "Empty / No upcoming events" (10403:11282): a line-pattern tile with a
 * tab, a plain heading and a line on what to do instead. The design's two buttons (Browse
 * groups, Past events) wait for those pages.
 */
function NoUpcoming({ gutter }: { gutter: string }) {
  return (
    <div className={`flex flex-col gap-xxsmall ${gutter}`}>
      <div className="h-xlarge border-default border-border-primary p-tiny pattern-hairline">
        <LabelTab text="Quiet stretch" />
      </div>
      <p className="font-heading text-h5 text-text-primary">No big events on the calendar right now.</p>
      <p className="font-body text-small text-text-secondary">
        Big events get announced in waves. Check back soon.
      </p>
    </div>
  );
}
