import { cacheLife } from "next/cache";
import { sanityFetch } from "./live";
import { TOPICS_QUERY } from "./queries";

/**
 * Every topic, A–Z: the topic pages, their related topics, and the slugs to prerender. Cached like
 * the lists: a publish in Sanity clears it, and cacheLife("hours") is only a backstop.
 */
export async function getTopics() {
  "use cache";
  cacheLife("hours");

  const { data } = await sanityFetch({
    query: TOPICS_QUERY,
    perspective: "published",
    stega: false,
  });
  return data;
}
