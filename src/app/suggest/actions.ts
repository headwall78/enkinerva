"use server";

import {
  isSpam,
  parseSuggestion,
  submissionDocument,
  valuesOf,
  type SendState,
  type Suggestion,
} from "@/lib/submission";
import { saveSubmission } from "@/sanity/submissions";

export type SentSuggestion = Pick<Suggestion, "kind" | "name" | "link">;

/**
 * Checks and saves a suggestion. Runs on the server; anyone can call it without the page, so it
 * trusts nothing it's given.
 */
export async function sendSuggestion(
  _previous: SendState<SentSuggestion>,
  form: FormData,
): Promise<SendState<SentSuggestion>> {
  const parsed = parseSuggestion(form);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values: parsed.values };

  const { kind, name, link } = parsed.data;
  const sent = { status: "sent", sent: { kind, name, link } } as const;
  // A bot is told it worked, so it has no reason to try another way. Nothing is saved.
  if (isSpam(form)) return sent;

  try {
    const result = await saveSubmission(submissionDocument("suggestion", parsed.data, new Date()));
    if (result === "busy") return { status: "failed", reason: "busy", values: valuesOf(form) };
    return sent;
  } catch (error) {
    // The message only: the full error can hold what the sender typed, and logs aren't private.
    console.error("Suggestion not saved:", error instanceof Error ? error.message : "unknown error");
    return { status: "failed", reason: "error", values: valuesOf(form) };
  }
}
