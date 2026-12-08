import { BoxRow } from "@/components/BoxRow";
import { HeroNextUp } from "@/components/HeroNextUp";
import { Tag } from "@/components/Tag";

// Stage 8–10 pilot: the four Webflow pilot components, converted from DevLink to Tailwind.
// Compare with the "Components lab" page in Webflow. Replaced by the real home page later.
export default function ComponentsLab() {
  return (
    <main className="mx-auto flex max-w-[64rem] flex-col gap-large p-small md:p-large">
      <h1 className="font-heading text-label uppercase text-text-secondary">Components lab</h1>

      <section className="flex flex-col gap-xxsmall">
        <h2 className="font-heading text-label uppercase text-text-secondary">Tag</h2>
        <div className="flex flex-wrap gap-xtiny">
          <Tag text="Outline" />
          <Tag text="Active" variant="active" />
          <Tag text="Selected" variant="selected" />
        </div>
      </section>

      <section className="flex flex-col gap-xxsmall">
        <h2 className="font-heading text-label uppercase text-text-secondary">Box row</h2>
        <div className="flex flex-col [&>*+*]:-mt-xxxtiny">
          <BoxRow
            name="Design Systems Day"
            meta="Online · Talks · Free"
            href="#"
            dateTop="Dec"
            dateMain="12"
          />
          <BoxRow
            name="Figma Friends Meetup"
            meta="6:30 pm · SoMa · Free"
            href="#"
            dateTop="Thu"
            dateMain="11"
            highlight
          />
          <BoxRow
            name="Refactoring UI"
            meta="Paid · Visual design"
            href="#"
            dateTop="Book"
            dateMain="03"
          />
        </div>
      </section>

      <section className="flex flex-col gap-xxsmall">
        <h2 className="font-heading text-label uppercase text-text-secondary">Hero next up</h2>
        <div className="border-default border-border-primary md:h-[21.625rem] md:w-[15rem]">
          <HeroNextUp
            date="Dec 12"
            title="Interface Week SF"
            meta="Fort Mason · San Francisco"
            href="#"
          />
        </div>
      </section>
    </main>
  );
}
