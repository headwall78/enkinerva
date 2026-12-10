import Link from "next/link";
import type { NavItem } from "./NavItem";
import { Icon } from "./Icon";

/**
 * Mobile header: fixed to the top of the screen below md.
 * Figma: Components (cauliflower) > Mobile header (10326:6862).
 *
 * - default: logo and the Search and About icon buttons, over the line pattern.
 * - detail: back link to the collection and the page's URL.
 *
 * Icon buttons for pages that don't exist yet are dimmed and not links (same Soon rule as the
 * rail); their name is still announced, with "coming soon".
 */
type DefaultProps = { variant?: "default"; actions: NavItem[] };
type DetailProps = { variant: "detail"; backLabel: string; backHref: string; path: string };
export type MobileHeaderProps = DefaultProps | DetailProps;

const shell =
  "sticky top-0 z-10 flex items-center justify-between gap-xtiny border-b-default border-border-primary bg-background-primary px-xxsmall py-xtiny md:hidden";

export function MobileHeader(props: MobileHeaderProps) {
  if (props.variant === "detail") {
    return (
      <header className={shell}>
        <Link
          href={props.backHref}
          className="flex shrink-0 items-center gap-xtiny p-xtiny font-heading text-label uppercase text-text-primary no-underline"
        >
          <Icon name="arrow-left" />
          {props.backLabel}
        </Link>
        <p className="min-w-0 truncate font-heading text-label-small uppercase text-text-secondary">
          {props.path}
        </p>
      </header>
    );
  }

  return (
    <header className={`${shell} pattern-top-bar`}>
      <Link
        href="/"
        className="bg-background-primary px-xtiny py-xxtiny font-heading text-h6 text-text-primary no-underline"
      >
        enkinerva
      </Link>
      <ul className="flex gap-xxtiny">
        {props.actions.map((item) =>
          item.icon ? (
            <li key={item.id} className="flex bg-background-primary">
              {item.href ? (
                <Link href={item.href} className="flex p-xtiny text-text-primary">
                  <Icon name={item.icon} />
                  <span className="sr-only">{item.label}</span>
                </Link>
              ) : (
                <span className="flex p-xtiny text-text-primary opacity-40">
                  <Icon name={item.icon} />
                  <span className="sr-only">{item.label}, coming soon</span>
                </span>
              )}
            </li>
          ) : null,
        )}
      </ul>
    </header>
  );
}
