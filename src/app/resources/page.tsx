import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { getGroupsList } from "@/sanity/group";
import { getResourcesList } from "@/sanity/resource";
import { ThisWeekPanel } from "../_components/ThisWeekPanel";
import { ResourcesList } from "./ResourcesList";

export const metadata: Metadata = {
  title: "Resources · enkinerva",
  description: "Tools and reading for people who design and build for the web.",
};

// /resources. As the other lists: on desktop nothing is selected, so the panel shows "This
// week"; on mobile it is the list itself, with the tab bar.
export default async function ResourcesPage() {
  const [{ resources }, { events, now }, { groups }] = await Promise.all([
    getResourcesList(),
    getEventsList(),
    getGroupsList(),
  ]);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <ResourcesList resources={resources} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="resources" />
      </div>

      <ThisWeekPanel events={events} now={now} path="/resources" groups={groups} />
    </>
  );
}
