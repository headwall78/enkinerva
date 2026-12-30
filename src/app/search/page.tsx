import type { Metadata } from "next";
import { CollectionShell } from "@/components/CollectionShell";
import { DetailHeader } from "@/components/DetailHeader";
import { MobileHeader } from "@/components/MobileHeader";
import { MobileTabBar } from "@/components/MobileTabBar";
import { aboutItem, SEARCH_HREF, sections, topicLinks, utilities } from "@/lib/nav";
import { getGuide } from "@/sanity/guide";
import { getTopics } from "@/sanity/topic";
import { guideTopics } from "./results";
import { SearchGuide } from "./SearchGuide";

// Hidden from search engines: results only repeat the entries' own pages.
export const metadata: Metadata = {
  title: "Search · enkinerva",
  robots: { index: false },
};

// Site-wide search. Figma has no frame for it: the parts and the grouping by collection come from
// Design > "Topic / Desktop" (10338:7829), with the rail but no list column, so results get the
// full width (Roy, 2026-12-29).
export default async function SearchPage() {
  const [guide, topics] = await Promise.all([getGuide(), getTopics()]);

  return (
    <CollectionShell sections={sections} utilities={[aboutItem]}>
      <MobileHeader actions={utilities} />
      <main className="@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large">
        <DetailHeader breadcrumb="Search" path={SEARCH_HREF} title="Search the guide" />
        <SearchGuide guide={guide} topics={topicLinks(guideTopics(guide, topics))} />
      </main>
      <MobileTabBar sections={sections} />
    </CollectionShell>
  );
}
