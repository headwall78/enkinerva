# 0010: What visitors send is saved privately in Sanity

*Status: agreed with Roy on 2026-12-29, as part of the forms plan (`docs/plans/2026-12-29-forms.md`). Built the same day.*

## Context

The site has two forms: Suggest an entry (`/suggest`) and Report a change (at the end of every entry's page). Both can include the sender's name and email. Roy reads them about once a week and decides what to do; nothing a visitor types goes on the site by itself.

The catch is that the site's Sanity dataset is public. Anyone can query its ordinary published documents without logging in, so a normal document would expose people's email addresses.

Options:

1. **Email each one to Roy.** Familiar, but it adds an email service and another key, and suggestions end up away from the content they're about.
2. **A form service** (Formspree, Tally and similar). Quick, but it means another account holding personal details.
3. **Save them in Sanity, privately.** They sit beside the content, in the tool Roy already uses to edit it.

## Decision

Option 3. Each submission is a `submission` document that only people signed in to the Studio can see.

- **Private by its ID.** Sanity keeps a document private when its ID contains a dot, so every one is created as `submission.<random>`. Drafts are private too, but pressing Publish by mistake would expose the sender. The Studio can't create IDs with a dot, so Create new and Duplicate are switched off for this type.
- **Sent by a Server Action,** a function that runs on the server. The write token never reaches the browser, and `src/sanity/submissions.ts`, the only file that writes to Sanity, is marked `server-only`: the build fails if browser code imports it.
- **Nothing from the browser is trusted.** Every field is checked on the server by one tested file (`src/lib/submission.ts`). A report names its entry by type and slug, and the server looks the entry up again before saving.
- **A report points at its entry with a weak reference,** so it never stops Roy deleting that entry.
- **Spam:** a hidden field that only bots fill in, length limits, and at most 30 submissions an hour across the site. No puzzle for visitors.
- **Credit is opt-in.** "Mention me" is off unless ticked. Roy then types the name into the entry's `thanksTo` field, and the entry's page shows it. Nothing is credited automatically.

## Why

- No extra service, account or key holds visitors' details, and deleting a submission removes them from the Studio.
- A suggestion can be read next to the content it would join, and a report links straight to its entry.
- Both forms share their checking, sending, error messages and focus handling, so a fix to one fixes both.

## Trade-off

- **No alert.** Roy has to open the Studio to see new ones. An email could be added later without changing the forms.
- **The write token can edit all content.** Narrower tokens need Sanity's Enterprise plan, so it stays in Vercel and `.env.local` and is used in one file.
- **The hourly limit is for the whole site,** so a flood would briefly block real people too. They're told to try again later, and what they typed stays in the form. Vercel's bot check can be added if spam gets through.
- **With JavaScript turned off, Report a change doesn't appear,** because the page is streamed and revealed by a small script. Entry pages have the same limit. Suggest an entry works without it, and both forms work if they're sent before the site's scripts load.

## Worth remembering

Fill in a Server Action's extra arguments (`bind`) in the page, not inside the form component. If a form is sent before the scripts load, React restarts that component's render while it encodes the action. Binding there makes a new action on every restart, so the server never answered. It was found by testing on slow scripts and fixed before release.
