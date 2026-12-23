# 0009: Place pages get a real map, loaded only when it's needed

*Status: agreed with Roy on 2026-12-20, as part of the Places plan (`docs/plans/2026-12-19-places.md`). Built 2026-12-22.*

## Context

Roy's Figma place page ("Places / Detail / Desktop", Section / Map) has a map tile: the line grid, the place's name in a label tab and a peach pin. Where a place is matters more than for any other content type, since people decide whether to go by how far it is.

Options:

1. **Keep the Figma tile as a picture.** No cost, but it shows nothing about where the place is.
2. **Embed Google Maps.** Familiar, but it looks like Google, not the site, sets cookies, and the embed API needs a key.
3. **A real map styled to the site.** Free OpenStreetMap tiles drawn by an open-source library, recoloured with the site's own tokens.

## Decision

Option 3, built so that it costs nothing on any other page and never breaks the page it's on.

- **Library and tiles:** [MapLibre GL JS](https://maplibre.org/) 6 (BSD-3 licence) draws vector tiles from [OpenFreeMap](https://openfreemap.org/) (no account or key). The map data is © OpenStreetMap contributors, credited in the map's attribution corner.
- **Styled from the tokens at runtime:** `src/lib/map-style.ts` is a small, pure function (tested) that takes OpenFreeMap's style and a palette and recolours it: navy land, water one step lighter, cream roads and labels at low opacity, and almost every other layer hidden. The palette is read from the Theme CSS variables in the browser, so the map follows the tokens and would follow a new mode without code changes.
- **Loaded only when it's needed:** the page first shows the Figma tile itself (grid, name tab, peach pin). When it comes within 300px of the screen, the browser downloads MapLibre (about 405 KB gzipped, library and worker, measured 2026-12-22) and fades the map in under the grid. Other pages download none of it (checked on /events, /groups and /places).
- **Fails safe:** if WebGL, the library or the tiles fail, the tile simply stays. The address and Get directions (a Google Maps directions link built from the coordinates) still work.
- **Doesn't trap scrolling:** zooming needs Ctrl/⌘ + scroll or two fingers on a phone (MapLibre's cooperative gestures), so scrolling down the page never zooms the map instead.
- **Only with a pin:** the Map section appears only when a place has coordinates.

## Why

- It shows real information while still looking like the design, including the grid laid over it.
- No keys, accounts or per-view costs, and no embedded third-party widget.
- The heavy part is paid for only by people who scroll to a map.
- The colour logic is one tested function, not a hand-edited style file.

## Trade-off

- About 405 KB the first time a visitor opens a map. It's cached after that, but it's still the biggest single download on the site.
- OpenFreeMap is a free community service with no service-level agreement. If it went away, the tile fallback keeps pages working, and the style URL is one constant to change.
- The restyle depends on OpenFreeMap's layer names. If they change, unknown layers are hidden rather than shown in the wrong colours, so the map would look emptier, not broken.
- WebGL is needed for the real map; very old browsers keep the tile.
