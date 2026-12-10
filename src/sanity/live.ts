import { createClient } from "next-sanity";
import { defineLive } from "next-sanity/live";
import { apiVersion, dataset, projectId, readToken } from "./env";

// Published content only for now. Drafts and click-to-edit (Visual Editing) come later,
// which is why there is no browserToken: the read token never reaches the browser.
const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: "published",
});

// sanityFetch caches each query result and tags it with the documents it read. <SanityLive />
// (in the root layout) listens to Sanity's Live Content API and clears only the affected
// cache entries when content is published, so the page updates without a rebuild.
export const { sanityFetch, SanityLive } = defineLive({
  client,
  serverToken: readToken,
  browserToken: false,
  strict: true,
});
