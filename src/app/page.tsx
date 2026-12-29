import type { Metadata, Viewport } from "next";
import { LandingPage } from "@/components/landing/LandingPage/LandingPage";
import { stats } from "@/components/landing/content";

const TITLE = "JEE Archive - Free JEE Main & Advanced Mock Tests with NTA Interface";
const DESCRIPTION = `Practise ${stats.papers} JEE Main and Advanced papers (${stats.advancedYears.slice(0, 4)}–${stats.mainYears.slice(-4)}) free in the NTA exam screen. 16,000+ past questions by chapter, with solutions and analysis.`;

// Built once as static HTML; signed-in visitors are sent to /dashboard by a
// small inline script on the page (see RevealScript/inline.ts).
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // Replaces the root layout's preview tags for the home page.
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://jeearchive.com",
    siteName: "JEE Archive",
    type: "website",
    images: [{ url: "/og-image.jpeg", width: 1200, height: 630, alt: "JEE Archive" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/og-image.jpeg"],
  },
  alternates: {
    canonical: "https://jeearchive.com",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

// The phone's browser bar matches the page.
export const viewport: Viewport = { themeColor: "#0b0b0d" };

export default function Page() {
  return <LandingPage />;
}