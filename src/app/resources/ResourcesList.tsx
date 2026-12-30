"use client";

import { useId, useMemo, useState } from "react";
import { CollectionListHeader } from "@/components/CollectionListHeader";
import { GroupHeading } from "@/components/GroupHeading";
import { ListRow } from "@/components/ListRow";
import { NoMatches } from "@/components/NoMatches";
import { Tag } from "@/components/Tag";
import { matches, searchWords, resourceText } from "@/lib/search";
import {
  groupResources,
  joinMeta,
  resourceHeadingFor,
  resourceKindShort,
  resourceNumbers,
  resourcePricingLabel,
} from "@/sanity/format";
import type { ResourceListItem } from "@/sanity/resource";

/**
 * The resources list, in the two forms the other lists have:
 * - column: the desktop list column (Design > "Resources / Detail / Desktop", 10403:10269).
 *   Six headings that fold; rows show the short kind over a running number ("Article 01"),
 *   detail · pricing, and the first topic as the tag.
 * - page: the mobile list page. Figma has no mobile Resources list, so it follows the Resources
 *   page: the same headings, chips for them that scroll sideways, and the topic moved into the
 *   meta, since the mobile row has no tag.
 */
export type ResourcesListProps = {
  resources: ResourceListItem[];
  variant: "column" | "page";
  /** Slug of the resource open in the detail panel */
  selectedSlug?: string | null;
};

export function ResourcesList({ resources, variant, selectedSlug }: ResourcesListProps) {
  const [query, setQuery] = useState("");
  const [heading, setHeading] = useState<string | null>(null);
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const id = useId();
  const isColumn = variant === "column";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  const numbers = useMemo(() => resourceNumbers(resources), [resources]);
  // Headings that have at least one resource: one chip each on mobile.
  const headings = useMemo(() => groupResources(resources), [resources]);

  const words = searchWords(query);
  const groups = groupResources(
    resources.filter(
      (resource) =>
        (isColumn || !heading || resourceHeadingFor(resource.kind) === heading) && matches(resourceText(resource), words),
    ),
  );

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
        eyebrow="05 / Collection"
        title="Resources"
        countLabel={`${resources.length} ${resources.length === 1 ? "resource" : "resources"}`}
        description="Tools and reading, with Roy's notes where he has tested something."
        searchLabel="Search resources"
        query={query}
        onQueryChange={setQuery}
        showSearch={resources.length > 0}
      />

      {!isColumn && headings.length > 1 && (
        <div
          role="group"
          aria-label="Kind"
          className="flex gap-xtiny overflow-x-auto px-xxsmall pb-xxsmall [scrollbar-width:none]"
        >
          {[null, ...headings].map((option) => {
            const key = option?.key ?? null;
            return (
              <button
                key={key ?? "all"}
                type="button"
                aria-pressed={heading === key}
                onClick={() => setHeading(key)}
                className="shrink-0 cursor-pointer"
              >
                <Tag text={option?.title ?? "All"} variant={heading === key ? "selected" : "outline"} />
              </button>
            );
          })}
        </div>
      )}

      {resources.length === 0 && (
        <p className={`font-body text-small text-text-secondary ${gutter}`}>No resources listed yet.</p>
      )}

      {resources.length > 0 && groups.length === 0 && (
        <NoMatches
          heading={`Nothing matches${words.length ? ` “${query.trim()}”` : " that kind"}.`}
          hint="Search looks at names, summaries, authors, kinds, topics and what each one works with."
          onClear={() => {
            setQuery("");
            setHeading(null);
          }}
          searched={query}
          kind="resource"
          gutter={gutter}
        />
      )}

      {groups.map((group) => {
        const open = !closed.has(group.key);
        const rowsId = `${id}-${group.key}`;
        return (
          <section key={group.key} aria-label={group.title}>
            <GroupHeading
              title={group.title}
              count={group.items.length}
              open={open}
              onToggle={() => toggle(group.key)}
              controls={rowsId}
            />
            <ul id={rowsId} hidden={!open}>
              {group.items.map((resource) => (
                <li key={resource._id}>
                  <ListRow
                    href={`/resources/${resource.slug}`}
                    name={resource.name}
                    dateTop={resourceKindShort(resource.kind) ?? "Resource"}
                    dateMain={numbers.get(resource._id) ?? "—"}
                    meta={joinMeta(
                      resource.detail,
                      resourcePricingLabel(resource.pricing),
                      isColumn ? null : resource.topics?.[0],
                    )}
                    tag={resource.topics?.[0] ?? undefined}
                    size={isColumn ? "desktop" : "mobile"}
                    selected={resource.slug === selectedSlug}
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
