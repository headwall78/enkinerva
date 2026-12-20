import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { getGroupsList } from "@/sanity/group";
import { ThisWeekPanel } from "../_components/ThisWeekPanel";
import { EventsList } from "./EventsList";

export const metadata: Metadata = {
  title: "Events · enkinerva",
  description: "Big, well-announced design and front-end events in the Bay Area.",
};

// /events. Two different screens from one URL, as in Figma:
// - desktop: nothing selected yet, so the panel beside the list column shows "This week"
//   (Design > "This week / Desktop", 10338:8136): Happening and Groups meeting so far.
// - mobile: the list itself, with the tab bar ("Events / List / Mobile", 10340:8170).
export default async function EventsPage() {
  const [{ events, now }, { groups }] = await Promise.all([getEventsList(), getGroupsList()]);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <EventsList events={events} now={now} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="events" />
      </div>

      <ThisWeekPanel events={events} now={now} path="/events" groups={groups} />
    </>
  );
}
