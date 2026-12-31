import type { Metadata } from "next";
import { Courier_Prime, IBM_Plex_Mono } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { InlineScript } from "@/components/InlineScript";
import { TopBar } from "@/components/TopBar";
import { introLayers } from "./_images/intro";
import { INTRO_SCENE } from "@/lib/intro-geometry";
import { introBodyScript, introScript } from "@/lib/intro-script";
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

// The Sutro Tower intro's two inline scripts (lib/intro-script.ts), built once.
const introHeadScript = introScript(Object.values(introLayers).map((layer) => layer.src));
const introStartScript = introBodyScript({
  layers: { plate: introLayers.plate.src, tower: introLayers.tower.src, fog: introLayers.fog.src },
  scene: INTRO_SCENE,
  tower: { x: 1056, y: 520, width: 119, height: 581 },
  readyBudgetMs: 1500,
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the intro script below may add a class before React loads.
    <html
      lang="en"
      className={`${ibmPlexMono.variable} ${courierPrime.variable} antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Decides before the first paint whether the Sutro Tower intro plays (lib/intro-script.ts). */}
        <InlineScript html={introHeadScript} />
      </head>
      {/* id="top": the footer's Back to top link. */}
      <body id="top">
        {/* Starts the intro, if this visit plays it, before the rest of the page is read. */}
        <InlineScript html={introStartScript} />
        <SiteTopBar />
        {children}
        <SiteFooter sections={sections} sitePages={sitePages} />
        {/* Listens for published Sanity changes and refreshes only what they affect. */}
        <SanityLive includeDrafts={false} />
      </body>
    </html>
  );
}
