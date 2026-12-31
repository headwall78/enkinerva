"use client";

import { useId, useState } from "react";
import { CollectionListHeader } from "@/components/CollectionListHeader";
import { GroupHeading } from "@/components/GroupHeading";
import { ListRow } from "@/components/ListRow";
import { NoMatches } from "@/components/NoMatches";
import { matches, searchWords, groupText } from "@/lib/search";
import { angleLabel, areaLabel, frequencyLabel, groupByKind, joinMeta, meetupDate } from "@/sanity/format";
import type { GroupListItem } from "@/sanity/group";

/**
 * The groups list, in the two forms the events list has:
 * - column: the desktop list column (Design > "Groups / Detail / Desktop", 10403:9316).
 *   Grouped by kind (Meetups, Talk series, Communities); rows show the next meetup's date,
 *   frequency · where it meets, and the angle tag.
 * - page: the mobile list page. Figma has no mobile Groups list, so it follows
 *   "Events / List / Mobile" (10340:8170): same kind groups, the angle moved into the meta.
 *
 * Within a kind, the soonest next meetup comes first; groups with no date in their calendar feed
 * come last, with "Next / TBA" in the date box (Roy, 2026-12-19; TBA in place of "—" since 2026-12-30). No kind chips on mobile: the list is
 * already grouped by kind.
 */
export type GroupsListProps = {
  groups: GroupListItem[];
  variant: "column" | "page";
  /** Slug of the group open in the detail panel */
  selectedSlug?: string | null;
};

export function GroupsList({ groups, variant, selectedSlug }: GroupsListProps) {
  const [query, setQuery] = useState("");
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const id = useId();
  const isColumn = variant === "column";
  const gutter = isColumn ? "p-small" : "px-xxsmall pt-small pb-xxsmall";

  const words = searchWords(query);
  const shown = groups.filter((group) => matches(groupText(group), words));
  const kinds = groupByKind(shown);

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
        eyebrow="02 / Collection"
        title="Groups"
        countLabel={`${groups.length} ${groups.length === 1 ? "group" : "groups"}`}
        description="Recurring meetups, talk series and communities."
        searchLabel="Search groups"
        query={query}
        onQueryChange={setQuery}
        showSearch={groups.length > 0}
      />

      {groups.length === 0 && (
        <p className={`font-body text-small text-text-secondary ${gutter}`}>No groups listed yet.</p>
      )}

      {groups.length > 0 && shown.length === 0 && (
        <NoMatches
          heading={`Nothing matches “${query.trim()}”.`}
          hint="Search looks at group names, summaries, kinds, places and topics."
          onClear={() => setQuery("")}
          searched={query}
          kind="group"
          gutter={gutter}
        />
      )}

      {kinds.map((kind) => {
        const open = !closed.has(kind.key);
        const rowsId = `${id}-${kind.key}`;
        return (
          <section key={kind.key} aria-label={kind.title}>
            <GroupHeading
              title={kind.title}
              count={kind.items.length}
              open={open}
              onToggle={() => toggle(kind.key)}
              controls={rowsId}
            />
            <ul id={rowsId} hidden={!open}>
              {kind.items.map((group) => {
                const date = meetupDate(group.next);
                const where = group.usualPlaceName ?? areaLabel(group.area);
                return (
                  <li key={group._id}>
                    <ListRow
                      href={`/groups/${group.slug}`}
                      name={group.name}
                      dateTop={date.top}
                      dateMain={date.main}
                      meta={
                        isColumn
                          ? joinMeta(frequencyLabel(group.frequency), where)
                          : joinMeta(frequencyLabel(group.frequency), where, angleLabel(group.angle))
                      }
                      tag={angleLabel(group.angle)}
                      size={isColumn ? "desktop" : "mobile"}
                      selected={group.slug === selectedSlug}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
