import { Suspense } from "react";
import { Rail } from "@/components/Rail";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { EventsList } from "./EventsList";
import { SelectedEventsList } from "./SelectedEventsList";

// Event pages on desktop: rail, list column, then the page (This week or an event's detail),
// as in Figma Design > "Events / Detail / Desktop" (10334:6867). The column is the width of
// Shell/list-width and keeps its place while the page scrolls: it sticks to the top of the
// window and scrolls on its own when the list is taller than the screen.
// Below md the rail and column are hidden; the mobile list is the /events page itself.
export default async function EventsLayout({ children }: LayoutProps<"/events">) {
  const { events, now } = await getEventsList();

  return (
    <div className="flex">
      <Rail sections={sections} utilities={utilities} selected="events" />
      <aside
        aria-label="Events list"
        className="hidden w-(--_sizes---shell--list-width) shrink-0 border-r-default border-border-primary md:block"
      >
        <div className="sticky top-0 max-h-dvh overflow-y-auto">
          <Suspense fallback={<EventsList events={events} now={now} variant="column" />}>
            <SelectedEventsList events={events} now={now} variant="column" />
          </Suspense>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
