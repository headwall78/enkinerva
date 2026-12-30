"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ChoiceChips } from "@/components/ChoiceChips";
import { DetailHeader } from "@/components/DetailHeader";
import { FormField } from "@/components/FormField";
import { Icon } from "@/components/Icon";
import { PatternTile } from "@/components/PatternTile";
import { SubmitButton } from "@/components/SubmitButton";
import { ABOUT_HREF, EVENTS_HREF, SUGGEST_HREF } from "@/lib/nav";
import { entryKinds, type FieldName } from "@/lib/submission";
import { AboutYou, FormSection, SendProblem, SpamField } from "../_components/form-parts";
import { useSending } from "../_components/use-sending";
import { sendSuggestion, type SentSuggestion } from "./actions";

const breadcrumb = "About / Suggest an entry";

/** What the error summary calls each field. */
const fieldLabels: Partial<Record<FieldName, string>> = {
  kind: "What it is",
  name: "Name",
  link: "Link",
  startDate: "Starts",
  endDate: "Ends",
  why: "Why it belongs",
  senderName: "Your name",
  senderEmail: "Your email",
};

/** Suggest an entry, and the thank-you that replaces it. Leaving after sending starts afresh. */
export function SuggestForm() {
  const [round, setRound] = useState(0);
  return <OneSuggestion key={round} onLeaveAfterSending={() => setRound((n) => n + 1)} />;
}

function OneSuggestion({ onLeaveAfterSending }: { onLeaveAfterSending: () => void }) {
  const { state, values, errors, offline, formProps, problem, thanks, startAgain } = useSending(
    sendSuggestion,
    onLeaveAfterSending,
  );

  if (state.status === "sent") {
    return (
      <div ref={thanks} tabIndex={-1} className="flex flex-col gap-medium outline-none">
        <Thanks {...state.sent} onStartAgain={startAgain} />
      </div>
    );
  }

  return (
    <>
      <DetailHeader
        breadcrumb={breadcrumb}
        title="Suggest an entry"
        summary="Know an event, group, place, company or resource that belongs here? Send it over. Roy reads suggestions about once a week."
      />
      <Link
        href={`${ABOUT_HREF}#what-gets-listed`}
        className="flex items-center gap-xtiny self-start font-body text-regular text-link-primary no-underline hover:underline"
      >
        What gets listed
        <Icon name="arrow-right" />
      </Link>

      <form
        {...formProps}
        className="group/form flex max-w-(--_sizes---max-width--medium) flex-col gap-medium"
      >
        <SendProblem ref={problem} state={state} offline={offline} labels={fieldLabels} />

        <FormSection title="The entry">
          {/* The address is only known in the browser, so the server sends Event preselected. */}
          <Suspense fallback={<KindChips value={values.kind} error={errors.kind} />}>
            <KindChipsFromAddress value={values.kind} error={errors.kind} />
          </Suspense>
          <FormField
            label="Name"
            name="name"
            placeholder="Its official name"
            defaultValue={values.name}
            error={errors.name}
          />
          <FormField
            label="Link"
            name="link"
            type="url"
            placeholder="https://"
            helper="Its own site or event page, not a social post if it has one."
            defaultValue={values.link}
            error={errors.link}
          />
          {/* Shown by CSS while Event is picked, so it works without JavaScript too. */}
          <div className="hidden flex-col gap-small group-has-[[name=kind][value=event]:checked]/form:flex @xl:flex-row @xl:gap-xxsmall">
            <FormField
              label="Starts"
              name="startDate"
              type="date"
              helper="Only asked for events."
              defaultValue={values.startDate}
              error={errors.startDate}
            />
            <FormField
              label="Ends"
              name="endDate"
              type="date"
              optional
              defaultValue={values.endDate}
              error={errors.endDate}
            />
          </div>
          <FormField
            label="Why does it belong here?"
            name="why"
            multiline
            optional
            placeholder="One or two sentences"
            helper="Roy writes the final “Why it’s listed” line, so rough notes are fine."
            defaultValue={values.why}
            error={errors.why}
          />
        </FormSection>

        <AboutYou
          mentionLabel="Mention me as the person who suggested this"
          values={values}
          errors={errors}
        />
        <SpamField />

        <div className="flex flex-col gap-xxsmall @xl:flex-row">
          <SubmitButton text="Send suggestion" />
          <Button text="Cancel" href={ABOUT_HREF} variant="secondary" />
        </div>
      </form>
    </>
  );
}

type KindChipsProps = { value?: string; error?: string };

function KindChips({ value, error }: KindChipsProps) {
  return (
    <ChoiceChips
      legend="What is it?"
      name="kind"
      options={entryKinds}
      defaultValue={value || "event"}
      error={error}
    />
  );
}

/**
 * /suggest?kind=group starts with Group picked: used by links from the other collections. The page
 * keeps its state between visits, so following another collection's link picks again (the key
 * remakes the chips); what was typed in the other fields stays.
 */
function KindChipsFromAddress({ value, error }: KindChipsProps) {
  const inAddress = useSearchParams().get("kind");
  const asked = entryKinds.find((option) => option.value === inAddress)?.value;
  const [picked, setPicked] = useState(asked);
  // Only a new request picks again: coming back by a plain /suggest link keeps the last choice.
  if (asked && asked !== picked) setPicked(asked);
  return <KindChips key={picked} value={value || picked} error={error} />;
}

function Thanks({ kind, name, link, onStartAgain }: SentSuggestion & { onStartAgain: () => void }) {
  const kindLabel = entryKinds.find((option) => option.value === kind)?.label;
  return (
    <>
      <PatternTile label="Sent" />
      <DetailHeader
        breadcrumb={breadcrumb}
        title="Thanks for the suggestion"
        summary="Roy reads suggestions about once a week. If it fits what the guide covers, it shows up with a “Last checked” date. If you left an email, you’ll hear back either way."
      />
      <div className="flex max-w-(--_sizes---max-width--medium) flex-col break-words">
        <Card
          surface="foreground"
          eyebrow="What you sent"
          title={name}
          meta={
            <>
              {kindLabel} · <span className="break-all">{link}</span>
            </>
          }
        />
      </div>
      <div className="flex flex-col gap-xxsmall @xl:flex-row">
        <Button text="Back to Events" href={EVENTS_HREF} />
        <Button text="Suggest another" href={SUGGEST_HREF} variant="secondary" onNavigate={onStartAgain} />
      </div>
    </>
  );
}
