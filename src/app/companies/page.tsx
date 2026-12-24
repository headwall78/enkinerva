import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getCompaniesList } from "@/sanity/company";
import { getEventsList } from "@/sanity/event";
import { getGroupsList } from "@/sanity/group";
import { ThisWeekPanel } from "../_components/ThisWeekPanel";
import { CompaniesList } from "./CompaniesList";

export const metadata: Metadata = {
  title: "Companies · enkinerva",
  description: "Bay Area companies where design engineering visibly happens.",
};

// /companies. As the other lists: on desktop nothing is selected, so the panel shows "This
// week"; on mobile it is the list itself, with the tab bar.
export default async function CompaniesPage() {
  const [{ companies }, { events, now }, { groups }] = await Promise.all([
    getCompaniesList(),
    getEventsList(),
    getGroupsList(),
  ]);

  return (
    <>
      <div className="md:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <CompaniesList companies={companies} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="companies" />
      </div>

      <ThisWeekPanel events={events} now={now} path="/companies" groups={groups} />
    </>
  );
}
