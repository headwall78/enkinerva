import { Suspense } from "react";
import { CollectionShell } from "@/components/CollectionShell";
import { aboutItem, sections } from "@/lib/nav";
import { getGroupsList } from "@/sanity/group";
import { GroupsList } from "./GroupsList";
import { SelectedGroupsList } from "./SelectedGroupsList";

// Group pages on desktop: the collection shell with the groups list in the column, as in Figma
// Design > "Groups / Detail / Desktop" (10403:9316). Suspense for the URL, as in events/layout.
export default async function GroupsLayout({ children }: LayoutProps<"/groups">) {
  const { groups } = await getGroupsList();

  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="groups"
      listLabel="Groups list"
      list={
        <Suspense fallback={<GroupsList groups={groups} variant="column" />}>
          <SelectedGroupsList groups={groups} variant="column" />
        </Suspense>
      }
    >
      {children}
    </CollectionShell>
  );
}
