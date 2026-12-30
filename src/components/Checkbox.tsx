import type { ReactNode } from "react";

/**
 * Checkbox: one box and its label. Several can be on at once; for one of many, use ChoiceChips.
 * Figma: Components (cauliflower) > Checkbox (10398:6937).
 *
 * A real checkbox with its default look removed, so the keyboard, screen readers and the form all
 * work as usual. Checked = green fill with a navy check. The label is part of the target.
 */
export type CheckboxProps = {
  label: ReactNode;
  name: string;
  /** Sent when ticked. Boxes that share a name need one each. */
  value?: string;
  defaultChecked?: boolean;
  /** id of text that explains the box */
  describedBy?: string;
};

export function Checkbox({ label, name, value = "on", defaultChecked, describedBy }: CheckboxProps) {
  return (
    <label className="flex cursor-pointer items-start gap-tiny font-body text-regular text-text-primary">
      <span className="relative flex size-small shrink-0">
        <input
          type="checkbox"
          name={name}
          value={value}
          defaultChecked={defaultChecked}
          aria-describedby={describedBy}
          className="peer size-full cursor-pointer appearance-none border-default border-border-primary bg-background-primary checked:border-accent-primary checked:bg-accent-primary hover:border-text-primary checked:hover:border-accent-primary focus-visible:focus-ring"
        />
        {/* Path from the Figma asset (Lucide "check", 16px, 3px stroke). */}
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute inset-0 m-auto hidden size-xxsmall text-background-primary peer-checked:block"
        >
          <path d="M13.3333 4L6 11.3333L2.66667 8" />
        </svg>
      </span>
      <span className="min-w-0">{label}</span>
    </label>
  );
}
