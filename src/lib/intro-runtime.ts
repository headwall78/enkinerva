import type { Box, IntroScene, introGeometry, SceneTransform } from "./intro-geometry.ts";

/**
 * Sutro Tower intro: on the first visit of a session the home page opens with the hero photo
 * drawn in, line by line, full screen. The tower builds up out of the fog, then the picture
 * shrinks into Image 01 and hands over to the real photo. Matches the After Effects comp
 * (drafts/motion/sutro-intro, v3): the timings below are its keyframes, in milliseconds.
 *
 * The browser draws it with CSS (`.sutro-intro` in globals.css) and the Web Animations API, from
 * three image layers (about 145 KB), so the lines are the site's own halftone at any screen size.
 *
 * Plain JavaScript rather than a React component, written into the page as an inline script at
 * the top of <body> (layout.tsx, lib/intro-script.ts). It doesn't wait for the page's JavaScript
 * or for React, only for its own layers, so it starts as soon as they arrive, even on a slow
 * phone. It adds its overlay to <body>, which React skips over, and removes it when done.
 *
 * playIntro must stay self-contained for that: it may use its arguments and browser built-ins
 * only, nothing else from this file. Any click, key, scroll or touch skips it. Hidden from screen
 * readers: it is decoration, and the page underneath is always there.
 */
export type IntroConfig = {
  /** The class the <head> script put on <html> when this visit should play */
  className: string;
  layers: { plate: string; tower: string; fog: string };
  scene: IntroScene;
  /** Where the tower layer sits in the scene */
  tower: Box;
  /** From navigation start: if the layers aren't ready by then, skip rather than hold the page */
  readyBudgetMs: number;
};

export function playIntro(config: IntroConfig, makeGeometry: typeof introGeometry) {
  const html = document.documentElement;
  if (!html.classList.contains(config.className)) return;

  const T = {
    reveal: { delay: 0, duration: 950, easing: "cubic-bezier(0.3, 0.3, 0.65, 1)" },
    sceneIn: { delay: 0, duration: 900, easing: "cubic-bezier(0.2, 0, 0.4, 1)" },
    towerBuild: { delay: 350, duration: 500, easing: "cubic-bezier(0.15, 0, 0.45, 1)" },
    fog: { delay: 0, duration: 1850, easing: "linear" },
    shrink: { delay: 1000, duration: 750, easing: "cubic-bezier(0.8, 0, 0.15, 1)" },
    backdropOut: { delay: 1450, duration: 400, easing: "cubic-bezier(0.5, 0, 0.4, 1)" },
    frameOut: { delay: 1850, duration: 150, easing: "linear" },
    /** How long the frame's crop stays put after the shrink: well past the end (see start). */
    cropHold: 5000,
    /** When the hero cell can't be seen whole, the picture fades out after the draw-in instead. */
    fadeAway: { delay: 1000, duration: 400, easing: "ease-in" },
    skip: { delay: 0, duration: 250, easing: "ease-out" },
  };
  /** The comp's Linear Wipe brings the tower in from 77% to 30% of the scene's height. */
  const towerEdgeFrom = config.scene.height * 0.77 - config.tower.y;
  const towerEdgeTo = config.scene.height * 0.3 - config.tower.y;
  /** Fog drifts 115 scene px to the left and settles where it is in the photo. */
  const fogDrift = 115;
  /** The stripes repeat every 6 px across (halftone-lines). */
  const stripeRepeat = 6;

  const geometry = makeGeometry(config.scene);
  const { width, height, anchor } = config.scene;
  const px = (n: number) => `${n}px`;
  const transform = (t: SceneTransform) => `translate(${t.x}px, ${t.y}px) scale(${t.scale})`;

  // The overlay. It's in <body> before the rest of the page is even read, so the page never
  // shows before it; CSS shows it only while <html> has the class.
  const make = (name: string, parent: HTMLElement, tag = "div") => {
    const node = document.createElement(tag);
    node.className = `sutro-intro__${name}`;
    parent.appendChild(node);
    return node;
  };
  const root = document.createElement("div");
  root.className = "sutro-intro";
  root.setAttribute("aria-hidden", "true");
  const backdrop = make("backdrop", root);
  const frame = make("frame", root);
  const halftone = make("halftone", frame);
  const scene = make("scene", halftone);
  Object.assign(scene.style, {
    left: px(-anchor.x),
    top: px(-anchor.y),
    width: px(width),
    height: px(height),
    transformOrigin: `${anchor.x}px ${anchor.y}px`,
  });
  const layer = (name: string, src: string, box: Box) => {
    const img = make(name, scene, "img") as HTMLImageElement;
    img.alt = "";
    img.src = src;
    Object.assign(img.style, { left: px(box.x), top: px(box.y), width: px(box.width), height: px(box.height) });
    return img;
  };
  const full = { x: 0, y: 0, width, height };
  const images = [
    layer("plate", config.layers.plate, full),
    layer("tower", config.layers.tower, config.tower),
    layer("fog", config.layers.fog, full),
  ];
  const [, tower, fog] = images;
  make("stripes", halftone);
  const reveal = make("reveal", halftone);
  make("ink", frame);
  make("base", frame);
  document.body.appendChild(root);

  const animations: Animation[] = [];
  let finished = false;
  let started = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    removeListeners();
    root.remove(); // before cancelling, which would put the picture back to full size
    animations.forEach((a) => a.cancel());
    html.classList.remove(config.className);
  };
  const skip = () => {
    if (finished) return;
    if (!started) return finish();
    removeListeners();
    const fade = root.animate([{ opacity: getComputedStyle(root).opacity }, { opacity: 0 }], {
      ...T.skip,
      fill: "forwards",
    });
    animations.push(fade);
    fade.finished.then(finish, finish);
  };
  const skipEvents = ["pointerdown", "keydown", "wheel", "touchstart"];
  const removeListeners = () => skipEvents.forEach((e) => window.removeEventListener(e, skip));
  skipEvents.forEach((e) => window.addEventListener(e, skip, { passive: true }));

  // Wait for the layers, the rest of the page (to measure the cell) and the fonts (which can
  // move the cell on phones), but not past the budget.
  const pageRead =
    document.readyState === "loading"
      ? new Promise((resolve) => document.addEventListener("DOMContentLoaded", resolve, { once: true }))
      : Promise.resolve();
  const timeout = new Promise((_, reject) =>
    setTimeout(reject, Math.max(0, config.readyBudgetMs - performance.now())),
  );
  Promise.race([Promise.all([...images.map((img) => img.decode()), pageRead, document.fonts.ready]), timeout]).then(
    () => {
      try {
        start();
      } catch {
        finish(); // a browser that can't run part of it gets the page
      }
    },
    finish,
  );

  function start() {
    if (finished) return;
    // A page restored part-way down: the hero isn't where the intro would land.
    if (window.scrollY > 0) return finish();

    const viewport = { width: html.clientWidth, height: html.clientHeight };
    const target = document.querySelector("[data-intro-target]")?.getBoundingClientRect();
    const cell = target && { x: target.x, y: target.y, width: target.width, height: target.height };
    const begin = geometry.introStart(viewport);
    scene.style.transform = transform(begin);
    const run = (el: HTMLElement, keyframes: Keyframe[], timing: KeyframeAnimationOptions) => {
      const animation = el.animate(keyframes, { ...timing, fill: "both" });
      animations.push(animation);
      return animation;
    };

    run(reveal, [{ "--intro-reveal": 0.06 }, { "--intro-reveal": 1 }], T.reveal);
    run(scene, [{ opacity: 0.35 }, { opacity: 1 }], T.sceneIn);
    run(tower, [{ "--intro-tower-edge": px(towerEdgeFrom) }, { "--intro-tower-edge": px(towerEdgeTo) }], T.towerBuild);
    run(fog, [{ translate: `${fogDrift}px 0` }, { translate: "0 0" }], T.fog);

    let last: Animation;
    if (cell && geometry.cellIsUsable(viewport, cell)) {
      // Line the stripes up with the cell's: both are measured from the box's bottom-right corner.
      const offset = cell.x + cell.width + cell.y + cell.height - viewport.width - viewport.height;
      root.style.setProperty("--intro-stripe-shift", px(((offset % stripeRepeat) + stripeRepeat) % stripeRepeat));

      const end = geometry.introEnd(cell);
      const inset = geometry.frameInset(viewport, cell);
      run(scene, [{ transform: transform(begin) }, { transform: transform(end) }], T.shrink);
      // The crop shrinks with the scene, then holds instead of ending. When a clip-path animation
      // ends, Chrome can drop the crop for one frame, which flashed the whole picture over the
      // page. So it's still running when finish() takes the overlay away.
      const crop = `inset(${inset.top}px ${inset.right}px ${inset.bottom}px ${inset.left}px)`;
      const cropDuration = T.shrink.duration + T.cropHold;
      run(
        frame,
        [
          { clipPath: "inset(0px 0px 0px 0px)", easing: T.shrink.easing },
          { clipPath: crop, offset: T.shrink.duration / cropDuration },
          { clipPath: crop },
        ],
        { delay: T.shrink.delay, duration: cropDuration },
      );
      run(backdrop, [{ opacity: 1 }, { opacity: 0 }], T.backdropOut);
      last = run(frame, [{ opacity: 1 }, { opacity: 0 }], T.frameOut);
    } else {
      last = run(root, [{ opacity: 1 }, { opacity: 0 }], T.fadeAway);
    }
    last.finished.then(finish, () => {});
    // Only now: until it's marked as playing, CSS uncovers the page by itself after 4 s.
    started = true;
    root.dataset.playing = "";
  }
}
