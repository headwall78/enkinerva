"use client";

import { useSearchParams } from "next/navigation";
import { type FormEvent, type ReactNode, type Ref, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { BoxRow } from "@/components/BoxRow";
import { NoMatches } from "@/components/NoMatches";
import { PatternTile } from "@/components/PatternTile";
import { SearchField } from "@/components/SearchField";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import { SEARCH_HREF } from "@/lib/nav";
import { type Guide, guideTopics, resultsLine, searchGuide } from "./results";

/** Longer than any real search; keeps a pasted page of text out of the address. */
const MAX_LENGTH = 100;
/** Phones and tablets, where focusing the field opens a keyboard over the results. */
const isTouch = () => window.matchMedia("(pointer: coarse)").matches;
/** Safari refuses a page that changes its address too often, so wait for a pause in typing. */
const PAUSE_MS = 300;

/**
 * Site-wide search: a field, and what it finds in all five collections, as you type. Runs in the
 * browser on the lists the page came with (decision 0002: search stays light).
 *
 * The search is kept in the address (/search?q=motion), so it can be shared and Back returns to
 * it. The address is only known in the browser; until then the page shows the field alone.
 */
export function SearchGuide({ guide }: { guide: Guide }) {
  return (
    <Suspense
      fallback={
        <SearchForm>
          <SearchBox value="" onChange={() => {}} />
        </SearchForm>
      }
    >
      <Search guide={guide} />
    </Suspense>
  );
}

function Search({ guide }: { guide: Guide }) {
  const inAddress = (useSearchParams().get("q") ?? "").slice(0, MAX_LENGTH);
  const [query, setQuery] = useState(inAddress);
  // The address as last seen, and as last written from here. When it changes to something this
  // page didn't write (a link, Back), the field follows it; our own writes arrive a moment after
  // the typing, so following those would undo the newest letters.
  const [seen, setSeen] = useState(inAddress);
  const [written, setWritten] = useState(inAddress);
  const [arrivals, setArrivals] = useState(0);
  if (inAddress !== seen) {
    setSeen(inAddress);
    if (inAddress !== written) {
      setWritten(inAddress);
      setQuery(inAddress);
      setArrivals(arrivals + 1);
    }
  }

  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // What the end of the pause will save, for anything that can't wait for it.
  const unsaved = useRef<() => void>(undefined);

  // Ready to type on arrival, but not over results: Back shouldn't open a phone's keyboard.
  useEffect(() => {
    if (field.current?.value === "") field.current.focus({ preventScroll: true });
  }, [arrivals]);

  // Any press saves first, before the link or button reacts. An address change that lands while a
  // link is opening cancels it, and a screen reader can press a link without leaving the field.
  useEffect(() => {
    const saveNow = () => unsaved.current?.();
    document.addEventListener("click", saveNow, true);
    return () => document.removeEventListener("click", saveNow, true);
  }, []);

  const save = (text: string) => {
    clearTimeout(timer.current);
    unsaved.current = undefined;
    const next = text.trim();
    // The pause can end after the visitor has moved on to another page.
    if (window.location.pathname !== SEARCH_HREF || next === written) return;
    setWritten(next);
    window.history.replaceState(null, "", next ? `${SEARCH_HREF}?q=${encodeURIComponent(next)}` : SEARCH_HREF);
  };
  const type = (text: string) => {
    setQuery(text);
    clearTimeout(timer.current);
    unsaved.current = () => save(text);
    timer.current = setTimeout(unsaved.current, PAUSE_MS);
  };
  const jumpTo = (text: string) => {
    setQuery(text);
    save(text);
  };

  const results = useMemo(() => searchGuide(guide, query), [guide, query]);
  const topics = useMemo(() => guideTopics(guide), [guide]);
  const total = Object.values(guide).flat().length;
  const found = results.reduce((sum, { rows }) => sum + rows.length, 0);
  const typed = query.trim();

  return (
    <>
      <SearchForm
        onSubmit={(event) => {
          event.preventDefault();
          save(query);
          // The results are already here, so on a phone Enter only needs to put the keyboard away.
          if (isTouch()) field.current?.blur();
        }}
      >
        <SearchBox ref={field} value={query} onChange={type} onBlur={() => unsaved.current?.()} />
        {/* Only for screen readers when nothing is found: the message below says it to everyone else. */}
        <p
          role="status"
          className={typed && found === 0 ? "sr-only" : "font-body text-small wrap-anywhere text-text-secondary"}
        >
          {resultsLine(found, query, total)}
        </p>
      </SearchForm>

      {!typed && topics.length > 0 && (
        <section className="flex flex-col gap-xxsmall border-t-default border-border-primary pt-small">
          <SectionHeader title="Start with a topic" />
          <ul className="flex flex-wrap gap-xtiny">
            {topics.map((topic) => (
              <li key={topic}>
                <button
                  type="button"
                  onClick={() => {
                    jumpTo(topic);
                    // The topics go away once there are results; keep the keyboard's place.
                    if (!isTouch()) field.current?.focus();
                  }}
                  className="flex cursor-pointer focus-visible:focus-ring"
                >
                  <Tag text={topic} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {typed && found === 0 && (
        <section className="flex flex-col gap-small">
          <PatternTile label="0 results" />
          <NoMatches
            heading={`Nothing in the guide matches “${typed}”.`}
            hint="Search looks at names, summaries, kinds, places, topics and tools. Try fewer words or a shorter one."
            onClear={() => {
              jumpTo("");
              field.current?.focus();
            }}
            gutter=""
          />
        </section>
      )}

      {results.map(({ kind, title, rows }) => (
        <section
          key={kind}
          className="flex flex-col gap-xxsmall border-t-default border-border-primary pt-small"
        >
          <SectionHeader title={title} rightLabel={rows.length} />
          <ul className="flex flex-col [&>*+*]:-mt-xxxtiny">
            {rows.map(({ id, ...row }) => (
              <li key={id}>
                <BoxRow {...row} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

/** A real form, so Enter still searches if it's pressed before the scripts load. */
function SearchForm({ onSubmit, children }: { onSubmit?: (event: FormEvent) => void; children: ReactNode }) {
  return (
    <form role="search" action={SEARCH_HREF} onSubmit={onSubmit} className="flex flex-col gap-xxsmall">
      {children}
    </form>
  );
}

type SearchBoxProps = {
  value: string;
  onChange: (text: string) => void;
  onBlur?: () => void;
  ref?: Ref<HTMLInputElement>;
};

function SearchBox(props: SearchBoxProps) {
  return (
    <SearchField
      {...props}
      label="Search the guide"
      placeholder="Try “motion oakland”"
      name="q"
      maxLength={MAX_LENGTH}
      size="large"
    />
  );
}
