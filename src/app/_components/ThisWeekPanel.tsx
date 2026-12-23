import { BoxRow } from "@/components/BoxRow";
import { DetailHeader } from "@/components/DetailHeader";
import { SectionHeader } from "@/components/SectionHeader";
import {
  areaLabel,
  costLabel,
  dayOfMonth,
  groupByWhen,
  joinMeta,
  kindLabel,
  meetingThisWeek,
  meetupDate,
  monthShort,
  timeOfDay,
  weekRange,
} from "@/sanity/format";
import type { GroupListItem } from "@/sanity/group";
import type { EVENTS_LIST_QUERY_RESULT } from "@/sanity/sanity.types";

/**
 * "This week": the desktop panel beside a list column when nothing is selected
 * (Design > "This week / Desktop", 10338:8136). Shared by /events, /groups and /places.
 *
 * Happening (events this week) and Groups meeting (groups whose next meetup, from their calendar
 * feeds, is this week). Featured and Recently added come with the other collections. With no
 * events this week, Happening becomes Coming up with the next three; Groups meeting is left out
 * when no group meets. In _components (a private folder): it isn't a route.
 */
export type ThisWeekPanelProps = {
  events: EVENTS_LIST_QUERY_RESULT;
  /** When the list was fetched (ISO): the week is counted from here. */
  now: string;
  /** The URL shown top right: "/events", "/groups" */
  path: string;
  /** Every group with its next meetup, for Groups meeting */
  groups: GroupListItem[];
};

export function ThisWeekPanel({ events, now, path, groups }: ThisWeekPanelProps) {
  const thisWeek = groupByWhen(events, new Date(now)).find((group) => group.key === "this-week");
  const rows = thisWeek?.items ?? events.slice(0, 3);
  const meeting = meetingThisWeek(groups, new Date(now));

  return (
    <main className="mx-auto hidden max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large md:flex">
      <DetailHeader
        breadcrumb="Nothing selected"
        path={path}
        title="This week"
        summary={`${weekRange(new Date(now))}. What's on and who's meeting. Pick anything on the left to open it here.`}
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
                meta={joinMeta(kindLabel(event.kind), event.venueName, costLabel(event.cost))}
              />
            ))}
          </div>
        </section>
      )}
      {meeting.length > 0 && (
        <section className="flex flex-col gap-xxsmall border-t-default border-border-primary pt-small">
          <SectionHeader title="Groups meeting" rightLabel={`${meeting.length} this week`} />
          <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
            {meeting.map((group) => {
              const next = group.next;
              if (!next) return null;
              const date = meetupDate(next, "weekday");
              return (
                <BoxRow
                  key={group._id}
                  href={`/groups/${group.slug}`}
                  name={group.name}
                  dateTop={date.top}
                  dateMain={date.main}
                  meta={joinMeta(
                    next.allDay ? "All day" : timeOfDay(next.start),
                    group.usualPlaceName ?? areaLabel(group.area),
                    costLabel(group.cost),
                  )}
                />
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}
