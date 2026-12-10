"use client";

import { useId, useMemo, useState } from "react";
import { GroupHeading } from "@/components/GroupHeading";
import { Icon } from "@/components/Icon";
import { LabelTab } from "@/components/LabelTab";
import { ListRow } from "@/components/ListRow";
import { Tag } from "@/components/Tag";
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

  const needle = query.trim().toLowerCase();
  const shown = events.filter(
    (event) =>
      (!kind || event.kind === kind) &&
      (!needle ||
        event.name?.toLowerCase().includes(needle) ||
        event.summary?.toLowerCase().includes(needle)),
  );
  const groups = isColumn ? groupByMonth(shown) : groupByWhen(shown, new Date(now));

  const toggle = (key: string) =>
    setClosed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const Heading = isColumn ? "h2" : "h1";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  return (
    <div className="flex flex-col">
      <header
        className={`flex flex-col gap-xxsmall ${gutter} ${isColumn ? "border-b-default border-border-primary" : ""}`}
      >
        {isColumn && (
          <p className="font-heading text-label uppercase text-text-secondary">01 / Collection</p>
        )}
        <div className="flex items-center justify-between gap-xxsmall">
          <Heading className={`font-heading text-text-primary ${isColumn ? "text-h4" : "text-h5"}`}>
            Events
          </Heading>
          <p className="font-heading text-label uppercase text-accent-primary">
            {events.length} upcoming
          </p>
        </div>
        {isColumn && (
          <p className="font-body text-small text-text-secondary">
            Big, well-announced events only. Reviewed weekly.
          </p>
        )}
        {events.length > 0 && (
          <label className="flex items-center gap-xtiny border-default border-border-primary px-xxsmall py-xtiny text-text-primary focus-within:border-accent-primary">
            <Icon name="search" />
            <span className="sr-only">Search events</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search events"
              className="min-w-0 flex-1 bg-transparent font-body text-small text-text-primary outline-none placeholder:text-text-secondary"
            />
          </label>
        )}
      </header>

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
        <div className={`flex flex-col items-start gap-xxsmall ${gutter}`}>
          <p className="font-heading text-h6 text-text-primary">
            Nothing matches{needle ? ` “${query.trim()}”` : " that kind"}.
          </p>
          <p className="font-body text-small text-text-secondary">
            Search looks at event names and summaries.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setKind(null);
            }}
            className="cursor-pointer border-divider border-button-secondary-text bg-button-secondary-background px-xxsmall py-xtiny font-body text-regular text-button-secondary-text hover:bg-button-secondary-background-hover"
          >
            Clear search
          </button>
        </div>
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
                        ? joinMeta(event.venueText, areaLabel(event.area))
                        : joinMeta(kindLabel(event.kind), event.venueText, angleLabel(event.angle))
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
