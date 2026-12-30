"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { ChoiceChips } from "@/components/ChoiceChips";
import { DetailHeader } from "@/components/DetailHeader";
import { FormField } from "@/components/FormField";
import { FormMessage } from "@/components/FormMessage";
import { Icon } from "@/components/Icon";
import { PatternTile } from "@/components/PatternTile";
import { SubmitButton } from "@/components/SubmitButton";
import { ABOUT_HREF, EVENTS_HREF, SUGGEST_HREF } from "@/lib/nav";
import { entryKinds, type FieldErrors, type FieldName, type FormValues, type SendState } from "@/lib/submission";
import { AboutYou, FormSection, NotSent, SpamField } from "../_components/form-parts";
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

const notSentYet: SendState<SentSuggestion> = { status: "new" };

/**
 * Suggest an entry, and the thank-you that replaces it. Next.js keeps a page's state when you
 * leave and come back, which is right for a half-typed form but not for an old thank-you, so
 * leaving after sending starts a fresh form.
 */
export function SuggestForm() {
  const [round, setRound] = useState(0);
  return <OneSuggestion key={round} onLeaveAfterSending={() => setRound((n) => n + 1)} />;
}

function OneSuggestion({ onLeaveAfterSending }: { onLeaveAfterSending: () => void }) {
  const [state, action] = useActionState(sendSuggestion, notSentYet);
  const [offline, setOffline] = useState(false);
  const message = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const left = useRef(false);
  const isSent = state.status === "sent";

  // After a send, take keyboard and screen reader users to the outcome.
  useEffect(() => {
    if (isSent) window.scrollTo(0, 0);
    (isSent ? thanks : message).current?.focus({ preventScroll: isSent });
  }, [state, isSent, offline]);

  useLayoutEffect(() => {
    if (!isSent) return;
    return () => {
      // Once only: starting afresh removes this component, which runs this again.
      if (left.current) return;
      left.current = true;
      onLeaveAfterSending();
    };
  }, [isSent, onLeaveAfterSending]);

  if (isSent) {
    return (
      <div ref={thanks} tabIndex={-1} className="flex flex-col gap-medium outline-none">
        <Thanks {...state.sent} />
      </div>
    );
  }

  const values: FormValues = "values" in state ? state.values : {};
  const errors: FieldErrors = state.status === "invalid" ? state.errors : {};
  const toFix = Object.keys(errors) as FieldName[];

  return (
    <>
      <DetailHeader
        breadcrumb={breadcrumb}
        path={SUGGEST_HREF}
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

      {/* noValidate: the browser's own error bubbles would show one at a time and look different
          everywhere. The server checks, and every error shows at once. */}
      <form
        action={action}
        noValidate
        onSubmit={(event) => {
          setOffline(!navigator.onLine);
          if (!navigator.onLine) event.preventDefault();
        }}
        className="group/form flex max-w-(--_sizes---max-width--medium) flex-col gap-medium"
      >
        {offline ? (
          <NotSent ref={message} reason="offline" />
        ) : state.status === "failed" ? (
          <NotSent ref={message} reason={state.reason} />
        ) : (
          toFix.length > 0 && (
            <FormMessage
              ref={message}
              fields={toFix.map((name) => ({ name, label: fieldLabels[name] ?? name }))}
            />
          )
        )}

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

/** /suggest?kind=group starts with Group picked: used by links from the other collections. */
function KindChipsFromAddress({ value, error }: KindChipsProps) {
  const asked = useSearchParams().get("kind");
  const kind = entryKinds.find((option) => option.value === asked)?.value;
  return <KindChips value={value || kind} error={error} />;
}

function Thanks({ kind, name, link }: SentSuggestion) {
  const kindLabel = entryKinds.find((option) => option.value === kind)?.label;
  return (
    <>
      <PatternTile label="Sent" />
      <DetailHeader
        breadcrumb={breadcrumb}
        path={SUGGEST_HREF}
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
        <Button text="Back to This week" href={EVENTS_HREF} />
        <Button text="Suggest another" href={SUGGEST_HREF} variant="secondary" />
      </div>
    </>
  );
}
