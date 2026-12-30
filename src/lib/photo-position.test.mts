import assert from "node:assert/strict";
import { test } from "node:test";
import { photoPosition } from "./photo-position.ts";

test("photoPosition: centred when no hotspot is set", () => {
  assert.equal(photoPosition(undefined, undefined), "50% 50%");
  assert.equal(photoPosition(null, { top: 0.2, bottom: 0, left: 0, right: 0 }), "50% 50%");
});

test("photoPosition: follows the hotspot", () => {
  assert.equal(photoPosition({ x: 0.25, y: 0.8 }, null), "25% 80%");
});

test("photoPosition: a hotspot is measured on the whole photo, the page only gets the crop", () => {
  // Cropped to the right half: a point three quarters across the photo is halfway across the crop.
  assert.equal(photoPosition({ x: 0.75, y: 0.5 }, { left: 0.5, right: 0, top: 0, bottom: 0 }), "50% 50%");
});

test("photoPosition: a hotspot outside the crop stays at its edge", () => {
  assert.equal(photoPosition({ x: 0.1, y: 0.95 }, { left: 0.5, right: 0, top: 0, bottom: 0.2 }), "0% 100%");
});
