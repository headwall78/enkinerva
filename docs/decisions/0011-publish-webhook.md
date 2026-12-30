# 0011: Publishing in Sanity clears the site's saved content

*Status: agreed with Roy on 2026-12-29, as part of the webhook plan (`docs/plans/2026-12-29-publish-webhook.md`). Built and tested on the live site the same day.*

## Context

The site keeps a saved copy of what it reads from Sanity, so pages load fast. Until now, only a visitor's open page could clear that copy after a publish: it listens to Sanity and tells the server. With nobody on the site, the old copy stayed until its time limit, up to about an hour. That is how new topic summaries went missing from the live site.

Options:

1. **A webhook that clears everything.** Sanity sends a message to an address on the site each time guide content changes, and the site clears all its saved Sanity content.
2. **A Sanity Function that clears only what changed.** More exact, but it's a second piece of code to deploy and look after.
3. **A shorter time limit.** No new parts, but changes would still be late, and the site would re-read Sanity all day for nothing.

## Decision

Option 1. A webhook in Sanity calls `/api/sanity-publish`.

- **Everything read from Sanity carries one label,** added in `src/sanity/live.ts`. Clearing that label clears it all, and a page added later is covered without any extra work.
- **Only signed messages count.** The address is public, like this repo. Sanity signs each message with a shared secret (`SANITY_WEBHOOK_SECRET`), and the route refuses anything without a valid signature.
- **Only guide content sends a message:** events, groups, places, companies, resources, topics and stacks, when created, updated or deleted. Drafts don't, and neither do form submissions, so a visitor can't clear the copy by sending a form.
- **The next visit waits for fresh content.** Next.js suggests showing the old page once more while it refreshes. Here the first visitor is usually the editor checking their change, and an old page looks broken.
- **The route waits three seconds before clearing,** so Sanity's fast read servers have the new content first.
- **Each build starts without old answers.** Next.js can reuse Sanity answers up to 15 minutes old while building, so a deploy soon after a publish could bring old text back. The build script deletes them first.

The live listener stays, because it updates pages people already have open. The time limit stays too, as a backstop.

## Why

- The guide is small, so re-reading all of it costs almost nothing, and there's no list of which page uses which entry to get wrong.
- Nothing new to deploy: one route on the site and one setting in Sanity.
- If the webhook breaks, the site still works, and changes show within about an hour as before.

## Trade-off

- **It clears more than it needs to.** With thousands of entries or constant publishing, option 2 would be worth it, and could call this same route.
- **The first visit after a publish is a little slower,** and could fail if Sanity were down at that moment.
- **Part of the setup isn't in the repo.** The webhook lives in Sanity's project settings and the secret in Vercel, so both have to be set up again for a new project (below).

## Setting it up

In sanity.io/manage, under API → Webhooks:

| Field | Value |
|---|---|
| URL | `https://enkinerva.vercel.app/api/sanity-publish` |
| Dataset | `production` |
| Trigger on | Create, Update and Delete |
| Filter | `_type in ["event","group","place","company","resource","topic","stack"]` |
| Projection | `{_type}` |
| Method | POST |
| Drafts, versions | Off |
| Secret | The same value as `SANITY_WEBHOOK_SECRET` in Vercel |

A new content type has to be added to the filter, and a new web address to the URL.

## Worth remembering

- Sanity ticks only Create at first. Without Update, edits to published entries send nothing.
- Vercel uses a changed secret only after a new deploy finishes.
- The webhook's delivery log in Sanity is the first place to look. 200 means cleared, 401 means the secrets don't match, and 500 means the secret is missing from Vercel. An empty log means Sanity sent nothing, so check the triggers and the filter.
- On Vercel, a visit in the same instant as the clearing can still get the old page. In testing, every page was fresh two seconds later.
