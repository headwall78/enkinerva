import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { handlePublish } from "./publish.ts";

const secret = "test-secret";
const body = JSON.stringify({ _type: "event" });

/** Signs a message the way Sanity does: HMAC-SHA256 of "<time>.<body>". */
function sign(text: string, key = secret) {
  const time = Date.now();
  return `t=${time},v1=${createHmac("sha256", key).update(`${time}.${text}`).digest("base64url")}`;
}

/** Sends one message and reports the answer, and how many times the saved copy was cleared. */
async function send({ signature, text = body, key = secret as string | undefined }: { signature?: string; text?: string; key?: string }) {
  let cleared = 0;
  const headers = new Headers(signature ? { "sanity-webhook-signature": signature } : {});
  const request = new Request("https://example.com/api/sanity-publish", { method: "POST", headers, body: text });
  const response = await handlePublish(request, key, () => cleared++, { wait: false });
  return { status: response.status, cleared };
}

test("a message signed with the secret clears the saved copy once", async () => {
  assert.deepEqual(await send({ signature: sign(body) }), { status: 200, cleared: 1 });
});

test("a message that isn't from Sanity is refused and clears nothing", async (t) => {
  t.mock.method(console, "error", () => {});
  const refused = { status: 401, cleared: 0 };
  assert.deepEqual(await send({}), refused, "no signature");
  assert.deepEqual(await send({ signature: "nonsense" }), refused, "malformed signature");
  assert.deepEqual(await send({ signature: sign(body, "another-secret") }), refused, "wrong secret");
  assert.deepEqual(await send({ signature: sign(body), text: '{"_type":"place"}' }), refused, "altered body");
  assert.deepEqual(await send({ signature: sign(body), text: "" }), refused, "empty body");
});

test("without a secret set up, even a signed message is refused", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  for (const key of ["", " "]) {
    assert.deepEqual(await send({ signature: sign(body), key }), { status: 500, cleared: 0 });
  }
  const request = new Request("https://example.com", { method: "POST", body });
  assert.equal((await handlePublish(request, undefined, () => assert.fail("cleared"), { wait: false })).status, 500);
  assert.equal(log.mock.callCount(), 3);
});
