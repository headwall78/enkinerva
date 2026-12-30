import { cacheLife } from "next/cache";
import { bayDate } from "@/lib/bay-time";
import { eventToIcs } from "@/lib/ics";
import { siteUrl } from "@/lib/site";
import { getEvent, getEventSlugs } from "@/sanity/event";
import { areaLabel, joinMeta } from "@/sanity/format";

// /events/<slug>/calendar.ics: the event as a calendar file, for the Add to calendar button.
// Prerendered for every event like the page itself, and refreshed with it on publish.

export async function generateStaticParams() {
  const slugs = await getEventSlugs();
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "no-events-yet" }];
}

// Cached as a whole, so the file's DTSTAMP (generation time) is read inside the cache, where
// Cache Components allows the current time.
async function getCalendarFile(slug: Promise<string>) {
  "use cache";
  cacheLife("hours");

  const resolved = await slug;
  const event = await getEvent(resolved);
  if (!event?.startDate || !event.name) return null;

  const pageUrl = `${siteUrl}/events/${event.slug}`;
  return eventToIcs({
    uid: `${event._id}@enkinerva`,
    title: event.name,
    start: event.startDate,
    end: event.endDate,
    allDay: event.timeNotAnnounced
      ? { start: bayDate(event.startDate), end: bayDate(event.endDate ?? event.startDate) }
      : undefined,
    // A linked Place gives a street address, which calendar apps can map; commas, not the
    // site's " · ", because that's how apps parse an address. Otherwise name plus area.
    location: event.venue?.address
      ? [event.venueName, event.venue.address].filter(Boolean).join(", ")
      : joinMeta(event.venueName, areaLabel(event.area)),
    description: [event.summary, pageUrl].filter(Boolean).join("\n\n"),
    url: pageUrl,
    stamp: new Date(),
  });
}

export async function GET(_request: Request, { params }: RouteContext<"/events/[slug]/calendar.ics">) {
  const slug = params.then((p) => p.slug);
  const ics = await getCalendarFile(slug);
  if (!ics) return new Response("Event not found", { status: 404 });

  return new Response(ics, {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      // attachment: desktop browsers download it and the OS opens it in the calendar app;
      // iOS Safari shows its own "Add to Calendar" sheet for text/calendar either way.
      "Content-Disposition": `attachment; filename="${await slug}.ics"`,
    },
  });
}
