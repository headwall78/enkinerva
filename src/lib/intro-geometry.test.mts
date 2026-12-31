import assert from "node:assert/strict";
import { test } from "node:test";
import { INTRO_SCENE, introGeometry, type Box } from "./intro-geometry.ts";

const { cellIsUsable, frameInset, introEnd, introStart, lerpTransform, photoBounds } = introGeometry(INTRO_SCENE);

const near = (actual: number, expected: number, tolerance = 0.01) =>
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`);

const desktop = { width: 1440, height: 900 };
// Image 01 at 1440 × 900, measured on the site (and the After Effects end frame).
const desktopCell: Box = { x: 720, y: 72, width: 359, height: 440.27 };

test("introStart: the photo fills the screen from its centre, as in the After Effects comp", () => {
  const start = introStart(desktop);
  // The comp starts at 88%: the smallest scale that still covers 1440 × 900, plus a hair of margin.
  near(start.scale, 0.8827, 0.001);
  assert.deepEqual([start.x, start.y], [720, 450]);
});

test("introStart: covers every screen shape, phones included", () => {
  for (const viewport of [desktop, { width: 390, height: 844 }, { width: 1920, height: 1080 }, { width: 768, height: 1024 }]) {
    const photo = photoBounds(introStart(viewport));
    assert.ok(photo.x <= 0 && photo.y <= 0, `top-left gap at ${viewport.width}×${viewport.height}`);
    assert.ok(photo.x + photo.width >= viewport.width, `right gap at ${viewport.width}×${viewport.height}`);
    assert.ok(photo.y + photo.height >= viewport.height, `bottom gap at ${viewport.width}×${viewport.height}`);
  }
});

test("introEnd: lands where the hero shows the photo (object-cover, object-top)", () => {
  const end = introEnd(desktopCell);
  // The comp's end keyframe: 42.171% at (899.5, 292.13).
  near(end.scale, 0.42171, 0.00001);
  near(end.x, 899.5, 0.05);
  near(end.y, 292.13, 0.05);
});

test("introEnd: a wide cell is covered by width, still lined up at the top", () => {
  const cell: Box = { x: 16, y: 120, width: 400, height: 300 };
  const end = introEnd(cell);
  near(end.scale, 400 / 854, 0.00001);
  const photo = photoBounds(end);
  // The hero crop starts 438 px down the scene: its top edge sits on the cell's top edge.
  near(photo.y + 438 * end.scale, cell.y);
  near(photo.x + 599 * end.scale, cell.x);
});

test("frameInset: the frame ends on the cell's edges", () => {
  assert.deepEqual(frameInset(desktop, desktopCell), { top: 72, right: 361, bottom: 387.73, left: 720 });
});

test("the frame never runs past the photo on the way in (no navy gap at the edges)", () => {
  for (const [viewport, cell] of [
    [desktop, desktopCell],
    [{ width: 390, height: 844 }, { x: 16, y: 96, width: 175, height: 210 }],
  ] as const) {
    const start = introStart(viewport);
    const end = introEnd(cell);
    const inset = frameInset(viewport, cell);
    for (let t = 0; t <= 1; t += 0.05) {
      const photo = photoBounds(lerpTransform(start, end, t));
      const left = inset.left * t;
      const top = inset.top * t;
      const right = viewport.width - inset.right * t;
      const bottom = viewport.height - inset.bottom * t;
      assert.ok(photo.x <= left + 0.01 && photo.y <= top + 0.01, `gap top/left at t=${t.toFixed(2)}`);
      assert.ok(photo.x + photo.width >= right - 0.01, `gap right at t=${t.toFixed(2)}`);
      assert.ok(photo.y + photo.height >= bottom - 0.01, `gap bottom at t=${t.toFixed(2)}`);
    }
  }
});

test("cellIsUsable: only a cell that is fully on screen", () => {
  assert.equal(cellIsUsable(desktop, desktopCell), true);
  assert.equal(cellIsUsable(desktop, { ...desktopCell, width: 0 }), false);
  assert.equal(cellIsUsable(desktop, { ...desktopCell, y: 700 }), false); // runs below the fold
  assert.equal(cellIsUsable(desktop, { ...desktopCell, y: -10 }), false); // page opened scrolled
});

test("introGeometry still works once written into the page as text", () => {
  // The runtime carries it into an inline script, so it can't lean on anything else in its file.
  const revived = new Function(`return (${introGeometry.toString()})`)() as typeof introGeometry;
  const copy = revived(INTRO_SCENE);
  assert.deepEqual(copy.introEnd(desktopCell), introEnd(desktopCell));
  assert.deepEqual(copy.introStart(desktop), introStart(desktop));
  assert.deepEqual(copy.frameInset(desktop, desktopCell), frameInset(desktop, desktopCell));
});
