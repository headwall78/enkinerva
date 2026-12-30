"use client";

import { useEffect, useRef, useState } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import { LabelTab } from "@/components/LabelTab";
import { restyleMap, type MapPalette } from "@/lib/map-style";

/**
 * The map on a place page (Figma "Places / Detail / Desktop" > Section / Map, 10403:9926;
 * Roy chose a real map on 2026-12-20).
 *
 * Starts as the Figma tile: the grid with the place's name in a tab and the peach pin in the
 * middle. Only when it comes near the screen does it download MapLibre (about 405 KB gzipped,
 * library and worker, measured 2026-12-22, so no other page pays for it) and draws the real map
 * in its place: free OpenStreetMap tiles from OpenFreeMap, restyled to the Theme colours
 * (src/lib/map-style.ts). The grid fades out as the map arrives (Roy, 2026-12-30: no grid lines
 * over the map). If WebGL or the tiles fail, the grid tile simply stays: the address and Get
 * directions still work.
 *
 * Scrolling the page never zooms the map: that needs Ctrl/⌘ + scroll, or two fingers on a phone.
 */
export type PlaceMapProps = {
  name: string;
  lat: number;
  lng: number;
};

// The peach pin: a 20px circle (the xsmall step) with a navy ring, as in Figma.
const pinClasses = "block size-xsmall rounded-full border-default border-background-primary bg-accent-alternate";

// OpenFreeMap's dark style: few layers, all of which map-style.ts knows. No account or key.
const STYLE_URL = "https://tiles.openfreemap.org/styles/dark";

/** Reads the Theme colours from CSS, so the map follows the tokens (and any future mode). */
function readPalette(element: HTMLElement): MapPalette {
  const css = getComputedStyle(element);
  const token = (name: string) => css.getPropertyValue(name).trim();
  return {
    background: token("--_theme---background--primary"),
    water: token("--_theme---background--secondary"),
    road: token("--_theme---text--primary"),
    label: token("--_theme---text--secondary"),
    park: token("--_theme---accent--primary"),
  };
}

export function PlaceMap({ name, lat, lng }: PlaceMapProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const frame = frameRef.current;
    const container = mapRef.current;
    if (!frame || !container) return;

    let cancelled = false;
    let map: import("maplibre-gl").Map | undefined;

    async function start() {
      try {
        const [maplibre, style] = await Promise.all([
          import("maplibre-gl"),
          fetch(STYLE_URL).then((response) => {
            if (!response.ok) throw new Error(`Map style: ${response.status}`);
            return response.json();
          }),
        ]);
        if (cancelled || !container) return;

        // The worker is a separate file in MapLibre 6. This reference makes the bundler ship it
        // and gives MapLibre its URL; it would otherwise look next to the bundled code.
        maplibre.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

        map = new maplibre.Map({
          container,
          style: restyleMap(style, readPalette(container)),
          center: [lng, lat],
          zoom: 14.5,
          cooperativeGestures: true,
          attributionControl: { compact: true },
          dragRotate: false,
          pitchWithRotate: false,
        });
        map.touchZoomRotate.disableRotation();
        map.addControl(new maplibre.NavigationControl({ showCompass: false }), "bottom-right");
        // MapLibre positions the marker itself, so it gets its own element; the placeholder pin
        // underneath is hidden once the map is ready.
        const pin = document.createElement("span");
        pin.className = pinClasses;
        pin.setAttribute("aria-hidden", "true");
        new maplibre.Marker({ element: pin }).setLngLat([lng, lat]).addTo(map);
        map.once("load", () => !cancelled && setReady(true));
      } catch {
        // No WebGL, offline, or the tiles are down: keep the grid tile.
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          void start();
        }
      },
      { rootMargin: "300px" },
    );
    observer.observe(frame);

    return () => {
      cancelled = true;
      observer.disconnect();
      map?.remove();
    };
  }, [lat, lng]);

  return (
    <div
      ref={frameRef}
      className="place-map relative h-(--_sizes---grid-columns--small) overflow-hidden border-default border-border-primary bg-background-secondary"
    >
      <div
        ref={mapRef}
        className={`absolute inset-0 transition-opacity duration-300 ${ready ? "opacity-100" : "opacity-0"}`}
        aria-label={`Map of ${name}`}
        role="region"
      />
      {/* The grid: the whole picture until the map loads, or if it never does. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 pattern-grid transition-opacity duration-300 ${ready ? "opacity-0" : "opacity-100"}`}
      />
      <div className="pointer-events-none absolute top-xxsmall left-xxsmall">
        <LabelTab text={name} />
      </div>
      {/* Until the map is ready, the pin sits in the middle of the grid, as in Figma. */}
      {!ready && <span aria-hidden="true" className={`absolute top-1/2 left-1/2 -translate-1/2 ${pinClasses}`} />}
    </div>
  );
}
