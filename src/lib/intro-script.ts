import { introGeometry, type Box, type IntroScene } from "./intro-geometry.ts";
import { playIntro } from "./intro-runtime.ts";

/**
 * The Sutro Tower intro as two tiny inline scripts (layout.tsx).
 *
 * introScript runs in <head> before the first paint and decides whether this visit plays. Deciding
 * there, not in React, means the page never flashes before the intro covers it, and visitors who
 * won't see it never download its layers. It plays on a fresh visit to the home page, once per
 * browser session, and never for people who ask for reduced motion or for links that jump to a
 * spot on the page. The flag is set as soon as it decides, so a reload mid-intro goes straight to
 * the page.
 *
 * introBodyScript runs at the top of <body> and, if the visit plays, starts the intro
 * (lib/intro-runtime.ts) without waiting for the page's JavaScript.
 */
export const INTRO_CLASS = "intro-play";
export const INTRO_STORAGE_KEY = "enkinerva-intro";

export function introScript(layerSources: string[]): string {
  return `(function(){try{if(location.pathname!=="/"||location.hash||sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem(${JSON.stringify(INTRO_STORAGE_KEY)},"1");document.documentElement.classList.add(${JSON.stringify(INTRO_CLASS)});${JSON.stringify(layerSources)}.forEach(function(s){new Image().src=s})}catch(e){}})()`;
}

export function introBodyScript(options: {
  layers: { plate: string; tower: string; fog: string };
  scene: IntroScene;
  tower: Box;
  readyBudgetMs: number;
}): string {
  const config = { className: INTRO_CLASS, ...options };
  // The functions travel as their own source text: both are self-contained (tests check it).
  // If anything goes wrong, drop the class so the page shows.
  return `try{(${playIntro.toString()})(${JSON.stringify(config)},${introGeometry.toString()})}catch(e){document.documentElement.classList.remove(${JSON.stringify(INTRO_CLASS)})}`;
}
