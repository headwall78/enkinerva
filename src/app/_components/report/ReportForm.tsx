"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { CheckboxGroup } from "@/components/CheckboxGroup";
import { DetailHeader } from "@/components/DetailHeader";
import { FormField } from "@/components/FormField";
import { PatternTile } from "@/components/PatternTile";
import { SubmitButton } from "@/components/SubmitButton";
import { collections, EVENTS_HREF } from "@/lib/nav";
import { changesFor, entryKinds, type EntryKind, type FieldName, type SendState } from "@/lib/submission";
import { AboutYou, FormSection, SendProblem, SpamField } from "../form-parts";
import { useSending } from "../use-sending";
import type { SentReport } from "./actions";

/** What the error summary calls each field. */
const fieldLabels: Partial<Record<FieldName, string>> = {
  changed: "What’s out of date",
  correction: "What it should say",
  source: "Where you saw it",
  senderName: "Your name",
  senderEmail: "Your email",
};

export type ReportFormProps = {
  /**
   * sendReport with the entry already filled in. Bind it in the page, never in this component: a
   * form sent before the scripts load makes React restart this render until the action is encoded,
   * and binding here would hand it a new action each time, so the server would never answer.
   */
  send: (previous: SendState<SentReport>, form: FormData) => Promise<SendState<SentReport>>;
  kind: EntryKind;
  slug: string;
  name: string;
  /** Already formatted, e.g. "Dec 1, 2026" */
  lastChecked?: string;
};

/** Report a change, and the thank-you that replaces it. Leaving after sending starts afresh. */
export function ReportForm(props: ReportFormProps) {
  const [round, setRound] = useState(0);
  return <OneReport key={round} {...props} onLeaveAfterSending={() => setRound((n) => n + 1)} />;
}

function OneReport({
  send,
  kind,
  slug,
  name,
  lastChecked,
  onLeaveAfterSending,
}: ReportFormProps & { onLeaveAfterSending: () => void }) {
  const { state, values, errors, offline, formProps, problem, thanks } = useSending(
    send,
    onLeaveAfterSending,
  );
  const collection = collections[kind];
  const entryHref = `${collection.href}/${slug}`;
  const header = {
    breadcrumb: `${collection.label} / ${name} / Report a change`,
    path: `${entryHref}/report`,
  };

  if (state.status === "sent") {
    return (
      <div ref={thanks} tabIndex={-1} className="flex flex-col gap-medium outline-none">
        <PatternTile label="Sent" />
        <DetailHeader
          {...header}
          title="Thanks, Roy will check it"
          summary="Reports are checked against the source, usually within a week. When it’s fixed, the entry’s “Last checked” date updates."
        />
        <WhatYouSent kind={kind} {...state.sent} />
        <div className="flex flex-col gap-xxsmall @xl:flex-row">
          <Button text={`Back to ${name}`} href={entryHref} />
          <Button text="Back to This week" href={EVENTS_HREF} variant="secondary" />
        </div>
      </div>
    );
  }

  return (
    <>
      <DetailHeader
        {...header}
        title="Report a change"
        summary="Spotted something wrong or out of date? Tell Roy what changed."
      />
      <form {...formProps} className="flex max-w-(--_sizes---max-width--medium) flex-col gap-medium">
        <Card
          surface="foreground"
          eyebrow="Reporting on"
          title={name}
          meta={
            <>
              {entryKinds.find(({ value }) => value === kind)?.label} ·{" "}
              {lastChecked ? `Last checked ${lastChecked}` : "Not checked yet"} ·{" "}
              <Link href={entryHref} className="text-text-primary underline">
                Back to the entry
              </Link>
            </>
          }
        />
        <SendProblem ref={problem} state={state} offline={offline} labels={fieldLabels} />

        <FormSection title="What changed">
          <CheckboxGroup
            legend="What’s out of date?"
            name="changed"
            helper="Pick any that apply."
            options={changesFor(kind)}
            defaultValues={values.changedList}
            error={errors.changed}
          />
          {/* Needed only when no box is ticked, so it's marked neither required nor optional. */}
          <FormField
            label="What should it say?"
            name="correction"
            multiline
            required={false}
            placeholder="e.g. It moved to March 4–6"
            defaultValue={values.correction}
            error={errors.correction}
          />
          <FormField
            label="Where did you see this?"
            name="source"
            type="url"
            optional
            placeholder="https://"
            helper="A link helps Roy check it faster."
            defaultValue={values.source}
            error={errors.source}
          />
        </FormSection>

        <AboutYou
          mentionLabel="Mention me as the person who reported this"
          values={values}
          errors={errors}
        />
        <SpamField />

        <div className="flex flex-col gap-xxsmall @xl:flex-row">
          <SubmitButton text="Send report" />
          <Button text="Cancel" href={entryHref} variant="secondary" />
        </div>
      </form>
    </>
  );
}

function WhatYouSent({ kind, changed = [], correction }: SentReport & { kind: EntryKind }) {
  const ticked = changesFor(kind)
    .filter(({ value }) => changed.includes(value))
    .map(({ label }) => label);
  return (
    <div className="flex max-w-(--_sizes---max-width--medium) flex-col break-words">
      <Card
        surface="foreground"
        eyebrow="What you sent"
        title={ticked.join(", ")}
        meta={correction && `“${correction}”`}
      />
    </div>
  );
}
