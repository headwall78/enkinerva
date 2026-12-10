import type { Metadata } from "next";
import { Courier_Prime, IBM_Plex_Mono } from "next/font/google";
import { SanityLive } from "@/sanity/live";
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
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${ibmPlexMono.variable} ${courierPrime.variable} antialiased`}>
      <body>
        {children}
        {/* Listens for published Sanity changes and refreshes only what they affect. */}
        <SanityLive includeDrafts={false} />
      </body>
    </html>
  );
}
