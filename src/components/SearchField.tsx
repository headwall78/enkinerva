import type { Ref } from "react";
import { Icon } from "./Icon";

/**
 * Search field: the one-line search at the top of each list, and on the search page.
 * Figma: the search in "List column" (10334:6960). The border turns green on focus, and the
 * browser's own clear button is redrawn in the Theme's colour (globals.css).
 *
 * - small: in a list column.
 * - large: the search page. Regular text, which also stops iPhones zooming in on focus.
 */
export type SearchFieldProps = {
  /** Accessible name, and the placeholder unless there's another */
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Needed when the field is in a form */
  name?: string;
  maxLength?: number;
  size?: "small" | "large";
  ref?: Ref<HTMLInputElement>;
};

export function SearchField({
  label,
  placeholder = label,
  value,
  onChange,
  onBlur,
  name,
  maxLength,
  size = "small",
  ref,
}: SearchFieldProps) {
  const isLarge = size === "large";
  return (
    <label
      className={`flex items-center border-default border-border-primary text-text-primary focus-within:border-accent-primary ${isLarge ? "gap-xxsmall px-xsmall py-xxsmall" : "gap-xtiny px-xxsmall py-xtiny"}`}
    >
      <Icon name="search" />
      <span className="sr-only">{label}</span>
      <input
        ref={ref}
        type="search"
        name={name}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete="off"
        enterKeyHint="search"
        className={`min-w-0 flex-1 bg-transparent font-body text-text-primary outline-none placeholder:text-text-secondary ${isLarge ? "text-regular" : "text-small"}`}
      />
    </label>
  );
}
