import type { Metadata } from "next";
import { CollectionShell } from "@/components/CollectionShell";
import { MobileHeader } from "@/components/MobileHeader";
import { ABOUT_HREF, aboutItem, sections, SUGGEST_HREF } from "@/lib/nav";
import { AboutContents } from "../about/AboutContents";
import { SuggestForm } from "./SuggestForm";

export const metadata: Metadata = {
  title: "Suggest an entry · enkinerva",
  description:
    "Send in an event, group, place, company or resource for the Bay Area field guide to design and code.",
};

// Suggest an entry. Figma: Design > "Suggest an entry / Desktop" (10399:8489), its mobile frame and
// its thank-you screen. Figma shows the Events search that came up empty in the list column; people
// also arrive from About and the footer, so it's the About contents instead (Roy, 2026-12-29).
export default function SuggestPage() {
  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="about"
      listLabel="About contents"
      list={<AboutContents current="suggest-an-entry" />}
    >
      <MobileHeader variant="detail" backLabel="About" backHref={ABOUT_HREF} path={SUGGEST_HREF} />
      <main className="@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large">
        <SuggestForm />
      </main>
    </CollectionShell>
  );
}
