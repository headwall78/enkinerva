import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { getGroupsList } from "@/sanity/group";
import { getPlacesList } from "@/sanity/place";
import { ThisWeekPanel } from "../_components/ThisWeekPanel";
import { PlacesList } from "./PlacesList";

export const metadata: Metadata = {
  title: "Places · enkinerva",
  description: "Coworking, maker spaces, laptop-friendly cafés and event venues in the Bay Area.",
};

// /places. As /events and /groups: on desktop nothing is selected, so the panel shows "This
// week"; on mobile it is the list itself, with the tab bar.
export default async function PlacesPage() {
  const [{ places }, { events, now }, { groups }] = await Promise.all([
    getPlacesList(),
    getEventsList(),
    getGroupsList(),
  ]);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <PlacesList places={places} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="places" />
      </div>

      <ThisWeekPanel events={events} now={now} path="/places" groups={groups} />
    </>
  );
}
