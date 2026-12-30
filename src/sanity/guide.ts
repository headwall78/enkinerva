import type { Guide } from "@/lib/guide";
import { getCompaniesList } from "./company";
import { getEventsList } from "./event";
import { getGroupsList } from "./group";
import { getPlacesList } from "./place";
import { getResourcesList } from "./resource";

/** The whole guide, for pages that cross collections. Each list keeps its own cache. */
export async function getGuide(): Promise<Guide> {
  const [{ events }, { groups }, { places }, { companies }, { resources }] = await Promise.all([
    getEventsList(),
    getGroupsList(),
    getPlacesList(),
    getCompaniesList(),
    getResourcesList(),
  ]);
  return { events, groups, places, companies, resources };
}
