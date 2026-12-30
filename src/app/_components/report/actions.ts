"use server";

import {
  entryKinds,
  isSpam,
  parseReport,
  submissionDocument,
  valuesOf,
  type EntryKind,
  type Report,
  type SendState,
} from "@/lib/submission";
import { getReportEntry } from "@/sanity/report-entry";
import { saveSubmission } from "@/sanity/submissions";

export type SentReport = Pick<Report, "changed" | "correction">;

/**
 * Checks and saves a report. The page says which entry it's about, but anyone can call this with
 * anything, so the entry is looked up again here and only its real ID is saved.
 */
export async function sendReport(
  askedKind: EntryKind,
  askedSlug: string,
  _previous: SendState<SentReport>,
  form: FormData,
): Promise<SendState<SentReport>> {
  const failed = { status: "failed", reason: "error", values: valuesOf(form) } as const;
  const kind = entryKinds.find(({ value }) => value === askedKind)?.value;
  if (!kind || typeof askedSlug !== "string") return failed;

  const parsed = parseReport(form, kind);
  if (!parsed.ok) return { status: "invalid", errors: parsed.errors, values: parsed.values };

  const { changed, correction } = parsed.data;
  const sent = { status: "sent", sent: { changed, correction } } as const;
  // A bot is told it worked, so it has no reason to try another way. Nothing is saved.
  if (isSpam(form)) return sent;

  try {
    const entry = await getReportEntry(kind, askedSlug);
    if (!entry) return failed;
    const result = await saveSubmission({
      ...submissionDocument("report", parsed.data, new Date()),
      kind,
      // Weak: a report never stops Roy deleting the entry it's about.
      entry: { _type: "reference", _ref: entry._id, _weak: true },
    });
    return result === "busy" ? { ...failed, reason: "busy" } : sent;
  } catch (error) {
    // The message only: the full error can hold what the sender typed, and logs aren't private.
    console.error("Report not saved:", error instanceof Error ? error.message : "unknown error");
    return failed;
  }
}
