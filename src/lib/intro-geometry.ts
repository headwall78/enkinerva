/**
 * Geometry for the Sutro Tower intro (lib/intro-runtime.ts). The intro shows the layered scene
 * from the After Effects comp: 1850 × 1508 px, of which the hero photo is one crop. It starts
 * filling the screen and shrinks onto the hero's Image 01 cell, where the real photo takes over.
 *
 * A transform here is where the scene's anchor lands on screen, and the scene's scale. The anchor
 * is the centre of the hero crop, so the start (anchor at the screen's centre) and the end (anchor
 * at the photo's centre in the cell) are both one point and one scale, and every frame between is
 * a straight line from one to the other.
 *
 * introGeometry is written into the page as text, with the runtime, so it runs before React does.
 * It must stay self-contained: it may use its argument and built-ins (Math) only, nothing else
 * from this file. A test checks that it still works after being turned into text.
 */
export type Box = { x: number; y: number; width: number; height: number };
export type Viewport = { width: number; height: number };
export type SceneTransform = { x: number; y: number; scale: number };
export type Inset = { top: number; right: number; bottom: number; left: number };
export type IntroScene = {
  width: number;
  height: number;
  crop: Box;
  anchor: { x: number; y: number };
};

export const INTRO_SCENE: IntroScene = {
  width: 1850,
  height: 1508,
  /** The hero photo (sutro-tower-fog) is this part of the scene. */
  crop: { x: 599, y: 438, width: 854, height: 1044 },
  /** The crop's centre: the point the scene scales around. */
  anchor: { x: 1026, y: 960 },
};

export type IntroGeometry = ReturnType<typeof introGeometry>;

export function introGeometry(scene: IntroScene) {
  const { width: W, height: H, crop, anchor } = scene;
  /** A hair over the smallest cover, so rounding never shows a sliver of navy at an edge. */
  const coverMargin = 1.01;

  return {
    /** The scene filling the screen, centred on the anchor. */
    introStart(viewport: Viewport): SceneTransform {
      const halfW = viewport.width / 2;
      const halfH = viewport.height / 2;
      // The anchor isn't the scene's centre, so each side needs its own scale to reach the edge.
      const cover = Math.max(halfW / anchor.x, halfW / (W - anchor.x), halfH / anchor.y, halfH / (H - anchor.y));
      return { x: halfW, y: halfH, scale: cover * coverMargin };
    },

    /** Where the hero shows the photo: the crop covering the cell (object-cover), top aligned and centred across (object-top). */
    introEnd(cell: Box): SceneTransform {
      const scale = Math.max(cell.width / crop.width, cell.height / crop.height);
      const left = cell.x + (cell.width - crop.width * scale) / 2;
      return { x: left + (anchor.x - crop.x) * scale, y: cell.y + (anchor.y - crop.y) * scale, scale };
    },

    /** The whole scene's box on screen for a transform. */
    photoBounds(t: SceneTransform): Box {
      return { x: t.x - anchor.x * t.scale, y: t.y - anchor.y * t.scale, width: W * t.scale, height: H * t.scale };
    },

    /** The frame at the end, as clip-path inset distances from the screen's edges. The start is no inset. */
    frameInset(viewport: Viewport, cell: Box): Inset {
      const round = (n: number) => Math.round(n * 100) / 100;
      return {
        top: round(cell.y),
        right: round(viewport.width - cell.x - cell.width),
        bottom: round(viewport.height - cell.y - cell.height),
        left: round(cell.x),
      };
    },

    /** A frame between two transforms. The browser does the same when it animates the transform. */
    lerpTransform(from: SceneTransform, to: SceneTransform, t: number): SceneTransform {
      const lerp = (a: number, b: number) => a + (b - a) * t;
      return { x: lerp(from.x, to.x), y: lerp(from.y, to.y), scale: lerp(from.scale, to.scale) };
    },

    /** The intro only lands on a cell it can see whole; otherwise it fades out instead. */
    cellIsUsable(viewport: Viewport, cell: Box): boolean {
      return (
        cell.width > 0 &&
        cell.height > 0 &&
        cell.x >= 0 &&
        cell.y >= 0 &&
        cell.x + cell.width <= viewport.width + 0.5 &&
        cell.y + cell.height <= viewport.height + 0.5
      );
    },
  };
}
