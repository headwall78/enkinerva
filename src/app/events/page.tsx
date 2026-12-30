import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { CollectionStart } from "../_components/CollectionStart";
import { EventsList } from "./EventsList";

export const metadata: Metadata = {
  title: "Events · enkinerva",
  description: "Design and front-end events in the Bay Area, from conferences to evening talks.",
};

// /events. Two different screens from one URL, as in Figma:
// - desktop: no event is open yet, so the panel beside the list column is the category's own
//   opening page (CollectionStart).
// - mobile: the list itself, with the tab bar ("Events / List / Mobile", 10340:8170).
export default async function EventsPage() {
  const { events, now } = await getEventsList();

  return (
    <>
      <div className="lg:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <EventsList events={events} now={now} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="events" />
      </div>

      <CollectionStart kind="event" />
    </>
  );
}
