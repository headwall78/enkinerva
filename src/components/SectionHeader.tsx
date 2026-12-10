import type { ReactNode } from "react";
import { LabelTab } from "./LabelTab";

/**
 * Section header: the title row above each detail-page section.
 * Figma: Components (cauliflower) > Section header (10376:6915). Webflow (planned):
 * `section-header_component`, `is-band` combo.
 *
 * - default: small secondary label, optional right label. Not a link, no hover.
 * - band: the closing section's header, Peach bold lines with the title on a navy Label tab.
 *   One per page, on the last section that leads elsewhere.
 *
 * Renders an <h2>, so the section titles form the page outline under the event's <h1>.
 */
export type SectionHeaderProps = {
  title: ReactNode;
  /** Default style only, e.g. "Same topics" */
  rightLabel?: ReactNode;
  variant?: "default" | "band";
};

export function SectionHeader({ title, rightLabel, variant = "default" }: SectionHeaderProps) {
  if (variant === "band") {
    return (
      <div className="flex h-xlarge items-center overflow-hidden pattern-band pl-small">
        <h2 className="flex">
          <LabelTab text={title} />
        </h2>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between gap-xxsmall font-heading text-label uppercase text-text-secondary">
      <h2>{title}</h2>
      {rightLabel && <span>{rightLabel}</span>}
    </div>
  );
}
