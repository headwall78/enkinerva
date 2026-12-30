import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, dataset, projectId, writeToken } from "./env";
import type { Submission } from "./sanity.types";

// The only place the site writes to Sanity. "server-only" makes the build fail if a browser
// component ever imports this file, so the token can't leak that way.

// A flood stops here, whoever sends it: far above real use, and small enough to clean up by hand.
const MAX_PER_HOUR = 30;
const HOUR_MS = 60 * 60 * 1000;

// Typed from the Studio's schema, so a field that's renamed there breaks the build here.
type NewSubmission = Omit<Submission, "_createdAt" | "_updatedAt" | "_rev" | "submittedAt"> & {
  submittedAt: string;
};

/** Saves a submission, unless the site has already had its fill this hour. Throws if Sanity can't. */
export async function saveSubmission(document: NewSubmission): Promise<"saved" | "busy"> {
  if (!writeToken) throw new Error("Missing environment variable SANITY_API_WRITE_TOKEN.");

  const client = createClient({
    projectId,
    dataset,
    apiVersion,
    token: writeToken,
    // Straight from the database, not the cache, so the hourly count is current.
    useCdn: false,
    perspective: "raw",
    timeout: 10_000,
  });

  const since = new Date(Date.parse(document.submittedAt) - HOUR_MS).toISOString();
  const recent = await client.fetch<number>(
    `count(*[_type == "submission" && submittedAt > $since])`,
    { since },
  );
  if (recent >= MAX_PER_HOUR) return "busy";

  await client.create(document);
  return "saved";
}
