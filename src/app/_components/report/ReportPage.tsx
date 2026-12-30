import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DetailHeader } from "@/components/DetailHeader";
import { MobileHeader } from "@/components/MobileHeader";
import { collections } from "@/lib/nav";
import type { EntryKind } from "@/lib/submission";
import { calendarDate } from "@/sanity/format";
import { getReportEntry } from "@/sanity/report-entry";
import { sendReport } from "./actions";
import { ReportForm } from "./ReportForm";

/**
 * Report a change, at /<collection>/<slug>/report for all five types. Figma: Design > "Report a
 * change / Desktop" (10399:9134), its mobile frame and its thank-you screen. It sits inside the
 * collection's layout, so the list stays beside it with the entry selected.
 */

// Hidden from search engines: a form per entry is no use as a search result.
export const reportMetadata: Metadata = {
  title: "Report a change · enkinerva",
  robots: { index: false },
};

type Props = { kind: EntryKind; params: Promise<{ slug: string }> };

const mainClasses = "@container mx-auto flex max-w-(--_sizes---max-width--xlarge) flex-col gap-medium p-large";

// The slug is read inside Suspense, as on the entry pages: the page is one shell for every entry.
export function ReportPage(props: Props) {
  return (
    <Suspense
      fallback={
        <main aria-busy="true" className={mainClasses}>
          <DetailHeader breadcrumb={collections[props.kind].label} path="" title="Report a change" />
        </main>
      }
    >
      <ReportForEntry {...props} />
    </Suspense>
  );
}

async function ReportForEntry({ kind, params }: Props) {
  const { slug } = await params;
  const entry = await getReportEntry(kind, slug);
  if (!entry?.name) notFound();
  const { label, href } = collections[kind];

  return (
    <>
      <MobileHeader variant="detail" backLabel={label} backHref={href} path={`${href}/…/report`} />
      <main className={mainClasses}>
        <ReportForm
          key={slug}
          send={sendReport.bind(null, kind, slug)}
          kind={kind}
          slug={slug}
          name={entry.name}
          lastChecked={calendarDate(entry.lastChecked)}
        />
      </main>
    </>
  );
}
