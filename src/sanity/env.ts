// Sanity connection settings, read from .env.local (and from Vercel's environment variables
// once deployed). Project ID and dataset are public identifiers; the read token is not and
// must stay server-only (no NEXT_PUBLIC_ prefix).

function required(name: string, value: string | undefined): string {
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.local.`);
  return value;
}

// Written out in full (not process.env[name]) so Next.js can inline the public values.
export const projectId = required(
  "NEXT_PUBLIC_SANITY_PROJECT_ID",
  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
);
export const dataset = required("NEXT_PUBLIC_SANITY_DATASET", process.env.NEXT_PUBLIC_SANITY_DATASET);

// A fixed date pins the API's behaviour, so a later API change can't silently alter results.
export const apiVersion = "2026-12-01";

export const readToken = process.env.SANITY_API_READ_TOKEN;

// Saves form submissions (submissions.ts). It can edit all content, so nothing else uses it.
export const writeToken = process.env.SANITY_API_WRITE_TOKEN;

// Shared with the webhook in sanity.io/manage, which signs its messages with it. Not required():
// without it the site still works, and changes take up to about an hour to show.
export const webhookSecret = process.env.SANITY_WEBHOOK_SECRET;
