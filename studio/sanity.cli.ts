import {defineCliConfig} from 'sanity/cli'

// Project ID and dataset are public identifiers, not secrets: they also ship in the
// site's browser bundle. Tokens stay in the app's .env.local, never here.
export default defineCliConfig({
  api: {
    projectId: 'v9wr53lp',
    dataset: 'production',
  },
  // Studio host: https://enkinerva.sanity.studio (first deployed 2026-12-09).
  deployment: {
    appId: 'oat69a6303t8ka9hp6les8a4',
    autoUpdates: true,
  },
  // Types for the Next app's GROQ queries. The app lives at the repo root, not in web/.
  typegen: {
    enabled: true,
    path: '../src/**/*.{ts,tsx}',
    schema: 'schema.json',
    generates: '../src/sanity/sanity.types.ts',
    overloadClientMethods: true,
  },
})
