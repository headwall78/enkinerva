// Restyles a MapLibre map style (OpenFreeMap "dark") into the site's palette, for the map on a
// place page (plan docs/plans/2026-12-19-places.md, question 1). Plain TypeScript with no
// imports, so `node --test` runs map-style.test.mts directly, and so no colour is written here:
// the caller reads the Theme tokens from CSS and passes them in.
//
// The rule is "quiet base, one loud thing": navy land, faint cream streets, muted labels, and
// nothing that competes with the peach pin or the grid drawn over the top. Layers this file
// doesn't know (a future change to the upstream style) are hidden rather than left in their
// original colours.

/** The Theme colours the map uses, read from CSS custom properties at runtime. */
export type MapPalette = {
  /** Land: Background/primary (navy) */
  background: string;
  /** Water: Background/secondary */
  water: string;
  /** Streets: Text/primary (cream), drawn at low opacity */
  road: string;
  /** Place and street names: Text/secondary */
  label: string;
  /** Parks: Accent/primary (green), drawn very faint */
  park: string;
};

/** The parts of a MapLibre layer this file reads or writes. */
export type MapLayer = {
  id: string;
  type: string;
  "source-layer"?: string;
  paint?: Record<string, unknown>;
  layout?: Record<string, unknown>;
};

type Style = { layers: MapLayer[] };

const hidden = (layer: MapLayer): MapLayer => ({ ...layer, layout: { ...layer.layout, visibility: "none" } });
const paint = (layer: MapLayer, values: Record<string, unknown>): MapLayer => ({
  ...layer,
  paint: { ...layer.paint, ...values },
});

/** How strong each kind of street is: the bigger the road, the more it shows. */
const roadOpacity: Array<[pattern: RegExp, opacity: number]> = [
  [/^highway_motorway_inner$/, 0.6],
  [/^highway_major_inner$/, 0.4],
  [/^highway_minor$/, 0.2],
  [/^highway_path$/, 0.12],
];

function restyleLayer(layer: MapLayer, palette: MapPalette): MapLayer {
  const { id, type } = layer;

  if (type === "background") return paint(layer, { "background-color": palette.background });

  if (type === "fill") {
    if (id === "water") return paint(layer, { "fill-color": palette.water });
    if (id === "landuse_park" || id === "landcover_wood")
      return paint(layer, { "fill-color": palette.park, "fill-opacity": 0.1 });
    if (id === "building")
      return paint(layer, { "fill-color": palette.road, "fill-opacity": 0.05, "fill-outline-color": palette.background });
    if (id === "road_area_pier") return paint(layer, { "fill-color": palette.background });
    return hidden(layer);
  }

  if (type === "line") {
    if (id === "waterway") return paint(layer, { "line-color": palette.water });
    const road = roadOpacity.find(([pattern]) => pattern.test(id));
    if (road) return paint(layer, { "line-color": palette.road, "line-opacity": road[1] });
    if (/^railway(_transit|_minor)?$/.test(id))
      return paint(layer, { "line-color": palette.label, "line-opacity": 0.3 });
    return hidden(layer);
  }

  if (type === "symbol") {
    // One-way arrows are icons only; the town and city dots are icons beside a name.
    if (!layer.layout?.["text-field"]) return hidden(layer);
    return paint(layer, {
      "text-color": palette.label,
      "text-halo-color": palette.background,
      "text-halo-width": 1.2,
      "text-halo-blur": 0,
      "icon-opacity": 0,
    });
  }

  return hidden(layer);
}

/** A copy of the style with every layer restyled; the original is left as it was. */
export function restyleMap<T extends Style>(style: T, palette: MapPalette): T {
  return { ...style, layers: style.layers.map((layer) => restyleLayer(layer, palette)) };
}
