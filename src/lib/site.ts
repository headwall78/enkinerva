/**
 * The site's public origin, for links that leave the site (calendar files, sitemap, link previews).
 * VERCEL_PROJECT_PRODUCTION_URL is set by Vercel on every build and function, previews
 * included, and is the production domain without https://. Locally it falls back to the
 * dev server.
 */
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";
