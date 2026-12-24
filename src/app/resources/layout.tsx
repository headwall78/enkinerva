import { Suspense } from "react";
import { CollectionShell } from "@/components/CollectionShell";
import { aboutItem, sections } from "@/lib/nav";
import { getResourcesList } from "@/sanity/resource";
import { ResourcesList } from "./ResourcesList";
import { SelectedResourcesList } from "./SelectedResourcesList";

// Resource pages on desktop: the collection shell with the resources list in the column, as in
// Figma Design > "Resources / Detail / Desktop" (10403:10269). Suspense for the URL, as in
// events/layout.
export default async function ResourcesLayout({ children }: LayoutProps<"/resources">) {
  const { resources } = await getResourcesList();

  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="resources"
      listLabel="Resources list"
      list={
        <Suspense fallback={<ResourcesList resources={resources} variant="column" />}>
          <SelectedResourcesList resources={resources} variant="column" />
        </Suspense>
      }
    >
      {children}
    </CollectionShell>
  );
}
