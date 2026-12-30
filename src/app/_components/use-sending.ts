"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import type { FieldErrors, FormValues, SendState } from "@/lib/submission";

const noValues: FormValues = {};
const noErrors: FieldErrors = {};

/**
 * What both forms do around a send: call the server, keep what was typed, and move focus to the
 * outcome, so keyboard and screen reader users land on it.
 *
 * onLeaveAfterSending: Next.js keeps a page's state when you leave and come back. That's right for
 * a half-typed form but not for an old thank-you, so the form uses this to start afresh.
 */
export function useSending<Sent>(
  send: (previous: SendState<Sent>, form: FormData) => Promise<SendState<Sent>>,
  onLeaveAfterSending: () => void,
) {
  // The awaited type of a generic is opaque to TypeScript, hence the two casts.
  const [state, action] = useActionState(
    send as (previous: Awaited<SendState<Sent>>, form: FormData) => Promise<SendState<Sent>>,
    { status: "new" } as Awaited<SendState<Sent>>,
  ) as [SendState<Sent>, (form: FormData) => void, boolean];
  const [offline, setOffline] = useState(false);
  const problem = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const left = useRef(false);
  const isSent = state.status === "sent";

  useEffect(() => {
    if (isSent) window.scrollTo(0, 0);
    (isSent ? thanks : problem).current?.focus({ preventScroll: isSent });
  }, [state, isSent, offline]);

  useLayoutEffect(() => {
    if (!isSent) return;
    return () => {
      // Once only: starting afresh removes the old form, which runs this again.
      if (left.current) return;
      left.current = true;
      onLeaveAfterSending();
    };
  }, [isSent, onLeaveAfterSending]);

  /** For a link on the thank-you to this same page: nothing is left, so it starts afresh itself. */
  const startAgain = () => {
    left.current = true;
    onLeaveAfterSending();
    window.scrollTo(0, 0);
  };

  return {
    state,
    values: "values" in state ? state.values : noValues,
    errors: state.status === "invalid" ? state.errors : noErrors,
    offline,
    problem,
    thanks,
    startAgain,
    formProps: {
      action,
      // The browser's own error bubbles show one at a time and look different everywhere. The
      // server checks, and every error shows at once.
      noValidate: true,
      onSubmit: (event: FormEvent) => {
        setOffline(!navigator.onLine);
        if (!navigator.onLine) event.preventDefault();
      },
    },
  };
}
