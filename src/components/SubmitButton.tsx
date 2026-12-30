"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { buttonClasses } from "./Button";

/**
 * Submit button: the Primary Button as a real <button>, for sending the form it's in.
 *
 * It's never disabled for missing fields: people press it, then see what to fix. While the form
 * is on its way the label changes and a second press does nothing. aria-disabled rather than
 * disabled, because a disabled button drops keyboard focus.
 */
export type SubmitButtonProps = {
  text: ReactNode;
  /** While sending, e.g. "Sending…" */
  pendingText?: ReactNode;
};

export function SubmitButton({ text, pendingText = "Sending…" }: SubmitButtonProps) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-disabled={pending}
      onClick={(event) => {
        if (pending) event.preventDefault();
      }}
      className={`${buttonClasses("primary")} ${pending ? "cursor-default opacity-60" : "cursor-pointer"}`}
    >
      <span aria-live="polite">{pending ? pendingText : text}</span>
    </button>
  );
}
