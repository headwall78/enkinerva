# Plan: Published changes show at once

*2026-12-29. Status: done 2026-12-29. Option A, approved by Roy.*

## Goal

Publish in Sanity, open the live site, see the change. Every time, whether or not anyone had the site open.

## The problem

The site keeps a saved copy of its content so pages load fast. Today the only thing that clears that copy on a publish is a visitor's open page: it listens to Sanity and tells the server. With nobody on the site, the old copy stays until its time limit, which can be about an hour. That is how the topic summaries went missing on 2026-12-29.

## Approach

A **webhook**: Sanity sends a message to an address on the site each time something is published, and the site clears its saved copy.

```
Publish in the Studio → Sanity calls /api/sanity-publish → signature checked → saved copy cleared → next visit reads fresh content
```

Two ways to do it:

| | A. Webhook, clear everything *(recommended)* | B. Sanity Function, clear only what changed |
|---|---|---|
| How | One small route on the site, one webhook in Sanity | Code that runs at Sanity, plus the same route |
| Clears | All saved Sanity content | Only the pages that used the changed entry |
| To look after | Nothing new to deploy | A second thing to deploy, with its own setup file |
| Worth it when | The guide is small: 31 entries and 78 pages | There are thousands of entries, or constant publishing |

A does more work than it needs to on each publish, but re-reading 31 entries costs almost nothing. B is Sanity's newer, more exact method, and the route from A carries over if the guide ever outgrows it.

## Decided, unless you object

- **The first visit after a publish waits for fresh content** instead of getting the old page one last time. Next.js suggests the opposite for most sites. But that first visitor is usually you, checking what you just published, and an old page looks broken. The cost: that visit is slightly slower, and if Sanity were down at that moment the page could fail instead of showing old content.
- **Only signed messages count.** The repo is public, so anyone can read the address. Sanity signs each message with a secret, and the route refuses anything without a valid signature.
- **Only guide content triggers it:** events, groups, places, companies, resources, topics and stacks, when published, changed, unpublished or deleted. Drafts don't, and neither do form submissions, so a visitor can't clear the saved copy by sending a form.
- **Calendar feeds stay on their hourly schedule.** They come from other sites, and a publish doesn't change them.
- **The live listener stays.** It updates pages people already have open, which the webhook can't. The hourly limit stays too, as a backstop.
- **Each build starts without old answers.** Next.js can also reuse Sanity answers up to 15 minutes old when it builds the site, so a deploy soon after a publish could bring old text back. The build script clears them first.

## Tested before writing this

In a throwaway copy with a stand-in for Sanity:

- Three clears in a row each led to a fresh read, with the new content on the very next visit.
- With Next.js's usual setting, the first visit still showed the old content.

Vercel stores saved copies its own way, so step 2 repeats this on the live site.

## Files

- New: `src/app/api/sanity-publish/route.ts`, `docs/decisions/0011-publish-webhook.md`.
- Changed: `src/sanity/live.ts` (one shared label on everything read from Sanity), `src/sanity/env.ts` (the secret), `package.json` (the build script), and the comments that say a publish clears the copy "straight away".

## Steps

1. **Build it.** The label, the route and the build change. *Check:* a correctly signed message clears the copy; one with no signature, a wrong secret or an altered body is refused and clears nothing; a missing secret gives an error in the log and leaves the site working; every Sanity read carries the label; pages look the same as before. *Built 2026-12-29:* all of these hold in the production build on this computer; the pages were compared with the live site.
2. **Connect it.** I generate the secret into `.env.local` without showing it. You copy it into Vercel, I push, then you create the webhook at sanity.io/manage; I'll give you each field to fill in. *Check, on the live site with no page open:* I change one topic's summary, confirm it shows on the next visit, change it back, and confirm that too. Then I send an unsigned message and confirm it's refused. *Done 2026-12-29:* the changed summary and the restored one each showed on the first visit, 12 seconds after publishing, and forged messages were refused. The first try sent nothing because only Create was ticked in Sanity. Creating and deleting an entry weren't tested live.
3. **Close out.** Decision 0011, the README (its two "within about an hour" lines and the list of environment variables), and the process log. *Done 2026-12-29.*

## Checks (definition of done)

`npm run build`, `npm run typecheck`, `npm test`, `npx eslint src`, `npm run tokens:check`, and a look at 390 and 1440 wide with no console errors.
