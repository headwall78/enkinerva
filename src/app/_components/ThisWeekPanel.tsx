import { BoxRow } from "@/components/BoxRow";
import { DetailHeader } from "@/components/DetailHeader";
import { SectionHeader } from "@/components/SectionHeader";
import {
  costLabel,
  dayOfMonth,
  groupByWhen,
  joinMeta,
  kindLabel,
  monthShort,
  weekRange,
} from "@/sanity/format";
import type { EVENTS_LIST_QUERY_RESULT } from "@/sanity/sanity.types";

/**
 * "This week": the desktop panel beside a list column when nothing is selected
 * (Design > "This week / Desktop", 10338:8136). Shared by /events and /groups.
 *
 * Only Happening exists so far: Groups meeting comes with groups step 7, Featured and Recently
 * added with the other collections. With nothing on this week, it shows the next three events
 * instead of an empty section. In _components (a private folder): it isn't a route.
 */
export type ThisWeekPanelProps = {
  events: EVENTS_LIST_QUERY_RESULT;
  /** When the list was fetched (ISO): the week is counted from here. */
  now: string;
  /** The URL shown top right: "/events", "/groups" */
  path: string;
};

export function ThisWeekPanel({ events, now, path }: ThisWeekPanelProps) {
  const thisWeek = groupByWhen(events, new Date(now)).find((group) => group.key === "this-week");
  const rows = thisWeek?.items ?? events.slice(0, 3);

  return (
    <main className="mx-auto hidden max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large md:flex">
      <DetailHeader
        breadcrumb="Nothing selected"
        path={path}
        title="This week"
        summary={`${weekRange(new Date(now))}. What's on this week. Pick an event on the left to open it here.`}
      />
      {rows.length > 0 && (
        <section className="flex flex-col gap-xxsmall">
          <SectionHeader
            title={thisWeek ? "Happening" : "Coming up"}
            rightLabel={`${rows.length} ${rows.length === 1 ? "event" : "events"}`}
          />
          <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
            {rows.map((event) => (
              <BoxRow
                key={event._id}
                href={`/events/${event.slug}`}
                name={event.name}
                dateTop={event.startDate ? monthShort(event.startDate) : "—"}
                dateMain={event.startDate ? dayOfMonth(event.startDate) : "—"}
                meta={joinMeta(kindLabel(event.kind), event.venueText, costLabel(event.cost))}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
