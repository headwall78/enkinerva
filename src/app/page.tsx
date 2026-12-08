import { BoxRow } from "@/components/BoxRow";
import { HeroIndex } from "@/components/HeroIndex";
import { HeroIntro } from "@/components/HeroIntro";
import { HeroMedia } from "@/components/HeroMedia";
import { HeroNextUp } from "@/components/HeroNextUp";
import { HeroStat } from "@/components/HeroStat";
import { ScrollStrip } from "@/components/ScrollStrip";
import { Tag } from "@/components/Tag";

const indexRows = [
  { title: "Events", count: "12", href: "#" },
  { title: "Groups", count: "41", href: "#" },
  { title: "Places", count: "118", href: "#" },
  { title: "Companies", count: "64", href: "#" },
  { title: "Resources", count: "30", href: "#" },
];

// The hero as Figma's "Home / Hero / Desktop" lays it out: cells on a Border/primary backing,
// 2px gaps as the rules. Column ratios and row heights are the Figma frame's (718/359/359,
// 358/478/240/358; 438 and 346px). Lab layout only: the real page grid comes later.
function HeroLab() {
  return (
    <div className="flex flex-col gap-rule border-y-default border-border-primary bg-border-primary">
      <div className="grid grid-cols-[199fr_189fr] grid-rows-[auto_17.5rem] gap-rule md:grid-cols-[2fr_1fr_1fr] md:grid-rows-[minmax(27.375rem,auto)]">
        <div className="col-span-2 md:col-span-1">
          <HeroIntro
            eyebrow="Nº 01 / A field guide · Bay Area"
            headline="Build the web in the Bay."
            intro="Events, groups, places and companies for people who design and build for the web. Checked by hand, weekly."
            primaryHref="#"
            secondaryHref="#"
          />
        </div>
        <HeroMedia label="Image 01 · portrait 3:4" mobileLabel="Image 01" />
        <div className="grid grid-rows-2 gap-rule">
          <HeroMedia
            label="Pattern 01 · placeholder"
            mobileLabel="Pattern 01"
            variant="pattern"
          />
          <HeroStat
            label="This month"
            value="12"
            caption="events in the guide"
          />
        </div>
      </div>
      <div className="grid gap-rule md:min-h-[21.625rem] md:grid-cols-[358fr_478fr_240fr_358fr]">
        <div className="hidden md:block">
          <HeroMedia label="Pattern 02 · placeholder" variant="accent" />
        </div>
        <div className="hidden md:block">
          <HeroMedia label="Image 02 · landscape" note="Field note Nº 1" />
        </div>
        <HeroNextUp
          date="Dec 12"
          title="Interface Week SF"
          meta="Fort Mason · San Francisco"
          href="#"
        />
        <div className="hidden md:block">
          <HeroIndex rows={indexRows} />
        </div>
      </div>
      <ScrollStrip
        left="Est. 2026"
        prompt="Scroll to open the guide ↓"
        right="37.77° N · 122.42° W"
      />
    </div>
  );
}

// Stage 8–10 pilot: the four Webflow pilot components, converted from DevLink to Tailwind.
// Compare with the "Components lab" page in Webflow. Replaced by the real home page later.
export default function ComponentsLab() {
  return (
    <>
      <HeroLab />
      <main className="mx-auto flex max-w-[64rem] flex-col gap-large p-small md:p-large">
        <h1 className="font-heading text-label uppercase text-text-secondary">
          Components lab
        </h1>

        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Tag
          </h2>
          <div className="flex flex-wrap gap-xtiny">
            <Tag text="Outline" />
            <Tag text="Active" variant="active" />
            <Tag text="Selected" variant="selected" />
          </div>
        </section>

        <section className="flex flex-col gap-xxsmall">
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Box row
          </h2>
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
          <h2 className="font-heading text-label uppercase text-text-secondary">
            Hero next up
          </h2>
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
    </>
  );
}
