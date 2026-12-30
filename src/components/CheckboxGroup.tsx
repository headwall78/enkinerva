import type { ReactNode } from "react";
import { Checkbox } from "./Checkbox";
import { FieldError } from "./FormField";

/**
 * Checkbox group: "pick any that apply". For one of many, use ChoiceChips.
 * Figma: Design > "Report a change / Desktop" (10399:9134), What's out of date?
 *
 * The boxes share a name, so the form sends a list. The group's id is that name, so an error
 * summary can link to it.
 */
export type CheckboxGroupProps = {
  legend: ReactNode;
  name: string;
  helper?: ReactNode;
  options: readonly { value: string; label: string }[];
  defaultValues?: readonly string[];
  error?: string;
};

export function CheckboxGroup({ legend, name, helper, options, defaultValues = [], error }: CheckboxGroupProps) {
  const helperId = helper ? `${name}-helper` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  return (
    // tabIndex -1: an error link can move focus here, but Tab skips it and goes to the boxes.
    <fieldset
      id={name}
      tabIndex={-1}
      aria-describedby={[errorId, helperId].filter(Boolean).join(" ") || undefined}
      className="scroll-mt-field min-w-0 outline-none"
    >
      <legend className="mb-tiny font-heading text-label uppercase text-text-primary">{legend}</legend>
      <div className="flex flex-col gap-tiny">
        {helper && (
          <p id={helperId} className="font-body text-small text-text-secondary">
            {helper}
          </p>
        )}
        {options.map(({ value, label }) => (
          <Checkbox
            key={value}
            label={label}
            name={name}
            value={value}
            defaultChecked={defaultValues.includes(value)}
          />
        ))}
        {error && <FieldError id={errorId} text={error} />}
      </div>
    </fieldset>
  );
}
