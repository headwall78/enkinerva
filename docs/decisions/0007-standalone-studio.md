# 0007: Sanity Studio runs standalone, in the same repo

*Status: chosen by Roy, 2026-12-07. Replaces the "embedded at `/studio`" plan in CLAUDE.md.*

## Context

Sanity Studio is the editing app for the site's content. It can run two ways:

1. **Embedded:** mounted inside the Next.js app at `/studio`, sharing its dependencies and its deploy.
2. **Standalone:** its own small app in a `studio/` folder, next to the Next.js app, with its own `package.json`.

The original plan was embedded (one repo, one deploy). Sanity's current guidance now calls embedding legacy and recommends standalone next to the frontend.

## Decision

Standalone, in `studio/` in the same GitHub repo. `npm run studio` starts it on localhost:3333. It deploys free to `cauliflower.sanity.studio`; the site can later redirect `/studio` there.

## Why

- **Faster, separate builds.** The Studio is a large React app. Embedded, it is rebuilt with every site deploy and can clash with the site's React or Next versions. Standalone, each side updates on its own schedule.
- **Studio updates arrive automatically.** A deployed standalone Studio can auto-update to new Sanity releases without a site redeploy.
- **Types from queries.** Sanity TypeGen runs from the Studio folder, reads the site's GROQ queries in `../src` and writes types for them (`src/sanity/sanity.types.ts`), so the site's data is typed end to end.
- **Still one repo.** Schema and site change together in one commit, which is the main thing embedding offered.

## Trade-off

Two dev servers (site on 3000, Studio on 3333) and two deploys (Vercel and Sanity). The root TypeScript and ESLint configs exclude `studio/`, which has its own.
