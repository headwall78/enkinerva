import { Suspense } from "react";
import { CollectionShell } from "@/components/CollectionShell";
import { aboutItem, sections } from "@/lib/nav";
import { getCompaniesList } from "@/sanity/company";
import { CompaniesList } from "./CompaniesList";
import { SelectedCompaniesList } from "./SelectedCompaniesList";

// Company pages on desktop: the collection shell with the companies list in the column, as in
// Figma Design > "Companies / Detail / Desktop" (10403:9955). Suspense for the URL, as in
// events/layout.
export default async function CompaniesLayout({ children }: LayoutProps<"/companies">) {
  const { companies } = await getCompaniesList();

  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="companies"
      listLabel="Companies list"
      list={
        <Suspense fallback={<CompaniesList companies={companies} variant="column" />}>
          <SelectedCompaniesList companies={companies} variant="column" />
        </Suspense>
      }
    >
      {children}
    </CollectionShell>
  );
}
