import type { Metadata } from "next";
import { LandingPage } from "@/components/landing/LandingPage/LandingPage";

// Built once as static HTML; signed-in visitors are sent to /dashboard by a
// small inline script on the page (see RevealScript/inline.ts).
export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "JEE Archive - Free JEE Main & Advanced Mock Tests with NTA Interface",
  description:
    "Start practicing for JEE Main 2026 with the real NTA interface. Access 10,000+ chapter-wise PYQs, mock tests, previous year papers, instant results, and detailed performance analytics for free.",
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

export default function Page() {
  return <LandingPage />;
}