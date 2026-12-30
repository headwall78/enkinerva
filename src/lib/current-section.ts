/** Scroll distance each closing section gets to itself, in px. */
const SLICE = 60;

/**
 * Which section of a long page is being read, for highlighting its row in a contents list.
 *
 * tops: for each section, the scroll position at which its top reaches the reading line.
 * The current section is the last one whose top has got there. Short sections at the end of a
 * page may never get there, because the page runs out first, so the closing sections start
 * early enough for each to have a slice of the scroll, and the last starts exactly at the end.
 */
export function currentSection(tops: number[], scrollY: number, maxScroll: number): number {
  if (maxScroll <= 0) return 0;

  const slice = Math.min(SLICE, maxScroll / tops.length);
  let current = 0;
  tops.forEach((top, index) => {
    const latestStart = maxScroll - slice * (tops.length - 1 - index);
    // Half a pixel of slack: browsers report fractions of a pixel when zoomed.
    if (scrollY + 0.5 >= Math.min(top, latestStart)) current = index;
  });
  return current;
}
