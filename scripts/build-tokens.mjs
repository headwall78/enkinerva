#!/usr/bin/env node
/**
 * Builds src/styles/tokens.css from tokens/tokens.json.
 *
 *   npm run tokens          write the CSS
 *   npm run tokens:check    fail if the CSS is out of date (someone edited it by hand,
 *                           or changed the JSON without rebuilding)
 *
 * Output:
 *   :root                       Base, Sizes, Theme dark, Typography and Layout desktop
 *   @media (width < 62rem)      Tablet values that differ from desktop (Webflow "medium")
 *   @media (width < 48rem)      Mobile values that differ from tablet (Webflow "small")
 *   @utility theme-inverse      Theme Inverse, usable as a class or as hover:theme-inverse
 *
 * The breakpoints match the Tailwind md (48rem) and lg (62rem) set in globals.css, which
 * match Webflow's 767px and 991px.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCE = path.join(root, "tokens/tokens.json");
const OUTPUT = path.join(root, "src/styles/tokens.css");

/*
 * Code-only detail: fonts are self-hosted with next/font, which exposes each family as a
 * CSS variable (set in src/app/layout.tsx). The token keeps the family name; here it gets
 * the next/font variable in front and a fallback behind.
 */
const FONT_STACKS = {
  "IBM Plex Mono": 'var(--font-ibm-plex-mono), "IBM Plex Mono", monospace',
  "Courier Prime": 'var(--font-courier-prime), "Courier Prime", monospace',
};

const { collections } = JSON.parse(readFileSync(SOURCE, "utf8"));
const { base, theme, typography, layout, sizes } = collections;

// Every token name, so references can be checked.
const known = new Set(
  Object.values(collections).flatMap((c) => Object.values(c.modes).flatMap(Object.keys)),
);

const errors = [];

function value(name, raw) {
  const ref = /^\{(--[\w-]+)\}$/.exec(raw);
  if (ref) {
    if (!known.has(ref[1])) errors.push(`${name} points at ${ref[1]}, which does not exist`);
    return `var(${ref[1]})`;
  }
  if (name.startsWith("--font-family--")) {
    if (!FONT_STACKS[raw]) errors.push(`${name}: no font stack for "${raw}" in build-tokens.mjs`);
    return FONT_STACKS[raw] ?? raw;
  }
  return raw;
}

function block(tokens, indent) {
  return Object.entries(tokens)
    .map(([name, raw]) => `${indent}${name}: ${value(name, raw)};`)
    .join("\n");
}

// Each responsive collection keeps desktop as the default and lists only what changes.
// Mobile applies on top of tablet, so it must restate anything that differs from tablet.
function responsive(collection) {
  const { desktop, tablet = {}, mobile = {} } = collection.modes;
  const atTablet = (k) => tablet[k] ?? desktop[k];
  const atMobile = (k) => mobile[k] ?? desktop[k];
  for (const k of [...Object.keys(tablet), ...Object.keys(mobile)]) {
    if (!(k in desktop)) errors.push(`${k} has a tablet or mobile value but no desktop value`);
  }
  const tabletDiff = Object.fromEntries(
    Object.keys(desktop).filter((k) => atTablet(k) !== desktop[k]).map((k) => [k, atTablet(k)]),
  );
  const mobileDiff = Object.fromEntries(
    Object.keys(desktop).filter((k) => atMobile(k) !== atTablet(k)).map((k) => [k, atMobile(k)]),
  );
  return { desktop, tabletDiff, mobileDiff };
}

const type = responsive(typography);
const space = responsive(layout);

const darkKeys = Object.keys(theme.modes.dark).sort().join();
const inverseKeys = Object.keys(theme.modes.inverse).sort().join();
if (darkKeys !== inverseKeys) errors.push("Theme dark and inverse do not list the same variables");

const css = `/*
 * Design tokens. GENERATED from tokens/tokens.json by scripts/build-tokens.mjs.
 * Do not edit by hand: change tokens.json, then run \`npm run tokens\`.
 *
 * Names are the CSS variables Webflow generates, which Figma's code syntax also uses, so
 * a component reads the same tokens here, in Webflow and in a Webflow code component.
 */

:root {
  /* Base */
${block(base.modes.default, "  ")}

  /* Sizes */
${block(sizes.modes.default, "  ")}

  /* Theme (Dark) */
${block(theme.modes.dark, "  ")}

  /* Typography (Desktop) */
${block(type.desktop, "  ")}

  /* Layout (Desktop) */
${block(space.desktop, "  ")}
}

/* Tablet (Webflow "medium", up to 991px) */
@media (width < 62rem) {
  :root {
${block({ ...type.tabletDiff, ...space.tabletDiff }, "    ")}
  }
}

/* Mobile (Webflow "small" and below, up to 767px) */
@media (width < 48rem) {
  :root {
${block({ ...type.mobileDiff, ...space.mobileDiff }, "    ")}
  }
}

/*
 * Theme mode "Inverse" (cream). Use as a class (\`theme-inverse\`) or with a variant
 * (\`hover:theme-inverse\`): it swaps the Theme variables, and everything inside follows.
 */
@utility theme-inverse {
${block(theme.modes.inverse, "  ")}
  background-color: var(--_theme---background--primary);
}
`.replace(/\n  :root \{\n\n  \}\n/g, "\n  :root {}\n");

if (errors.length) {
  console.error(`tokens.json has ${errors.length} problem(s):\n- ${errors.join("\n- ")}`);
  process.exit(1);
}

if (process.argv.includes("--check")) {
  const current = readFileSync(OUTPUT, "utf8");
  if (current !== css) {
    console.error("src/styles/tokens.css is out of date. Run `npm run tokens`.");
    process.exit(1);
  }
  console.log("tokens.css is up to date.");
} else {
  writeFileSync(OUTPUT, css);
  console.log(`Wrote ${path.relative(root, OUTPUT)}`);
}
