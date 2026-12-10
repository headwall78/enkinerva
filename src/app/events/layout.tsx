import { Rail } from "@/components/Rail";
import { sections, utilities } from "@/lib/nav";

// Event pages: the rail on the left (desktop), Events selected. The list column from the
// Figma frame comes later, between the rail and the page.
export default function EventsLayout({ children }: LayoutProps<"/events">) {
  return (
    <div className="flex">
      <Rail sections={sections} utilities={utilities} selected="events" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
