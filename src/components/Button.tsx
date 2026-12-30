import type { ReactNode } from "react";
import { externalLinkProps } from "@/lib/external-link";
import { NewTabNote } from "./NewTabNote";

/**
 * Button.
 * Figma: Kit Button set (4179:8871), Style Primary / Secondary. Webflow: Atoms > Button
 * (`button_component`, variants Primary and Secondary).
 *
 * Colours come only from the component tokens (Button Primary/*, Button Secondary/*), so a
 * Theme mode swap recolours it with no extra classes. Links to other sites open in a new tab.
 */
export type ButtonProps = {
  text: ReactNode;
  href: string;
  variant?: "primary" | "secondary";
};

const variantClasses = {
  primary:
    "bg-button-primary-background border-button-primary-background text-button-primary-text hover:bg-button-primary-background-hover hover:border-button-primary-background-hover",
  secondary:
    "bg-button-secondary-background border-button-secondary-text text-button-secondary-text hover:bg-button-secondary-background-hover",
} as const;

/** Shared with SubmitButton, so a button that sends a form looks the same as one that's a link. */
export function buttonClasses(variant: keyof typeof variantClasses): string {
  return `inline-flex items-center justify-center border-divider px-small py-tiny font-body text-regular no-underline focus-visible:focus-ring ${variantClasses[variant]}`;
}

export function Button({ text, href, variant = "primary" }: ButtonProps) {
  return (
    <a href={href} {...externalLinkProps(href)} className={buttonClasses(variant)}>
      {text}
      <NewTabNote href={href} />
    </a>
  );
}
