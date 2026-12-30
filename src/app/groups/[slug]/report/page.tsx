import { ReportPage, reportMetadata } from "@/app/_components/report/ReportPage";

export { generateStaticParams } from "../page";
export const metadata = reportMetadata;

export default function Page({ params }: PageProps<"/groups/[slug]/report">) {
  return <ReportPage kind="group" params={params} />;
}
