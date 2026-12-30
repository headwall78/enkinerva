import { ReportPage, reportMetadata } from "@/app/_components/report/ReportPage";

export { generateStaticParams } from "../page";
export const metadata = reportMetadata;

export default function Page({ params }: PageProps<"/events/[slug]/report">) {
  return <ReportPage kind="event" params={params} />;
}
