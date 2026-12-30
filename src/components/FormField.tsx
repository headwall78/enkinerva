import type { HTMLInputAutoCompleteAttribute, ReactNode } from "react";

/**
 * Form field: a label, a text field, then help and error text.
 * Figma: Components (cauliflower) > Form field (10399:10348) with the Text field (10398:6928)
 * inside it.
 *
 * - Required fields are plain; optional ones say "(optional)". No stars.
 * - Focus turns the border green. An error turns it Peach and adds a "!" message, so it never
 *   relies on colour alone.
 * - Text is 16px, because phones zoom the page in when a smaller field gets focus.
 * - type="date" uses the browser's own date field, so phones show their date picker.
 *
 * The field's id is its name, so an error summary can link to it (#name).
 */
export type FormFieldProps = {
  label: ReactNode;
  name: string;
  type?: "text" | "url" | "email" | "date";
  /** A text area instead of one line */
  multiline?: boolean;
  optional?: boolean;
  /** Follows `optional`. Set it when a field is needed only sometimes, so neither is quite true. */
  required?: boolean;
  placeholder?: string;
  helper?: ReactNode;
  /** What's wrong and how to fix it, without the "!" */
  error?: string;
  defaultValue?: string;
  autoComplete?: HTMLInputAutoCompleteAttribute;
};

const fieldClasses =
  "scroll-mt-field w-full min-w-0 border-default bg-background-primary px-xxsmall py-tiny font-body text-regular text-text-primary outline-none placeholder:text-text-secondary placeholder:opacity-100 focus:border-accent-primary";

// Safari on iPhone draws an empty date field shorter than the others and centres its text.
const dateClasses =
  "min-h-field appearance-none scheme-dark [&::-webkit-date-and-time-value]:text-left";

export function FormField({
  label,
  name,
  type = "text",
  multiline = false,
  optional = false,
  required = !optional,
  placeholder,
  helper,
  error,
  defaultValue,
  autoComplete = "off",
}: FormFieldProps) {
  const helperId = helper ? `${name}-helper` : undefined;
  const errorId = error ? `${name}-error` : undefined;
  const control = {
    id: name,
    name,
    placeholder,
    defaultValue,
    autoComplete,
    required,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [errorId, helperId].filter(Boolean).join(" ") || undefined,
  };
  const border = error ? "border-accent-alternate" : "border-border-primary";

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-xtiny">
      <label htmlFor={name} className="font-heading text-label uppercase text-text-primary">
        {label}
        {optional && <span className="text-text-secondary"> (optional)</span>}
      </label>
      {multiline ? (
        <textarea {...control} rows={5} className={`${fieldClasses} ${border} block resize-y`} />
      ) : (
        <input {...control} type={type} className={`${fieldClasses} ${border} ${type === "date" ? dateClasses : ""}`} />
      )}
      {helper && (
        <p id={helperId} className="font-body text-small text-text-secondary">
          {helper}
        </p>
      )}
      {error && <FieldError id={errorId} text={error} />}
    </div>
  );
}

/** The Peach "!" line under a field or a group of boxes. */
export function FieldError({ id, text }: { id?: string; text: string }) {
  return (
    <p id={id} className="font-body text-small text-accent-alternate">
      <span aria-hidden="true">! </span>
      {text}
    </p>
  );
}
