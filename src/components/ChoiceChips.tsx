import type { ReactNode } from "react";
import { FieldError } from "./FormField";

/**
 * Choice chips: pick one of a few. Figma draws them as Tags (Outline and Selected, 10315:6707);
 * here they are radio buttons that look like Tags, so arrow keys move between them and a screen
 * reader says "2 of 5". The look comes from CSS alone, so it works before JavaScript loads.
 */
export type ChoiceChipsProps = {
  legend: ReactNode;
  name: string;
  options: readonly { value: string; label: string }[];
  defaultValue?: string;
  error?: string;
};

export function ChoiceChips({ legend, name, options, defaultValue, error }: ChoiceChipsProps) {
  const errorId = error ? `${name}-error` : undefined;
  return (
    // tabIndex -1: an error link can move focus here, but Tab skips it and goes to the chips.
    <fieldset
      id={name}
      tabIndex={-1}
      aria-describedby={errorId}
      className="scroll-mt-field min-w-0 outline-none"
    >
      <legend className="mb-tiny font-heading text-label uppercase text-text-primary">{legend}</legend>
      <div className="flex flex-wrap gap-xtiny">
        {options.map(({ value, label }) => (
          <label
            key={value}
            className="relative inline-flex cursor-pointer border-default border-border-primary px-xtiny py-xxtiny font-heading text-label uppercase text-text-primary after:absolute after:-inset-y-xtiny after:inset-x-0 has-checked:border-text-primary has-checked:bg-text-primary has-checked:text-background-primary has-focus-visible:focus-ring not-has-checked:hover:bg-background-primary not-has-checked:hover:theme-inverse"
          >
            <input
              type="radio"
              name={name}
              value={value}
              defaultChecked={value === defaultValue}
              required
              className="sr-only"
            />
            {label}
          </label>
        ))}
      </div>
      {error && (
        <div className="mt-xtiny">
          <FieldError id={errorId} text={error} />
        </div>
      )}
    </fieldset>
  );
}
