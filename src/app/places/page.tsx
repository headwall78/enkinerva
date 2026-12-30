import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getPlacesList } from "@/sanity/place";
import { CollectionStart } from "../_components/CollectionStart";
import { PlacesList } from "./PlacesList";

export const metadata: Metadata = {
  title: "Places · enkinerva",
  description: "Coworking, maker spaces, laptop-friendly cafés and event venues in the Bay Area.",
};

// /places. As /events: on desktop the panel is the category's own opening page; on mobile it is the
// list itself, with the tab bar.
export default async function PlacesPage() {
  const { places } = await getPlacesList();

  return (
    <>
      <div className="lg:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <PlacesList places={places} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="places" />
      </div>

      <CollectionStart kind="place" />
    </>
  );
}
