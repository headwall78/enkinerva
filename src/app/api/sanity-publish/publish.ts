import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Answers Sanity's "something was published" message: checks it really came from Sanity, then
 * clears the saved copy. The address is public (so is this repo), so the signature is what
 * stops anyone else from clearing it.
 *
 * `wait` pauses three seconds after the check, so Sanity's fast read servers have the new
 * content before the next visit asks for it. Only the tests turn it off.
 */
export async function handlePublish(
  request: Request,
  secret: string | undefined,
  clear: () => void,
  { wait = true } = {},
): Promise<Response> {
  if (!secret?.trim()) {
    console.error("SANITY_WEBHOOK_SECRET is not set, so the publish message was ignored.");
    return new Response("Not set up", { status: 500 });
  }

  // parseBody's type asks for a NextRequest, but it only reads the headers and the text.
  const { isValidSignature } = await parseBody(request as NextRequest, secret, wait);
  // Not `!== false`: a message with no signature at all comes back as null.
  if (isValidSignature !== true) return new Response("Invalid signature", { status: 401 });

  clear();
  return new Response("Cleared");
}
