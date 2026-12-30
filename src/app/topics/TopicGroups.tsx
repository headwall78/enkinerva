"use client";

import { createContext, type ReactNode, useContext, useId, useState } from "react";
import { flushSync } from "react-dom";
import { Card } from "@/components/Card";
import { GroupHeading } from "@/components/GroupHeading";
import { ListRow } from "@/components/ListRow";
import { startsOpen, type TopicGroup } from "./topic";

/**
 * A topic's entries in folding groups, and the counts that open them. The list column and the page
 * sit in different parts of the shell, so which groups are open is shared through context.
 */
type Groups = {
  /** Only the groups someone has opened or closed; the rest follow startsOpen */
  chosen: Partial<Record<TopicGroup["id"], boolean>>;
  choose: (id: TopicGroup["id"], open: boolean) => void;
};

const GroupsContext = createContext<Groups>({ chosen: {}, choose: () => {} });

export function TopicGroupsProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<Groups["chosen"]>({});
  const choose: Groups["choose"] = (id, open) => setChosen((current) => ({ ...current, [id]: open }));
  return <GroupsContext value={{ chosen, choose }}>{children}</GroupsContext>;
}

/** Marks a group's section in the list column, for the counts to find. */
const COLUMN_GROUP = "data-topic-group";

/**
 * The groups with entries. In the list column from lg (Design > "Topic / Desktop", 10338:7829);
 * boxed in the page below lg, where the column is hidden (Roy, 2026-12-29: Figma has no phone frame).
 */
export function TopicGroupList({ groups, variant }: { groups: TopicGroup[]; variant: "column" | "page" }) {
  const { chosen, choose } = useContext(GroupsContext);
  const id = useId();
  const isColumn = variant === "column";
  const usual = startsOpen(groups);

  return (
    <div className={isColumn ? undefined : "border-default border-b-0 border-border-primary"}>
      {groups
        .filter(({ rows }) => rows.length > 0)
        .map((group) => {
          const open = chosen[group.id] ?? usual.includes(group.id);
          const rowsId = `${id}-${group.id}`;
          return (
            <section
              key={group.id}
              aria-label={group.title}
              {...(isColumn ? { [COLUMN_GROUP]: group.id } : undefined)}
            >
              <GroupHeading
                title={group.title}
                count={group.rows.length}
                open={open}
                onToggle={() => choose(group.id, !open)}
                controls={rowsId}
              />
              <ul id={rowsId} hidden={!open}>
                {group.rows.map((row) => (
                  <li key={row.id}>
                    <ListRow href={row.href} name={row.name} kind={row.kindName} meta={row.listMeta} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
    </div>
  );
}

/**
 * "In this topic": how many entries each collection has. Pressing one opens that group in the list
 * column and moves there. A collection without entries shows 00 and does nothing.
 */
export function TopicCounts({ groups }: { groups: TopicGroup[] }) {
  const { choose } = useContext(GroupsContext);

  function view(id: TopicGroup["id"]) {
    // Opened before measuring, so the column is already tall enough to scroll to the group.
    flushSync(() => choose(id, true));
    const section = document.querySelector<HTMLElement>(`[${COLUMN_GROUP}="${id}"]`);
    const pane = section?.closest<HTMLElement>("aside > div");
    if (!section || !pane) return;
    // Only the column scrolls: scrollIntoView would move the page too.
    pane.scrollTop += section.getBoundingClientRect().top - pane.getBoundingClientRect().top;
    // focusVisible shows the ring after a mouse press as well. A group that was already open and in
    // view wouldn't change at all otherwise.
    const options: FocusOptions & { focusVisible: boolean } = { preventScroll: true, focusVisible: true };
    section.querySelector("button")?.focus(options);
  }

  return (
    <ul className="grid grid-cols-6 gap-small @3xl:grid-cols-5">
      {groups.map(({ id, title, rows }) => (
        // Three then two when five don't fit; five across when they do.
        <li key={id} className="col-span-2 flex nth-[n+4]:col-span-3 @3xl:nth-[n]:col-span-1">
          <Card
            eyebrow={title}
            title={String(rows.length).padStart(2, "0")}
            meta={
              rows.length > 0 ? (
                <>
                  View <span aria-hidden="true">→</span>
                </>
              ) : (
                "None yet"
              )
            }
            onPress={rows.length > 0 ? () => view(id) : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
