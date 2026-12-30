import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getGroupsList } from "@/sanity/group";
import { CollectionStart } from "../_components/CollectionStart";
import { GroupsList } from "./GroupsList";

export const metadata: Metadata = {
  title: "Groups · enkinerva",
  description: "Recurring design and front-end meetups, talk series and communities in the Bay Area.",
};

// /groups. As /events: on desktop the panel is the category's own opening page; on mobile it is the
// list itself, with the tab bar.
export default async function GroupsPage() {
  const { groups } = await getGroupsList();

  return (
    <>
      <div className="lg:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <GroupsList groups={groups} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="groups" />
      </div>

      <CollectionStart kind="group" />
    </>
  );
}
