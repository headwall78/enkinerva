"use client";

import { useId, useMemo, useState } from "react";
import { CollectionListHeader } from "@/components/CollectionListHeader";
import { GroupHeading } from "@/components/GroupHeading";
import { ListRow } from "@/components/ListRow";
import { NoMatches } from "@/components/NoMatches";
import { Tag } from "@/components/Tag";
import {
  areaLabel,
  groupByArea,
  joinMeta,
  placeCostLabel,
  placeKindLabel,
  placeKindShort,
  placeKindValues,
  placeNumbers,
} from "@/sanity/format";
import type { PlaceListItem } from "@/sanity/place";

/**
 * The places list, in the two forms the other lists have:
 * - column: the desktop list column (Design > "Places / Detail / Desktop", 10403:9636).
 *   Grouped by area; rows show the short kind over a running number ("Venue 01"),
 *   neighborhood · area, and the cost tag (Roy, 2026-12-20: one field, one set of words).
 * - page: the mobile list page. Figma has no mobile Places list, so it follows
 *   "Events / List / Mobile" (10340:8170): the same area groups, kind chips that scroll
 *   sideways, and the cost moved into the meta.
 */
export type PlacesListProps = {
  places: PlaceListItem[];
  variant: "column" | "page";
  /** Slug of the place open in the detail panel */
  selectedSlug?: string | null;
};

export function PlacesList({ places, variant, selectedSlug }: PlacesListProps) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const id = useId();
  const isColumn = variant === "column";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  const numbers = useMemo(() => placeNumbers(places), [places]);
  // Kinds that have at least one place, in the schema's order.
  const kinds = useMemo(
    () => placeKindValues.filter((value) => places.some((place) => place.kind === value)),
    [places],
  );

  const needle = query.trim().toLowerCase();
  const shown = places.filter(
    (place) =>
      (isColumn || !kind || place.kind === kind) &&
      (!needle ||
        place.name?.toLowerCase().includes(needle) ||
        place.summary?.toLowerCase().includes(needle) ||
        place.neighborhood?.toLowerCase().includes(needle) ||
        place.address?.toLowerCase().includes(needle)),
  );
  const areas = groupByArea(shown);

  const toggle = (key: string) =>
    setClosed((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  return (
    <div className="flex flex-col">
      <CollectionListHeader
        variant={variant}
        eyebrow="03 / Collection"
        title="Places"
        countLabel={`${places.length} ${places.length === 1 ? "place" : "places"}`}
        description="Coworking, maker spaces, laptop-friendly cafés and event venues."
        searchLabel="Search places"
        query={query}
        onQueryChange={setQuery}
        showSearch={places.length > 0}
      />

      {!isColumn && kinds.length > 1 && (
        <div
          role="group"
          aria-label="Kind"
          className="flex gap-xtiny overflow-x-auto px-xxsmall pb-xxsmall [scrollbar-width:none]"
        >
          {[null, ...kinds].map((value) => (
            <button
              key={value ?? "all"}
              type="button"
              aria-pressed={kind === value}
              onClick={() => setKind(value)}
              className="shrink-0 cursor-pointer"
            >
              <Tag text={value ? placeKindLabel(value) : "All"} variant={kind === value ? "selected" : "outline"} />
            </button>
          ))}
        </div>
      )}

      {places.length === 0 && (
        <p className={`font-body text-small text-text-secondary ${gutter}`}>No places listed yet.</p>
      )}

      {places.length > 0 && shown.length === 0 && (
        <NoMatches
          heading={`Nothing matches${needle ? ` “${query.trim()}”` : " that kind"}.`}
          hint="Search looks at place names, summaries, neighborhoods and addresses."
          onClear={() => {
            setQuery("");
            setKind(null);
          }}
          kind="place"
          gutter={gutter}
        />
      )}

      {areas.map((area) => {
        const open = !closed.has(area.key);
        const rowsId = `${id}-${area.key}`;
        return (
          <section key={area.key} aria-label={area.title}>
            <GroupHeading
              title={area.title}
              count={area.items.length}
              open={open}
              onToggle={() => toggle(area.key)}
              controls={rowsId}
            />
            <ul id={rowsId} hidden={!open}>
              {area.items.map((place) => (
                <li key={place._id}>
                  <ListRow
                    href={`/places/${place.slug}`}
                    name={place.name}
                    dateTop={placeKindShort(place.kind) ?? "Place"}
                    dateMain={numbers.get(place._id) ?? "—"}
                    meta={
                      isColumn
                        ? joinMeta(place.neighborhood, areaLabel(place.area))
                        : joinMeta(place.neighborhood, placeCostLabel(place.cost))
                    }
                    tag={placeCostLabel(place.cost)}
                    size={isColumn ? "desktop" : "mobile"}
                    selected={place.slug === selectedSlug}
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
