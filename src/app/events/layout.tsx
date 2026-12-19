import { Suspense } from "react";
import { Rail } from "@/components/Rail";
import { aboutItem, sections } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { EventsList } from "./EventsList";
import { SelectedEventsList } from "./SelectedEventsList";

// Event pages on desktop: rail, list column, then the page (This week or an event's detail),
// as in Figma Design > "Events / Detail / Desktop" (10334:6867). The column is the width of
// Shell/list-width and keeps its place while the page scrolls: like the rail, it sticks under
// the top bar, one window tall, and scrolls on its own when the list is taller than that.
// overscroll-contain keeps a scroll that reaches the list's end from moving the page, so the
// list and the page scroll independently. The row is at least one window tall, so the footer
// always starts below the fold.
// Below md the rail and column are hidden; the mobile list is the /events page itself.
export default async function EventsLayout({ children }: LayoutProps<"/events">) {
  const { events, now } = await getEventsList();

  return (
    <div className="flex md:min-h-(--shell-pane-height)">
      <Rail sections={sections} utilities={[aboutItem]} selected="events" />
      <aside
        aria-label="Events list"
        className="hidden w-(--_sizes---shell--list-width) shrink-0 border-r-default border-border-primary md:block"
      >
        <div className="sticky top-(--_sizes---shell--top-bar-height) max-h-(--shell-pane-height) overflow-y-auto overscroll-contain">
          <Suspense fallback={<EventsList events={events} now={now} variant="column" />}>
            <SelectedEventsList events={events} now={now} variant="column" />
          </Suspense>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
