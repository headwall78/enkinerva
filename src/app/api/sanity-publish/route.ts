import { revalidateTag } from "next/cache";
import { webhookSecret } from "@/sanity/env";
import { SANITY_CONTENT_TAG } from "@/sanity/live";
import { handlePublish } from "./publish";

// /api/sanity-publish: Sanity's webhook calls this whenever guide content is published, changed
// or removed, so the change shows even if nobody had the site open (decision 0011).
export function POST(request: Request) {
  // expire: 0 makes the next visit wait for fresh content. The usual "max" would show that
  // visitor the old page once more, and they are usually the editor checking their change.
  return handlePublish(request, webhookSecret, () => revalidateTag(SANITY_CONTENT_TAG, { expire: 0 }));
}
