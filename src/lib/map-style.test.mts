import assert from "node:assert/strict";
import { test } from "node:test";
import { restyleMap, type MapLayer, type MapPalette } from "./map-style.ts";

const palette: MapPalette = {
  background: "navy",
  water: "deep",
  road: "cream",
  label: "muted",
  park: "green",
};

const style: { version: number; layers: MapLayer[] } = {
  version: 8,
  layers: [
    { id: "background", type: "background", paint: { "background-color": "black" } },
    { id: "water", type: "fill", paint: { "fill-color": "grey" } },
    { id: "landuse_residential", type: "fill", paint: { "fill-color": "grey" } },
    { id: "highway_major_inner", type: "line", paint: { "line-color": "grey", "line-width": 2 } },
    { id: "highway_major_casing", type: "line", paint: { "line-color": "grey" } },
    { id: "road_oneway", type: "symbol", layout: { "icon-image": "arrow" } },
    { id: "place_city", type: "symbol", layout: { "text-field": "{name}", "icon-image": "dot" } },
    { id: "something_new", type: "fill-extrusion" },
  ],
};

const byId = (id: string) => restyleMap(style, palette).layers.find((layer) => layer.id === id);

test("restyleMap: land, water and streets take the palette", () => {
  assert.equal(byId("background")?.paint?.["background-color"], "navy");
  assert.equal(byId("water")?.paint?.["fill-color"], "deep");
  const road = byId("highway_major_inner");
  assert.equal(road?.paint?.["line-color"], "cream");
  assert.equal(road?.paint?.["line-opacity"], 0.4);
  assert.equal(road?.paint?.["line-width"], 2, "keeps the upstream width");
});

test("restyleMap: labels stay, icon-only and unknown layers are hidden", () => {
  assert.equal(byId("place_city")?.paint?.["text-color"], "muted");
  assert.equal(byId("place_city")?.layout?.visibility, undefined);
  for (const id of ["road_oneway", "highway_major_casing", "landuse_residential", "something_new"]) {
    assert.equal(byId(id)?.layout?.visibility, "none", id);
  }
});

test("restyleMap: leaves the original style untouched", () => {
  restyleMap(style, palette);
  assert.equal(style.layers[0].paint?.["background-color"], "black");
});
