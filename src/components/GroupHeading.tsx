import { Icon } from "./Icon";

/**
 * Group heading: collapsible title of a group in a list (month, time, kind, area).
 * Figma: Components (cauliflower) > Group heading (10322:6751), State Open / Closed.
 *
 * A real button with aria-expanded, so keyboard and screen reader users can fold groups too.
 * aria-controls points at the group's rows. Sticky under the mobile header on phones (the
 * Figma description), scrolls normally in the desktop list column.
 */
export type GroupHeadingProps = {
  /** Group value: "December 2026", "This week" */
  title: string;
  /** Entries in the group */
  count: number;
  open: boolean;
  onToggle: () => void;
  /** id of the element holding the group's rows */
  controls: string;
};

export function GroupHeading({ title, count, open, onToggle, controls }: GroupHeadingProps) {
  return (
    <button
      type="button"
      aria-expanded={open}
      aria-controls={controls}
      onClick={onToggle}
      className="sticky top-(--shell-mobile-header-height) z-1 flex w-full cursor-pointer items-center justify-between border-b-default border-border-primary bg-background-primary px-small py-tiny text-left font-heading text-label uppercase text-text-primary md:static"
    >
      <span>{title}</span>
      <span className="flex items-center gap-xtiny">
        <span className="text-text-secondary">{count}</span>
        <Icon name={open ? "minus" : "plus"} className="size-xxsmall" />
      </span>
    </button>
  );
}
