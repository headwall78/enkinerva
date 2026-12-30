import { ReportPage, reportMetadata } from "@/app/_components/report/ReportPage";

export { generateStaticParams } from "../page";
export const metadata = reportMetadata;

export default function Page({ params }: PageProps<"/resources/[slug]/report">) {
  return <ReportPage kind="resource" params={params} />;
}
