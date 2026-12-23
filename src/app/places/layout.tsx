import { Suspense } from "react";
import { CollectionShell } from "@/components/CollectionShell";
import { aboutItem, sections } from "@/lib/nav";
import { getPlacesList } from "@/sanity/place";
import { PlacesList } from "./PlacesList";
import { SelectedPlacesList } from "./SelectedPlacesList";

// Place pages on desktop: the collection shell with the places list in the column, as in Figma
// Design > "Places / Detail / Desktop" (10403:9636). Suspense for the URL, as in events/layout.
export default async function PlacesLayout({ children }: LayoutProps<"/places">) {
  const { places } = await getPlacesList();

  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="places"
      listLabel="Places list"
      list={
        <Suspense fallback={<PlacesList places={places} variant="column" />}>
          <SelectedPlacesList places={places} variant="column" />
        </Suspense>
      }
    >
      {children}
    </CollectionShell>
  );
}
