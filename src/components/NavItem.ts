import type { IconName } from "./Icon";

/** One navigation entry. href null = the page isn't built yet: shown as "Soon", not a link. */
export type NavItem = {
  id: string;
  label: string;
  href: string | null;
  icon?: IconName;
};
