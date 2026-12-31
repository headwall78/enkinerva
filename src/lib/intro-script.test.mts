import assert from "node:assert/strict";
import { test } from "node:test";
import { INTRO_SCENE } from "./intro-geometry.ts";
import { INTRO_CLASS, INTRO_STORAGE_KEY, introBodyScript, introScript } from "./intro-script.ts";

/** Runs the inline script against a stand-in browser and reports what it did. */
function run({
  pathname = "/",
  hash = "",
  stored = null as string | null,
  reducedMotion = false,
  storageThrows = false,
} = {}) {
  const classes = new Set<string>();
  const storage = new Map<string, string>(stored ? [[INTRO_STORAGE_KEY, stored]] : []);
  const preloaded: string[] = [];
  const sessionStorage = {
    getItem: (k: string) => {
      if (storageThrows) throw new Error("blocked");
      return storage.get(k) ?? null;
    },
    setItem: (k: string, v: string) => void storage.set(k, v),
  };
  const document = { documentElement: { classList: { add: (c: string) => void classes.add(c) } } };
  const matchMedia = () => ({ matches: reducedMotion });
  class Image {
    set src(s: string) {
      preloaded.push(s);
    }
  }
  const script = introScript(["/a.webp", "/b.webp"]);
  new Function("location", "sessionStorage", "matchMedia", "document", "Image", script)(
    { pathname, hash },
    sessionStorage,
    matchMedia,
    document,
    Image,
  );
  return { plays: classes.has(INTRO_CLASS), storedAfter: storage.get(INTRO_STORAGE_KEY), preloaded };
}

test("introScript: plays on the first visit to the home page and fetches the layers early", () => {
  const result = run();
  assert.equal(result.plays, true);
  assert.equal(result.storedAfter, "1"); // a reload mid-intro doesn't start it again
  assert.deepEqual(result.preloaded, ["/a.webp", "/b.webp"]);
});

test("introScript: once per session", () => {
  assert.deepEqual(run({ stored: "1" }), { plays: false, storedAfter: "1", preloaded: [] });
});

test("introScript: home page only, and not when a link jumps to a spot on it", () => {
  assert.equal(run({ pathname: "/events" }).plays, false);
  assert.equal(run({ hash: "#top" }).plays, false);
});

test("introScript: never with reduced motion", () => {
  const result = run({ reducedMotion: true });
  assert.equal(result.plays, false);
  assert.equal(result.preloaded.length, 0);
});

test("introScript: a browser that blocks storage just gets the page", () => {
  assert.equal(run({ storageThrows: true }).plays, false);
});

const bodyScript = introBodyScript({
  layers: { plate: "/p.webp", tower: "/t.webp", fog: "/f.webp" },
  scene: INTRO_SCENE,
  tower: { x: 1056, y: 520, width: 119, height: 581 },
  readyBudgetMs: 1500,
});

test("introBodyScript: does nothing on a visit that doesn't play", () => {
  let touched = false;
  const document = {
    documentElement: { classList: { contains: () => false, remove: () => (touched = true) } },
    createElement: () => {
      touched = true;
    },
  };
  new Function("document", bodyScript)(document);
  assert.equal(touched, false);
});

test("introBodyScript: if the intro breaks, the page shows", () => {
  // A browser missing something the intro needs: the script must uncover the page, not throw.
  const removed: string[] = [];
  const document = {
    documentElement: { classList: { contains: () => true, remove: (c: string) => removed.push(c) } },
    createElement: () => {
      throw new Error("no DOM here");
    },
  };
  assert.doesNotThrow(() => new Function("document", bodyScript)(document));
  assert.deepEqual(removed, [INTRO_CLASS]);
});
