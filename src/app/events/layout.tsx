import { Suspense } from "react";
import { CollectionShell } from "@/components/CollectionShell";
import { aboutItem, sections } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { EventsList } from "./EventsList";
import { SelectedEventsList } from "./SelectedEventsList";

// Event pages on desktop: the collection shell (rail, list column, page) with the events list in
// the column. The list reads the URL to mark the open event, so it sits in Suspense: layouts are
// shared shells under Partial Prefetching, and the fallback is the same list with nothing
// selected. Below md the shell's rail and column are hidden; the mobile list is /events itself.
export default async function EventsLayout({ children }: LayoutProps<"/events">) {
  const { events, now } = await getEventsList();

  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="events"
      listLabel="Events list"
      list={
        <Suspense fallback={<EventsList events={events} now={now} variant="column" />}>
          <SelectedEventsList events={events} now={now} variant="column" />
        </Suspense>
      }
    >
      {children}
    </CollectionShell>
  );
}
