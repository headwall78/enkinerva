/**
 * The rules for "Suggest an entry" and "Report a change": what is required, what counts as a
 * link, a date or an email, and what each error says. Pure (no network, no Sanity), so the tests
 * cover it all. It runs on the server for every send, because a form can be sent without the page.
 *
 * Field names match the submission document in Sanity
 * (studio/schemaTypes/documents/submission.ts).
 */
export const entryKinds = [
  { value: "event", label: "Event" },
  { value: "group", label: "Group" },
  { value: "place", label: "Place" },
  { value: "company", label: "Company" },
  { value: "resource", label: "Resource" },
] as const;
export type EntryKind = (typeof entryKinds)[number]["value"];

const changeOptions = [
  { value: "date", label: "Date or time" },
  { value: "place", label: "Place" },
  { value: "link", label: "Link" },
  { value: "price", label: "Price" },
  { value: "closed", label: "It’s cancelled or closed" },
  { value: "other", label: "Something else" },
] as const;
export type Change = (typeof changeOptions)[number]["value"];

// Boxes that make no sense for a type: a company page shows no dates or prices, a resource no
// dates or place.
const notOffered: Partial<Record<EntryKind, readonly Change[]>> = {
  company: ["date", "price"],
  resource: ["date", "place"],
};

/** The "What's out of date?" boxes for one type of entry. */
export function changesFor(kind: EntryKind) {
  return changeOptions.filter(({ value }) => !notOffered[kind]?.includes(value));
}

/** The hidden field. People never see it; bots fill in every field they find. */
export const SPAM_FIELD = "subject";

export function isSpam(form: FormData): boolean {
  return read(form, SPAM_FIELD) !== "";
}

type Sender = { senderName?: string; senderEmail?: string; mentionMe: boolean };
export type Suggestion = Sender & {
  kind: EntryKind;
  name: string;
  link: string;
  startDate?: string;
  endDate?: string;
  why?: string;
};
export type Report = Sender & { changed?: Change[]; correction?: string; source?: string };

type SuggestionField = "kind" | "name" | "link" | "startDate" | "endDate" | "why" | "senderName" | "senderEmail";
type ReportField = "changed" | "correction" | "source" | "senderName" | "senderEmail";
export type FieldName = SuggestionField | ReportField;
export type FieldErrors = Partial<Record<FieldName, string>>;

/** What was typed, given back after an error so the form can keep it. */
export type FormValues = Partial<Record<FieldName | "mentionMe", string>> & { changedList?: string[] };

export type Parsed<Data> =
  | { ok: true; data: Data }
  | { ok: false; errors: FieldErrors; values: FormValues };

/**
 * Where a form is: not sent yet, sent back with errors, not saved (our side), or sent. Everything
 * but "new" comes from the server.
 */
export type SendState<Sent> =
  | { status: "new" }
  | { status: "invalid"; errors: FieldErrors; values: FormValues }
  | { status: "failed"; reason: "busy" | "error"; values: FormValues }
  | { status: "sent"; sent: Sent };

const limits = { name: 120, link: 500, source: 500, why: 1000, correction: 1000, senderName: 80, senderEmail: 200 };

function read(form: FormData, name: string): string {
  const value = form.get(name);
  // Browsers send each line break in a text box as two characters; keep one.
  return typeof value === "string" ? value.replace(/\r\n?/g, "\n").trim() : "";
}

/** A full http(s) address, adding https:// if it was left off. Null when it isn't a web address. */
export function webAddress(input: string): string | null {
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(input) ? input : `https://${input}`;
  if (/\s/.test(candidate) || !URL.canParse(candidate)) return null;
  const url = new URL(candidate);
  const isWeb = url.protocol === "https:" || url.protocol === "http:";
  const hasSite = /[^.]\.[^.]/.test(url.hostname);
  // A name or password inside a link is never needed and can disguise where it goes.
  return isWeb && hasSite && !url.username && !url.password ? url.href : null;
}

/** A real calendar day as the browser's date field sends it, e.g. "2027-02-10". */
function isDay(input: string): boolean {
  if (!/^20\d\d-\d\d-\d\d$/.test(input)) return false;
  const date = new Date(`${input}T00:00:00Z`);
  // JavaScript rolls Feb 30 over to Mar 2, so check that it came back unchanged.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(input);
}

function checkLength(errors: FieldErrors, name: keyof typeof limits, value: string) {
  if (value.length > limits[name]) {
    errors[name] = `That’s ${value.length} characters. Keep it to ${limits[name]}.`;
  }
}

function checkSender(form: FormData, errors: FieldErrors): Sender {
  const senderName = read(form, "senderName");
  const senderEmail = read(form, "senderEmail");
  checkLength(errors, "senderName", senderName);
  checkLength(errors, "senderEmail", senderEmail);
  if (senderEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) {
    errors.senderEmail = "That isn’t a full email address. Fix it, or leave it empty.";
  }
  return {
    ...(senderName && { senderName }),
    ...(senderEmail && { senderEmail }),
    // Ticked without a name, there is nobody to mention.
    mentionMe: form.get("mentionMe") !== null && senderName !== "",
  };
}

export function valuesOf(form: FormData): FormValues {
  const names = [
    "kind", "name", "link", "startDate", "endDate", "why",
    "correction", "source", "senderName", "senderEmail", "mentionMe",
  ] as const;
  return {
    ...Object.fromEntries(names.map((name) => [name, read(form, name)])),
    changedList: form.getAll("changed").filter((value) => typeof value === "string"),
  };
}

const hasErrors = (errors: FieldErrors) => Object.keys(errors).length > 0;

export function parseSuggestion(form: FormData): Parsed<Suggestion> {
  // Errors are added in the order the fields appear, so the summary lists them that way too.
  const errors: FieldErrors = {};

  const kind = entryKinds.find(({ value }) => value === read(form, "kind"))?.value;
  if (!kind) errors.kind = "Pick what it is.";

  const name = read(form, "name");
  if (!name) errors.name = "Add its name.";
  checkLength(errors, "name", name);

  const typedLink = read(form, "link");
  const link = webAddress(typedLink);
  if (!typedLink) errors.link = "Add a link to it, so Roy can check it.";
  else if (!link) errors.link = "Add the full link, starting with https://";
  checkLength(errors, "link", typedLink);

  let dates: Pick<Suggestion, "startDate" | "endDate"> = {};
  if (kind === "event") {
    const startDate = read(form, "startDate");
    const endDate = read(form, "endDate");
    if (!startDate) errors.startDate = "Add the day it starts.";
    else if (!isDay(startDate)) errors.startDate = "Check this date.";
    if (endDate && !isDay(endDate)) errors.endDate = "Check this date, or leave it empty.";
    else if (endDate && !errors.startDate && endDate < startDate) {
      errors.endDate = "This is before the start date.";
    }
    dates = { startDate, ...(endDate && { endDate }) };
  }

  const why = read(form, "why");
  checkLength(errors, "why", why);
  const sender = checkSender(form, errors);

  if (!kind || !link || hasErrors(errors)) return { ok: false, errors, values: valuesOf(form) };
  return { ok: true, data: { kind, name, link, ...dates, ...(why && { why }), ...sender } };
}

export function parseReport(form: FormData, kind: EntryKind): Parsed<Report> {
  const errors: FieldErrors = {};

  const ticked = form.getAll("changed");
  const changed = changesFor(kind)
    .map(({ value }) => value)
    .filter((value) => ticked.includes(value));
  const correction = read(form, "correction");
  if (changed.length === 0 && !correction) {
    errors.changed = "Tick what’s out of date, or say what it should be below.";
  }
  checkLength(errors, "correction", correction);

  const typedSource = read(form, "source");
  const source = typedSource ? webAddress(typedSource) : null;
  if (typedSource && !source) errors.source = "Add the full link, starting with https://, or leave it empty.";
  checkLength(errors, "source", typedSource);
  const sender = checkSender(form, errors);

  if (hasErrors(errors)) return { ok: false, errors, values: valuesOf(form) };
  return {
    ok: true,
    data: {
      ...(changed.length > 0 && { changed }),
      ...(correction && { correction }),
      ...(source && { source }),
      ...sender,
    },
  };
}

/**
 * The Sanity document for a checked form. The ID is the privacy rule: this dataset is public, but
 * Sanity hides any document with a dot in its ID from people who aren't logged in. Given an ID
 * that ends in a dot, it adds a random rest.
 */
export function submissionDocument<Data extends Suggestion | Report>(
  form: "suggestion" | "report",
  data: Data,
  now: Date,
) {
  return {
    _id: "submission.",
    _type: "submission" as const,
    status: "new" as const,
    form,
    submittedAt: now.toISOString(),
    ...data,
  };
}
