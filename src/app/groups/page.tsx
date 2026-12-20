import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getEventsList } from "@/sanity/event";
import { getGroupsList } from "@/sanity/group";
import { ThisWeekPanel } from "../_components/ThisWeekPanel";
import { GroupsList } from "./GroupsList";

export const metadata: Metadata = {
  title: "Groups · enkinerva",
  description: "Recurring design and front-end meetups, talk series and communities in the Bay Area.",
};

// /groups. As /events: on desktop nothing is selected, so the panel shows "This week" (Roy,
// 2026-12-19); on mobile it is the list itself, with the tab bar.
export default async function GroupsPage() {
  const [{ groups }, { events, now }] = await Promise.all([getGroupsList(), getEventsList()]);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <GroupsList groups={groups} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="groups" />
      </div>

      <ThisWeekPanel events={events} now={now} path="/groups" groups={groups} />
    </>
  );
}
