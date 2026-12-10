import type { Metadata } from "next";
import { BoxRow } from "@/components/BoxRow";
import { DetailHeader } from "@/components/DetailHeader";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { SectionHeader } from "@/components/SectionHeader";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import {
  costLabel,
  dayOfMonth,
  groupByWhen,
  joinMeta,
  kindLabel,
  monthShort,
  weekRange,
} from "@/sanity/format";
import { EventsList } from "./EventsList";

export const metadata: Metadata = {
  title: "Events · enkinerva",
  description: "Big, well-announced design and front-end events in the Bay Area.",
};

// /events. Two different screens from one URL, as in Figma:
// - desktop: nothing selected yet, so the panel beside the list column shows "This week"
//   (Design > "This week / Desktop", 10338:8136). Only its Happening section exists so far:
//   Groups meeting, Featured and Recently added need the other collections.
// - mobile: the list itself, with the tab bar ("Events / List / Mobile", 10340:8170).
export default async function EventsPage() {
  const { events, now } = await getEventsList();
  const thisWeek = groupByWhen(events, new Date(now)).find((group) => group.key === "this-week");
  // With nothing on this week, the panel shows what's next instead of an empty section.
  const rows = thisWeek?.items ?? events.slice(0, 3);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <EventsList events={events} now={now} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="events" />
      </div>

      <main className="mx-auto hidden max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large md:flex">
        <DetailHeader
          breadcrumb="Nothing selected"
          path="/events"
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
    </>
  );
}
