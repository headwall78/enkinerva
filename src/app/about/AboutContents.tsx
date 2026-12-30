"use client";

import { useEffect, useRef, useState } from "react";
import { IndexRow } from "@/components/IndexRow";
import { currentSection } from "@/lib/current-section";
import { aboutSections, type AboutSectionId } from "./sections";

/**
 * The About page's contents, in the desktop list column (Design > "About / Desktop", 10338:7600).
 * The row of the section being read is selected as the page scrolls.
 *
 * A clicked row stays selected until the visitor scrolls: the last sections are too short to
 * reach the top, so going by position alone would highlight a different row than the one clicked.
 *
 * `current` fixes the selected row, for pages that belong to a section but aren't /about: the
 * Suggest an entry form sits under section 06.
 */
export function AboutContents({ current }: { current?: AboutSectionId }) {
  const [selected, setSelected] = useState<string>(aboutSections[0].id);
  // The section chosen by a click or by the URL, and where that jump left the page.
  const chosen = useRef<{ scrollY: number | null } | null>(null);

  useEffect(() => {
    if (current) return;
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      // The reading line is where anchor links stop: just under the top bar.
      const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const tops = aboutSections.map(({ id }) => {
        const section = document.getElementById(id);
        return section ? section.getBoundingClientRect().top + window.scrollY - line : 0;
      });
      setSelected(aboutSections[currentSection(tops, window.scrollY, maxScroll)].id);
    };

    const onScroll = () => {
      if (chosen.current) {
        // The first scroll after a choice is the jump itself; any later one is the visitor.
        chosen.current.scrollY ??= window.scrollY;
        if (Math.abs(window.scrollY - chosen.current.scrollY) < 2) return;
        chosen.current = null;
      }
      update();
    };

    const fromUrl = () => {
      const id = window.location.hash.slice(1);
      if (!aboutSections.some((section) => section.id === id)) return false;
      chosen.current = { scrollY: null };
      setSelected(id);
      return true;
    };

    if (!fromUrl()) update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", fromUrl);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", fromUrl);
    };
  }, [current]);

  return (
    <div className="flex flex-col">
      {/* As CollectionListHeader's column, without the count and search. The first row's top
          border closes it. */}
      <header className="flex flex-col gap-tiny p-small">
        <p className="font-heading text-label uppercase text-text-secondary">00 / Read me</p>
        <h2 className="font-heading text-h4 text-text-primary">About</h2>
        <p className="font-body text-small text-text-secondary">
          What this guide is, who it’s for, and how entries get in.
        </p>
      </header>
      <nav aria-label={current ? "About" : "On this page"}>
        <ol className="border-b-default border-border-primary">
          {aboutSections.map(({ id, number, title }) => (
            <li key={id}>
              <IndexRow
                number={number}
                title={title}
                href={`/about#${id}`}
                selected={id === (current ?? selected)}
                onClick={() => {
                  chosen.current = { scrollY: null };
                  setSelected(id);
                }}
              />
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
}
