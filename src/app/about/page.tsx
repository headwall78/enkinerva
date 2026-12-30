import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowText } from "@/components/Arrow";
import { Button } from "@/components/Button";
import { Callout } from "@/components/Callout";
import { CollectionShell } from "@/components/CollectionShell";
import { DetailHeader } from "@/components/DetailHeader";
import { MobileHeader } from "@/components/MobileHeader";
import { NewTabNote } from "@/components/NewTabNote";
import { PhotoStrip, photoStripImage } from "@/components/PhotoStrip";
import { SectionHeader } from "@/components/SectionHeader";
import { Tag } from "@/components/Tag";
import { externalLinkProps } from "@/lib/external-link";
import { aboutItem, sections, SUGGEST_HREF, utilities } from "@/lib/nav";
import coronaHeightsSutro from "../_images/corona-heights-sutro.jpg";
import freewayThroughFence from "../_images/freeway-through-fence.jpg";
import { AboutContents } from "./AboutContents";
import royPortrait from "./roy-portrait.jpg";
import { aboutSections, type AboutSectionId } from "./sections";

export const metadata: Metadata = {
  title: "About · enkinerva",
  description: "What this Bay Area field guide is, who it’s for, what gets listed and how entries are checked.",
};

// About. Figma: Design > "About / Desktop" (10338:7529): the explorer layout, with the page's
// contents in the list column. Figma has no mobile frame, so on phones it follows the detail
// pages: one column, no contents list, and cells and table rows stack. Copy is Figma's, which
// comes from docs/scope.md and docs/brief.md, except where a comment says otherwise.

const audiences = [
  {
    from: "From design",
    who: "Designers learning to build",
    note: "With Webflow, Framer, AI tools or code, whether or not it’s their job yet.",
  },
  { from: "From code", who: "Developers learning to design", note: "Layout, type, motion and UX." },
  { from: "In the middle", who: "People working in the overlap", note: "Under any of its titles." },
];

const titles = [
  "Design engineer",
  "UX engineer",
  "Design technologist",
  "Creative developer",
  "Creative technologist",
  "Marketing front-end engineer",
  "Webflow developer",
  "Framer developer",
  "Design systems engineer",
  "Prototyper",
];

const rules = [
  ["Events", "Big, announced well in advance, and a real share of the program passes the test."],
  ["Groups", "Recurring, active in the last few months, and mostly on topic."],
  ["Places", "Actually used by this community, for working, making or events."],
  ["Companies", "Bay Area presence plus at least one public signal, and a one-line reason it’s listed."],
  ["Resources", "Passes the test and is worth pointing someone to. Not limited to the Bay Area."],
];

const checks = [
  // Figma says past events "move to the archive". There's no archive yet, so they come off the list.
  ["Weekly", "Events are reviewed about once a week, and past events come off the list on their own."],
  ["Dated", "Every entry shows when it was last checked."],
  [
    "Public evidence",
    "Claims about a company’s stack or team come only from page source, job posts, talks and blog posts.",
  ],
];

/** Link to another site, with the ↗. */
function OutsideLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      {...externalLinkProps(href)}
      className="text-text-primary no-underline hover:underline"
    >
      <ArrowText direction="up-right">{children}</ArrowText>
      <NewTabNote href={href} />
    </a>
  );
}

function Section({
  id,
  rightLabel,
  variant,
  children,
}: {
  id: AboutSectionId;
  rightLabel?: string;
  variant?: "band";
  children: ReactNode;
}) {
  const section = aboutSections.find((item) => item.id === id);
  return (
    // The scroll margin clears the sticky mobile header; on desktop the page's own scroll
    // padding clears the top bar.
    <section
      id={id}
      className="flex scroll-mt-(--shell-mobile-header-height) flex-col gap-small border-t-default border-border-primary pt-small lg:scroll-mt-none"
    >
      <SectionHeader
        title={`${section?.number} / ${section?.title}`}
        rightLabel={rightLabel}
        variant={variant}
      />
      {children}
    </section>
  );
}

/** Three cells in a row; the 2px gaps over the Border/primary backing draw the rules. */
function Cells({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-1 gap-rule border-default border-border-primary bg-border-primary @xl:grid-cols-3">
      {children}
    </ul>
  );
}

const cell = "flex flex-col gap-xtiny bg-background-primary px-small py-xsmall";

export default function AboutPage() {
  return (
    <CollectionShell
      sections={sections}
      utilities={[aboutItem]}
      selected="about"
      listLabel="About contents"
      list={<AboutContents />}
    >
      <MobileHeader actions={utilities} />
      {/* Columns inside follow the width of this column (@xl), not the window: on tablets and small
          laptops the rail and list take 518px first, and window breakpoints would squeeze them. */}
      <main className="@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large">
        <DetailHeader
          breadcrumb="About"
          title="A field guide to the overlap."
          summary="For people who design and build for the web, whether that’s your job, part of your job, or where you’re heading."
        />
        {/* Roy's photos (2026-12-30). One thing overlapping another, for the title; people, for
            "Who it's for". The portrait below keeps its own colours. */}
        <PhotoStrip>
          <Image
            {...photoStripImage}
            src={freewayThroughFence}
            alt="An empty freeway at dusk, seen through a chain-link fence."
            fill
            loading="eager"
          />
        </PhotoStrip>

        {/* Text widths are Figma's 640px, in characters so lines stay as long on phones. */}
        <Section id="what-this-is">
          <p className="max-w-[53ch] font-body text-large">
            Information for people who design and build for the web is spread across meetup pages,
            Slack and Discord invites, company career pages and word of mouth. General tech
            calendars are crowded and mostly about startups and AI.
          </p>
          <p className="max-w-[53ch] font-body text-large">
            This guide collects the events, groups, places, companies and resources in the Bay Area
            that are about the overlap of design and code, and notes how this part of the industry
            works along the way.
          </p>
        </Section>

        <Section id="who-its-for" rightLabel="No accounts, no gatekeeping">
          <Cells>
            {audiences.map(({ from, who, note }) => (
              <li key={from} className={cell}>
                <p className="font-heading text-label uppercase text-accent-primary">{from}</p>
                <h3 className="font-heading text-h6">{who}</h3>
                <p className="font-body text-small text-text-secondary">{note}</p>
              </li>
            ))}
          </Cells>
          <h3 className="font-heading text-label uppercase text-text-secondary">
            The same work goes by many names
          </h3>
          <ul className="flex flex-wrap gap-xtiny">
            {titles.map((title) => (
              <li key={title} className="flex">
                <Tag text={title} />
              </li>
            ))}
          </ul>
          <PhotoStrip>
            <Image
              {...photoStripImage}
              src={coronaHeightsSutro}
              alt="People gathered on a rocky hilltop, with Sutro Tower rising out of the fog behind them."
              fill
            />
          </PhotoStrip>
        </Section>

        <Section id="what-gets-listed">
          <Callout
            eyebrow="The test"
            text="An entry must be about making interfaces for the web or products: designing them, building them, or both."
          />
          <dl className="flex flex-col gap-rule border-default border-border-primary bg-border-primary">
            {rules.map(([type, rule]) => (
              // 11.25rem: Figma's 180px first column.
              <div key={type} className="grid grid-cols-1 bg-background-primary @xl:grid-cols-[11.25rem_1fr] @xl:gap-rule @xl:bg-border-primary">
                <dt className="bg-background-primary px-small pt-xxsmall font-heading text-h6 @xl:pb-xxsmall">
                  {type}
                </dt>
                <dd className="bg-background-primary px-small pt-xxtiny pb-xxsmall font-body text-regular @xl:pt-xxsmall">
                  {rule}
                </dd>
              </div>
            ))}
          </dl>
          {/* Figma ends "so you can filter for what you're after": add it back with the filters. */}
          <p className="max-w-[66ch] font-body text-regular text-text-secondary">
            Grey areas are tagged, not excluded: events, groups and resources carry an angle
            (design-leaning, build-leaning or both).
          </p>
        </Section>

        <Section id="how-entries-are-checked">
          <Cells>
            {checks.map(([title, note]) => (
              <li key={title} className={cell}>
                <h3 className="font-heading text-h5">{title}</h3>
                <p className="font-body text-small text-text-secondary">{note}</p>
              </li>
            ))}
          </Cells>
        </Section>

        <Section id="who-runs-it">
          {/* 15rem: Figma's 240px portrait. */}
          <div className="grid grid-cols-1 gap-rule border-default border-border-primary bg-border-primary @xl:grid-cols-[15rem_1fr]">
            <div className="relative aspect-square @xl:aspect-auto @xl:min-h-[15rem]">
              {/* The face sits right of the photo's centre, hence the object position. */}
              <Image
                src={royPortrait}
                alt="Roy in black and white, in front of hillside rooftops with shifted red, green and blue colors."
                fill
                sizes="(min-width: 62rem) 30rem, 100vw"
                placeholder="blur"
                className="object-cover object-[58%_50%]"
              />
            </div>
            <div className="flex flex-col gap-tiny bg-background-primary p-small @xl:p-medium">
              <p className="font-heading text-label uppercase text-accent-primary">Curated by</p>
              <h3 className="font-heading text-h4">Roy</h3>
              {/* Roy's own details and wording direction (2026-12-29); no tech here on purpose. */}
              <p className="font-body text-regular text-text-secondary">
                I’m a web designer and developer, and I’m passionate about both: designing things
                and building them. I’m a Bay Area native, I went to SF State, and I’m the best skier
                on the mountain.
              </p>
              <p className="flex flex-wrap gap-small font-heading text-label uppercase">
                <OutsideLink href="https://www.headwall.io">Website</OutsideLink>
                <OutsideLink href="https://www.linkedin.com/in/headwall">LinkedIn</OutsideLink>
              </p>
            </div>
          </div>
        </Section>

        <Section id="suggest-an-entry">
          <div className="flex flex-col items-start gap-small @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-medium">
            <p className="max-w-[53ch] font-body text-large">
              Know an event, group, place, company or resource that passes the test? Send it in.
              Every suggestion is checked before it’s listed.
            </p>
            <div className="shrink-0">
              <Button text="Suggest an entry" href={SUGGEST_HREF} />
            </div>
          </div>
        </Section>

        <Section id="how-this-site-was-built" variant="band">
          {/* DRAFT for Roy: shortened from "How this was built" in the README. */}
          <p className="max-w-[53ch] font-body text-large text-text-secondary">
            I designed it in Figma and built it as a Next.js site, with Sanity for content and
            Vercel for hosting. The creative direction, colors, fonts and patterns are mine.
          </p>
          <p className="max-w-[53ch] font-body text-large text-text-secondary">
            The build was substantially AI-assisted, using Claude Code. I directed it with a written
            brief and reviewed each stage before approving the next.
          </p>
          <p className="font-heading text-label uppercase">
            <OutsideLink href="https://github.com/headwall78/enkinerva#how-this-was-built">
              Read the build notes on GitHub
            </OutsideLink>
          </p>
        </Section>
      </main>
    </CollectionShell>
  );
}
