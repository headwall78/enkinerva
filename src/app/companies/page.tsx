import type { Metadata } from "next";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { sections, utilities } from "@/lib/nav";
import { getCompaniesList } from "@/sanity/company";
import { CollectionStart } from "../_components/CollectionStart";
import { CompaniesList } from "./CompaniesList";

export const metadata: Metadata = {
  title: "Companies · enkinerva",
  description: "Bay Area companies where design engineering visibly happens.",
};

// /companies. As /events: on desktop the panel is the category's own opening page; on mobile it is the
// list itself, with the tab bar.
export default async function CompaniesPage() {
  const { companies } = await getCompaniesList();

  return (
    <>
      <div className="lg:hidden">
        <MobileHeader actions={utilities} />
        <main>
          <CompaniesList companies={companies} variant="page" />
        </main>
        <MobileTabBar sections={sections} selected="companies" />
      </div>

      <CollectionStart kind="company" />
    </>
  );
}
