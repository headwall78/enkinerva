import type { Metadata } from "next";
import { Courier_Prime, IBM_Plex_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { TopBar } from "@/components/TopBar";
import { searchItem, sections, sitePages } from "@/lib/nav";
import { siteUrl } from "@/lib/site";
import { SanityLive } from "@/sanity/live";
import { calendarDay } from "@/sanity/format";
import { getSiteLastChecked } from "@/sanity/site";
import "./globals.css";

// Font Family/heading and Font Family/body. tokens.css reads these variables.
const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  weight: ["500", "600"],
  subsets: ["latin"],
});

const courierPrime = Courier_Prime({
  variable: "--font-courier-prime",
  weight: ["400", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "enkinerva",
  description: "A field guide for people who design and build for the web in the Bay Area.",
  // Link previews (Slack, LinkedIn, messages). The picture is opengraph-image.png in this folder,
  // on every page; each page's own title and description fill in the words. Previews are read by
  // other sites, so the picture's address has to be a full one: metadataBase supplies the start.
  metadataBase: new URL(siteUrl),
  openGraph: { siteName: "enkinerva", type: "website", locale: "en_US" },
};

// Top bar on every page (desktop). Its status is the site-level last checked date, cached.
async function SiteTopBar() {
  const lastChecked = await getSiteLastChecked();
  return <TopBar lastChecked={calendarDay(lastChecked)} search={searchItem} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ibmPlexMono.variable} ${courierPrime.variable} antialiased`}>
      {/* id="top": the footer's Back to top link. */}
      <body id="top">
        <SiteTopBar />
        {children}
        <SiteFooter sections={sections} sitePages={sitePages} />
        {/* Listens for published Sanity changes and refreshes only what they affect. */}
        <SanityLive includeDrafts={false} />
      </body>
    </html>
  );
}
