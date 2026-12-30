import assert from "node:assert/strict";
import { test } from "node:test";
import {
  changesFor,
  isSpam,
  parseReport,
  parseSuggestion,
  submissionDocument,
  webAddress,
} from "./submission.ts";

function form(fields: Record<string, string | string[]>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    for (const item of [value].flat()) data.append(name, item);
  }
  return data;
}

const goodEvent = { kind: "event", name: "Motion Night", link: "https://example.com", startDate: "2027-02-10" };
const goodGroup = { kind: "group", name: "Motion Meetup", link: "https://example.com" };

function errorsOf(result: ReturnType<typeof parseSuggestion> | ReturnType<typeof parseReport>) {
  assert.equal(result.ok, false);
  return result.ok ? {} : result.errors;
}

test("a suggestion with only the required fields is accepted, with nothing empty in it", () => {
  assert.deepEqual(parseSuggestion(form({ ...goodGroup, why: "  ", senderName: "", senderEmail: "" })), {
    ok: true,
    data: { kind: "group", name: "Motion Meetup", link: "https://example.com/", mentionMe: false },
  });
});

test("a full suggestion keeps every field, trimmed", () => {
  const result = parseSuggestion(
    form({
      ...goodEvent,
      name: "  Motion Night ",
      endDate: "2027-02-11",
      why: " Good talks.\r\nTwice a year. ",
      senderName: " Ana ",
      senderEmail: " ana@example.com ",
      mentionMe: "on",
    }),
  );
  assert.deepEqual(result, {
    ok: true,
    data: {
      kind: "event",
      name: "Motion Night",
      link: "https://example.com/",
      startDate: "2027-02-10",
      endDate: "2027-02-11",
      why: "Good talks.\nTwice a year.",
      senderName: "Ana",
      senderEmail: "ana@example.com",
      mentionMe: true,
    },
  });
});

test("an empty suggestion names every required field", () => {
  assert.deepEqual(Object.keys(errorsOf(parseSuggestion(form({})))), ["kind", "name", "link"]);
});

test("a start date is required for events and ignored for everything else", () => {
  assert.deepEqual(Object.keys(errorsOf(parseSuggestion(form({ ...goodEvent, startDate: "" })))), ["startDate"]);
  // The date fields are hidden for groups, but a browser still sends what was typed in them.
  const group = parseSuggestion(form({ ...goodGroup, startDate: "nonsense", endDate: "2020-01-01" }));
  assert.equal(group.ok && "startDate" in group.data, false);
  assert.equal(group.ok, true);
});

test("dates must exist, and an event can't end before it starts", () => {
  assert.ok(errorsOf(parseSuggestion(form({ ...goodEvent, startDate: "2027-02-30" }))).startDate);
  assert.ok(errorsOf(parseSuggestion(form({ ...goodEvent, startDate: "0027-02-10" }))).startDate);
  assert.ok(errorsOf(parseSuggestion(form({ ...goodEvent, endDate: "2027-02-09" }))).endDate);
  assert.equal(parseSuggestion(form({ ...goodEvent, endDate: "2027-02-10" })).ok, true);
});

test("a kind the form doesn't offer is refused", () => {
  assert.ok(errorsOf(parseSuggestion(form({ ...goodGroup, kind: "topic" }))).kind);
});

test("web addresses: a missing https:// is added, anything that isn't one is refused", () => {
  assert.equal(webAddress("example.com/talks"), "https://example.com/talks");
  assert.equal(webAddress("http://example.com"), "http://example.com/");
  for (const bad of ["not a link", "example", "javascript:alert(1)", "mailto:a@example.com", "https://", "https://user:pass@example.com"]) {
    assert.equal(webAddress(bad), null, bad);
  }
});

test("an email is optional, but a wrong one is caught", () => {
  assert.ok(errorsOf(parseSuggestion(form({ ...goodGroup, senderEmail: "ana@" }))).senderEmail);
});

test("nobody is credited without a name", () => {
  const result = parseSuggestion(form({ ...goodGroup, mentionMe: "on" }));
  assert.equal(result.ok && result.data.mentionMe, false);
});

test("text over its limit is an error, not silently cut", () => {
  assert.ok(errorsOf(parseSuggestion(form({ ...goodGroup, name: "a".repeat(121) }))).name);
  assert.ok(errorsOf(parseSuggestion(form({ ...goodGroup, why: "a".repeat(1001) }))).why);
});

test("after an error, everything typed comes back so it can stay in the form", () => {
  const result = parseSuggestion(form({ ...goodEvent, link: "nope", why: "Rough notes", mentionMe: "on" }));
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.equal(result.values.link, "nope");
  assert.equal(result.values.why, "Rough notes");
  assert.equal(result.values.mentionMe, "on");
});

test("a report needs a ticked box or some text, not both", () => {
  assert.deepEqual(Object.keys(errorsOf(parseReport(form({}), "event"))), ["changed"]);
  assert.deepEqual(parseReport(form({ changed: ["date", "link"] }), "event"), {
    ok: true,
    data: { changed: ["date", "link"], mentionMe: false },
  });
  assert.deepEqual(parseReport(form({ correction: "It moved." }), "event"), {
    ok: true,
    data: { correction: "It moved.", mentionMe: false },
  });
});

test("a report keeps only the boxes its type offers", () => {
  assert.deepEqual(changesFor("company").map(({ value }) => value), ["place", "link", "closed", "other"]);
  assert.deepEqual(changesFor("resource").map(({ value }) => value), ["link", "price", "closed", "other"]);
  assert.equal(changesFor("event").length, 6);
  assert.ok(errorsOf(parseReport(form({ changed: ["date", "made-up"] }), "company")).changed);
});

test("a report's source link is optional but checked", () => {
  assert.ok(errorsOf(parseReport(form({ changed: "link", source: "nope" }), "place")).source);
});

test("the hidden field catches bots", () => {
  assert.equal(isSpam(form({ ...goodGroup, subject: "Cheap watches" })), true);
  assert.equal(isSpam(form({ ...goodGroup, subject: "" })), false);
  assert.equal(isSpam(form(goodGroup)), false);
});

test("a file sent in place of text counts as empty", () => {
  const data = form({ kind: "group", link: "https://example.com" });
  data.append("name", new File(["x"], "x.txt"));
  assert.deepEqual(Object.keys(errorsOf(parseSuggestion(data))), ["name"]);
});

test("every submission gets a private ID, starts as New and keeps what was sent", () => {
  const document = submissionDocument(
    "suggestion",
    { kind: "group", name: "Motion Meetup", link: "https://example.com/", mentionMe: false },
    new Date("2026-12-29T20:00:00Z"),
  );
  // The dot is what keeps it private: Sanity adds the rest of the ID after it.
  assert.equal(document._id, "submission.");
  assert.deepEqual(document, {
    _id: "submission.",
    _type: "submission",
    status: "new",
    form: "suggestion",
    submittedAt: "2026-12-29T20:00:00.000Z",
    kind: "group",
    name: "Motion Meetup",
    link: "https://example.com/",
    mentionMe: false,
  });
});
