import type { ReactNode } from "react";
import type { NavItem } from "./NavItem";
import { Rail } from "./Rail";

/**
 * Collection shell: the desktop frame every collection's pages share (Events, Groups, and
 * later Places, Companies and Resources). Rail, list column, then the page beside them, as in
 * Figma Design > "Events / Detail / Desktop" (10334:6867) and "Groups / Detail / Desktop"
 * (10403:9316).
 *
 * Scrolling (Roy, 2026-12-19): the rail and the list column stick under the top bar, each one
 * window tall (--shell-pane-height, globals.css). The list scrolls on its own; overscroll-contain
 * keeps a scroll that reaches its end from moving the page. The page beside them scrolls the
 * window, so at its end the rail and list move up with it and the footer appears. The row is at
 * least one window tall, so the footer always starts below the fold, and
 * nobody sees it jump when a page takes over from its shorter loading version.
 *
 * Below lg the rail and list column are hidden; each collection's mobile list is its own page.
 * The row is still at least one screen tall there, for the same reason.
 * The list column can be left out, and then the page fills the width beside the rail (Search).
 * Navigation comes in as props, so the shell has no app-specific imports.
 */
export type CollectionShellProps = {
  /** Rail sections, top to bottom */
  sections: NavItem[];
  /** Rail items under the pattern panel (About) */
  utilities: NavItem[];
  /** id of the current collection, selected in the rail */
  selected?: string;
  /** Accessible name of the list column, e.g. "Events list" */
  listLabel?: string;
  /** The collection's list column */
  list?: ReactNode;
  /** The page beside the list: nothing selected, or an item's detail */
  children: ReactNode;
};

export function CollectionShell({ sections, utilities, selected, listLabel, list, children }: CollectionShellProps) {
  return (
    <div className="flex min-h-svh lg:min-h-(--shell-pane-height)">
      <Rail sections={sections} utilities={utilities} selected={selected} />
      {list && (
        <aside
          aria-label={listLabel}
          className="hidden w-(--_sizes---shell--list-width) shrink-0 border-r-default border-border-primary lg:block"
        >
          <div className="sticky top-(--_sizes---shell--top-bar-height) max-h-(--shell-pane-height) overflow-y-auto overscroll-contain">
            {list}
          </div>
        </aside>
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
