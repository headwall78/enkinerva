import type { ReactNode, Ref } from "react";
import { Checkbox } from "@/components/Checkbox";
import { FormField } from "@/components/FormField";
import { FormMessage } from "@/components/FormMessage";
import { SectionHeader } from "@/components/SectionHeader";
import {
  SPAM_FIELD,
  type FieldErrors,
  type FieldName,
  type FormValues,
  type SendState,
} from "@/lib/submission";

// Pieces that Suggest an entry and Report a change share.

/** A titled part of a form, under a 2px rule. */
export function FormSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-small border-t-default border-border-primary pt-small">
      <SectionHeader title={title} />
      {children}
    </section>
  );
}

/** "About you": who sent it. All optional, and private. */
export function AboutYou({
  mentionLabel,
  values,
  errors,
}: {
  /** "Mention me as the person who suggested this" */
  mentionLabel: string;
  values: FormValues;
  errors: FieldErrors;
}) {
  return (
    <FormSection title="About you">
      <p className="font-body text-small text-text-secondary">All optional.</p>
      <FormField
        label="Your name"
        name="senderName"
        optional
        placeholder="How you’d like to be credited"
        autoComplete="name"
        defaultValue={values.senderName}
        error={errors.senderName}
      />
      <FormField
        label="Your email"
        name="senderEmail"
        type="email"
        optional
        placeholder="you@example.com"
        helper="Only if you’d like to hear back. Never shown or shared."
        autoComplete="email"
        defaultValue={values.senderEmail}
        error={errors.senderEmail}
      />
      <div className="flex flex-col gap-xtiny">
        <Checkbox
          label={mentionLabel}
          name="mentionMe"
          defaultChecked={Boolean(values.mentionMe)}
          describedBy="mentionMe-helper"
        />
        <p id="mentionMe-helper" className="font-body text-small text-text-secondary">
          Uses the name above. Off unless you tick it.
        </p>
      </div>
    </FormSection>
  );
}

/**
 * The bot trap: a field people can't see, reach with Tab or hear in a screen reader. Bots fill in
 * every field, so anything in it means spam.
 */
export function SpamField() {
  return (
    <div aria-hidden="true" className="sr-only">
      <label htmlFor={SPAM_FIELD}>Leave this empty</label>
      <input id={SPAM_FIELD} name={SPAM_FIELD} type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

const notSentReasons = {
  busy: "The guide has had a lot of messages this hour, so yours wasn’t sent. What you typed is still here. Try again in an hour.",
  error: "Something went wrong on our side. What you typed is still here. Try again in a minute.",
  offline: "You seem to be offline. What you typed is still here. Try again once you’re connected.",
};

/** Why the last send didn't work, at the top of the form: "Not sent", or the fields to fix. */
export function SendProblem({
  ref,
  state,
  offline,
  labels,
}: {
  ref: Ref<HTMLDivElement>;
  state: SendState<unknown>;
  offline: boolean;
  /** What to call each field */
  labels: Partial<Record<FieldName, string>>;
}) {
  if (offline || state.status === "failed") {
    const reason = offline || state.status !== "failed" ? "offline" : state.reason;
    return (
      <FormMessage ref={ref} eyebrow="Not sent">
        {notSentReasons[reason]}
      </FormMessage>
    );
  }
  if (state.status !== "invalid") return null;
  const names = Object.keys(state.errors) as FieldName[];
  return <FormMessage ref={ref} fields={names.map((name) => ({ name, label: labels[name] ?? name }))} />;
}
