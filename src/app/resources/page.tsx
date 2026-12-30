import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getResourcesList } from "@/sanity/resource";
import { CollectionStart } from "../_components/CollectionStart";
import { ResourcesList } from "./ResourcesList";

export const metadata: Metadata = {
  title: "Resources · enkinerva",
  description: "Tools and reading for people who design and build for the web.",
};

// /resources. As /events: on desktop the panel is the category's own opening page; on mobile it is the
// list itself, with the tab bar.
export default async function ResourcesPage() {
  const { resources } = await getResourcesList();

  return (
    <>
      <div className="lg:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <ResourcesList resources={resources} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="resources" />
      </div>

      <CollectionStart kind="resource" />
    </>
  );
}
