# 0008: A group's next meetup comes from its public calendar feed

*Status: agreed with Roy on 2026-12-19, as part of the Groups plan (`docs/plans/2026-12-19-groups.md`).*

## Context

Groups meet on a schedule: "second Thursday of the month", "every other Wednesday". The site shows each group's next meetup in three places: the date in its list row, the "Next meetup" section on its page, and "Groups meeting" on This week. Keeping those dates up to date by hand would mean editing every group after every meetup, which nobody would keep doing.

Most groups already publish a calendar (Google Calendar, Luma, Meetup), and each of those offers a public `.ics` feed. The brief planned this as the "Next meetup" widget, first as a Webflow code component; since decision 0005's amendment the site is built in Next.js, so it becomes part of the page instead.

Options:

1. **Dates typed into Sanity.** Simple to build, wrong within a month.
2. **Read the feed in the browser.** Live, but every visitor fetches every feed, many calendar hosts block cross-site requests (CORS), and the date pops in after the page loads.
3. **Read the feed on the server and cache it.** The page arrives with the date in it; feeds are fetched at most once an hour.

## Decision

Option 3.

- **A group has a `calendarFeedUrl`** (http, https or webcal). The site fetches it, finds the earliest occurrence that hasn't ended, and caches the result per feed for an hour (`getNextMeetup` in `src/sanity/group.ts`). A feed that fails, times out after eight seconds, or has nothing upcoming gives no date: the list shows "—" and the page leaves the section out.
- **Parsing uses [ical.js](https://github.com/kewisch/ical.js)**, the parser behind Mozilla Thunderbird. Feeds are mostly repeating events with exceptions: skipped dates (EXDATE), single dates moved or retitled (RECURRENCE-ID), cancellations. Expanding those rules correctly is the hard part, and a maintained library already does it. `src/lib/next-meetup.ts` only picks the earliest upcoming occurrence; it is pure (no fetching) and tested with sample feeds.
- **Time zones:** times with a zone the feed defines are converted exactly. Times with no zone, or a zone the feed doesn't define, are read as Bay Area time, since every group listed meets in the Bay Area or online from it. All-day dates stay calendar dates, so they can't slip a day.
- **"Subscribe to calendar"** links to the same feed as `webcal://`, so the visitor's calendar app subscribes to it.
- **Sample groups use sample feeds** in `public/sample-feeds/`, so the feature runs against real files without listing any real group.

## Why

- Dates stay right with no editing: the group's own calendar is the source.
- Visitors get the date in the first paint, and calendar hosts see one request an hour, not one per visitor.
- A broken feed costs one missing date, never a broken page.
- The tricky logic sits in one small, pure, tested function.

## Trade-off

- A date can be up to an hour behind the group's calendar.
- One more dependency (ical.js, about 78 KB minified). It runs only on the server, so nothing is added to what visitors download.
- A group without a public feed shows no next meetup. Its page still shows how often it meets and how to join.
